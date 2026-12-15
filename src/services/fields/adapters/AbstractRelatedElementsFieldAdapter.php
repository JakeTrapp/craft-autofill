<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\fields\adapters;

use Craft;
use craft\base\ElementInterface;
use craft\base\FieldInterface;
use craft\db\Table;
use craft\elements\conditions\ElementCondition;
use craft\elements\db\ElementQueryInterface;
use craft\fields\BaseRelationField;
use craft\helpers\Component as ComponentHelper;
use craft\helpers\ElementHelper;
use craft\helpers\Json;
use craft\services\ElementSources;
use yii\base\InvalidConfigException;

abstract class AbstractRelatedElementsFieldAdapter implements FieldAdapterInterface
{
    private const ALL_MODE_CANDIDATE_CAP = 1000;

    /** The element being autofilled, for selection conditions and the target site. */
    private static ?ElementInterface $referenceElement = null;

    public function isAvailableInLiteVersion(): bool
    {
        return false;
    }

    public function getPromptConfigSchema(FieldInterface $field): array
    {
        return [
            'fields' => [
                [
                    'key' => 'prompt',
                    'type' => 'multiline',
                    'label' => 'Prompt',
                    'required' => true,
                ],
            ],
        ];
    }

    public function normalizePromptConfig(array $config, FieldInterface $field): array
    {
        return [
            'prompt' => trim((string)($config['prompt'] ?? '')),
        ];
    }

    public function validatePromptConfig(array $config, FieldInterface $field): array
    {
        $normalized = $this->normalizePromptConfig($config, $field);
        $errors = [];

        if ($normalized['prompt'] === '') {
            $errors[] = sprintf('Prompt is required for %s fields.', $this->displayTypeName());
        }

        return $errors;
    }

    public function buildPromptContract(FieldInterface $field, array $promptConfig = []): array
    {
        $mode = $this->relatedMode($promptConfig);
        $topN = $this->relatedTopN($promptConfig);
        $maxSelections = $this->maxSelections($field);

        $candidateTitles = $this->candidateTitles($field, $mode, $topN);
        $maxRule = $maxSelections !== null
            ? sprintf('Select at most %d title(s).', $maxSelections)
            : 'Select as many titles as needed.';
        $rules = [
            'Return JSON only.',
            'Return an object with a selectedTitles array.',
            'Each selected title must exactly match one candidate title.',
            'Omit choices that have no exact match in the candidate list.',
            $maxRule,
        ];
        if ($field instanceof BaseRelationField && $field->allowLimit && $field->minRelations > 0) {
            $rules[] = sprintf('Select at least %d title(s), including any current selections that must be retained.', $field->minRelations);
        }

        return [
            'type' => 'object',
            'rules' => $rules,
            'properties' => [
                'selectedTitles' => [
                    'type' => 'array',
                    'items' => ['type' => 'string'],
                ],
            ],
            'candidateTitles' => $candidateTitles,
            'selectionMode' => $mode,
            'topN' => $mode === 'topN' ? $topN : null,
        ];
    }

    public function getContextValue(FieldInterface $field, mixed $value, array $options = []): string
    {
        $titles = $this->extractCurrentTitles($value);
        return implode(', ', $titles);
    }

    /**
     * @return string[]
     */
    public function getCurrentTitles(mixed $value): array
    {
        return $this->extractCurrentTitles($value);
    }

    public function validateSuggestion(FieldInterface $field, mixed $value): bool
    {
        return $this->suggestionValidationErrors($field, $value) === [];
    }

    /** @return array{titles: string[], dropped: string[]}|null */
    public function pruneUnavailableTitles(FieldInterface $field, mixed $value): ?array
    {
        if (is_string($value)) {
            $value = json_decode($value, true);
        }
        $rawTitles = $this->rawSuggestedTitles($value);
        if ($rawTitles === null || array_filter($rawTitles, static fn($title) => !is_string($title) || trim($title) === '')) {
            return null;
        }

        $titles = $this->normalizeSuggestion($field, $value);
        $matched = $this->resolveTitleIds($field, $titles, ignoreQueryFailure: false);
        $dropped = array_diff($titles, array_keys($matched));
        if ($dropped === []) {
            return null;
        }

        return ['titles' => array_values(array_diff($titles, $dropped)), 'dropped' => array_values($dropped)];
    }

    /** @return string[] */
    public function suggestionValidationErrors(FieldInterface $field, mixed $value, bool $checkMinimum = true): array
    {
        $rawTitles = $this->rawSuggestedTitles($value);
        if ($rawTitles === null) {
            return ['Return a selectedTitles array of exact titles.'];
        }
        foreach ($rawTitles as $title) {
            if (!is_string($title) || trim($title) === '') {
                return ['Each selected title must be nonempty text.'];
            }
        }
        $titles = $this->normalizeSuggestion($field, $value);
        if (!is_array($titles)) {
            return ['Return a selectedTitles array of exact titles.'];
        }
        $errors = [];
        if ($checkMinimum && $field instanceof BaseRelationField && $field->allowLimit && $field->minRelations > count($titles)) {
            $errors[] = sprintf('This field requires at least %d selections. The suggestion contains %d.', $field->minRelations, count($titles));
        }
        $max = $this->maxSelections($field);
        if ($max !== null && count($titles) > $max) {
            $errors[] = sprintf('This field allows at most %d selections. The suggestion contains %d.', $max, count($titles));
        }
        $unmatched = array_values(array_diff($titles, array_keys($this->resolveTitleIds($field, $titles))));
        if ($unmatched !== []) {
            $errors[] = sprintf('These titles could not be matched to unique choices in this field: %s. Remove them or use exact candidate titles.', Json::encode($unmatched));
        }
        return $errors;
    }

    public function normalizeSuggestion(FieldInterface $field, mixed $value): mixed
    {
        $titles = $this->extractSuggestedTitles($value);
        $normalized = [];
        foreach ($titles as $title) {
            $trimmed = trim((string)$title);
            if ($trimmed === '') {
                continue;
            }
            if (!in_array($trimmed, $normalized, true)) {
                $normalized[] = $trimmed;
            }
        }

        return $normalized;
    }

    public function applySuggestionToEntry(FieldInterface $field, ElementInterface $entry, mixed $value): mixed
    {
        return self::withReferenceElement($entry, fn(): mixed => $this->applySuggestion($field, $entry, $value));
    }

    private function applySuggestion(FieldInterface $field, ElementInterface $entry, mixed $value): mixed
    {
        if (!$this->validateSuggestion($field, $value)) {
            throw new \RuntimeException(sprintf('The %s suggestion contains invalid, unavailable, or ambiguous selections.', $this->displayTypeName()));
        }
        $titles = $this->normalizeSuggestion($field, $value);
        /** @var string[] $titles */

        $matchedIds = $this->matchTitlesToIds($field, $titles);
        $handle = (string)($field->handle ?? '');
        if ($handle === '') {
            throw new InvalidConfigException('Could not resolve relation field handle.');
        }

        $entry->setFieldValue($handle, $matchedIds);
        return $matchedIds;
    }

    /**
     * @return string[]
     */
    protected function candidateTitles(FieldInterface $field, string $mode, int $topN): array
    {
        if ($mode === 'topN') {
            $fastRows = $this->candidateRowsForTopN($field, $topN);
            if ($fastRows !== []) {
                $titles = [];
                foreach ($fastRows as $row) {
                    $title = (string)$row['title'];
                    if (!in_array($title, $titles, true)) {
                        $titles[] = $title;
                    }
                }

                if ($titles !== []) {
                    return array_slice($titles, 0, $topN);
                }
            }
        }

        $query = $this->buildElementQuery($field);
        if ($query === null) {
            return [];
        }
        $query->limit(null);

        try {
            $elements = $query->all();
        } catch (\Throwable) {
            return [];
        }

        $rows = [];
        foreach ($elements as $element) {
            if (!$element instanceof ElementInterface) {
                continue;
            }
            $title = trim((string)($element->title ?? ''));
            if ($title === '' || !is_numeric($element->id)) {
                continue;
            }
            $rows[] = [
                'id' => (int)$element->id,
                'title' => $title,
            ];
        }

        if ($rows === []) {
            return [];
        }

        // For topN mode, rank by existing relation volume for this exact field.
        if ($mode === 'topN') {
            $countsById = $this->relationCountsByTargetId($field, array_column($rows, 'id'));
            usort($rows, static function(array $a, array $b) use ($countsById): int {
                $countA = (int)($countsById[$a['id']] ?? 0);
                $countB = (int)($countsById[$b['id']] ?? 0);
                if ($countA !== $countB) {
                    return $countB <=> $countA;
                }

                return strcasecmp((string)$a['title'], (string)$b['title']);
            });
            $rows = array_slice($rows, 0, $topN);
        } else {
            usort($rows, static fn(array $a, array $b): int => strcasecmp((string)$a['title'], (string)$b['title']));
            $rows = array_slice($rows, 0, self::ALL_MODE_CANDIDATE_CAP);
        }

        $titles = [];
        foreach ($rows as $row) {
            $title = (string)$row['title'];
            if (!in_array($title, $titles, true)) {
                $titles[] = $title;
            }
        }

        return $titles;
    }

    /**
     * Fast path for Top-N mode that avoids loading the full candidate set.
     *
     * @return array<int, array{id:int,title:string}>
     */
    protected function candidateRowsForTopN(FieldInterface $field, int $topN): array
    {
        if (!($field instanceof BaseRelationField) || !is_numeric($field->id) || (int)$field->id <= 0) {
            return [];
        }

        $popularTargetIds = $this->topRelationTargetIds((int)$field->id, max(25, $topN * 8));
        if ($popularTargetIds === []) {
            return [];
        }

        $query = $this->buildElementQuery($field);
        if ($query === null) {
            return [];
        }
        $query->limit(null);
        $query->andWhere(['elements.id' => $popularTargetIds]);

        try {
            $elements = $query->all();
        } catch (\Throwable) {
            return [];
        }

        $rankById = [];
        foreach ($popularTargetIds as $index => $id) {
            $rankById[$id] = $index;
        }

        $rows = [];
        foreach ($elements as $element) {
            if (!$element instanceof ElementInterface || !is_numeric($element->id)) {
                continue;
            }
            $id = (int)$element->id;
            $title = trim((string)($element->title ?? ''));
            if ($title === '' || !isset($rankById[$id])) {
                continue;
            }

            $rows[] = [
                'id' => $id,
                'title' => $title,
            ];
        }

        usort($rows, static function(array $a, array $b) use ($rankById): int {
            $rankA = $rankById[$a['id']] ?? PHP_INT_MAX;
            $rankB = $rankById[$b['id']] ?? PHP_INT_MAX;
            if ($rankA !== $rankB) {
                return $rankA <=> $rankB;
            }

            return strcasecmp((string)$a['title'], (string)$b['title']);
        });

        return array_slice($rows, 0, $topN);
    }

    /**
     * @return int[]
     */
    protected function matchTitlesToIds(FieldInterface $field, array $titles): array
    {
        return array_values($this->resolveTitleIds($field, $titles));
    }

    /** @return array<int|string,int> */
    private function resolveTitleIds(FieldInterface $field, array $titles, bool $ignoreQueryFailure = true): array
    {
        if ($titles === []) {
            return [];
        }

        $query = $this->buildElementQuery($field);
        if ($query === null) {
            return [];
        }
        $query->limit(null);

        try {
            $elements = $query->all();
        } catch (\Throwable $error) {
            if (!$ignoreQueryFailure) throw $error;
            return [];
        }

        $idsByLowerTitle = [];
        foreach ($elements as $element) {
            if (!$element instanceof ElementInterface) {
                continue;
            }
            $title = trim((string)($element->title ?? ''));
            if ($title === '') {
                continue;
            }
            $key = strtolower($title);
            if (is_numeric($element->id)) {
                $id = (int)$element->id;
                $idsByLowerTitle[$key] ??= [];
                $idsByLowerTitle[$key][] = $id;
            }
        }

        $matched = [];
        foreach ($titles as $title) {
            $key = strtolower(trim((string)$title));
            if ($key === '' || !isset($idsByLowerTitle[$key])) {
                continue;
            }
            $candidateIds = array_values(array_unique($idsByLowerTitle[$key]));
            // A title does not uniquely identify a target when the field's
            // source contains duplicates. Never guess which element was meant.
            if (count($candidateIds) !== 1) {
                continue;
            }

            $id = $candidateIds[0];
            if (!in_array($id, $matched, true)) {
                $matched[$title] = $id;
            }
        }

        return $matched;
    }

    protected function relatedMode(array $promptConfig): string
    {
        $related = is_array($promptConfig['related'] ?? null) ? $promptConfig['related'] : [];
        $mode = strtolower(trim((string)($related['mode'] ?? 'topN')));
        return $mode === 'all' ? 'all' : 'topN';
    }

    protected function relatedTopN(array $promptConfig): int
    {
        $related = is_array($promptConfig['related'] ?? null) ? $promptConfig['related'] : [];
        $raw = (int)($related['topN'] ?? 25);
        return max(1, min(500, $raw));
    }

    protected function maxSelections(FieldInterface $field): ?int
    {
        if ($field instanceof BaseRelationField && is_numeric($field->maxRelations) && (int)$field->maxRelations > 0) {
            return (int)$field->maxRelations;
        }

        return null;
    }

    /**
     * @return string[]
     */
    protected function extractCurrentTitles(mixed $value): array
    {
        if (is_object($value) && method_exists($value, 'all')) {
            try {
                $items = $value->all();
            } catch (\Throwable) {
                $items = [];
            }
        } elseif (is_array($value)) {
            $items = $value;
        } else {
            $items = [];
        }

        $titles = [];
        foreach ($items as $item) {
            if (!$item instanceof ElementInterface) {
                continue;
            }
            $title = trim((string)($item->title ?? ''));
            if ($title !== '' && !in_array($title, $titles, true)) {
                $titles[] = $title;
            }
        }

        return $titles;
    }

    /**
     * @return string[]
     */
    protected function extractSuggestedTitles(mixed $value): array
    {
        if (is_array($value)) {
            if (isset($value['selectedTitles']) && is_array($value['selectedTitles'])) {
                return array_values($value['selectedTitles']);
            }

            if (array_is_list($value)) {
                return array_values(array_map(fn($v) => (string)$v, $value));
            }
        }

        if (is_string($value)) {
            $trimmed = trim($value);
            if ($trimmed === '') {
                return [];
            }

            $decoded = json_decode($trimmed, true);
            if (is_array($decoded)) {
                return $this->extractSuggestedTitles($decoded);
            }

            $parts = preg_split('/[\r\n,]+/', $trimmed) ?: [];
            return array_values(array_filter(array_map('trim', $parts), fn($v) => $v !== ''));
        }

        return [];
    }

    /** @return array<int,mixed>|null */
    private function rawSuggestedTitles(mixed $value): ?array
    {
        if (is_string($value)) {
            $decoded = json_decode(trim($value), true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $value = $decoded;
            } else {
                return $value === '' ? [] : array_values(array_filter(array_map('trim', preg_split('/[\r\n,]+/', $value) ?: []), static fn($v) => $v !== ''));
            }
        }
        if (!is_array($value)) {
            return null;
        }
        if (array_key_exists('selectedTitles', $value)) {
            return is_array($value['selectedTitles']) && array_is_list($value['selectedTitles']) ? $value['selectedTitles'] : null;
        }
        return array_is_list($value) ? $value : null;
    }

    /**
     * @return array<string, mixed>
     */
    protected function toArray(mixed $value): array
    {
        if (is_array($value)) {
            return $value;
        }

        if (is_string($value)) {
            $decoded = json_decode(trim($value), true);
            return is_array($decoded) ? $decoded : [];
        }

        return [];
    }

    /**
     * Runs $operation with the element being autofilled as the reference for
     * the field's selection condition and target site, as Craft's picker does.
     */
    public static function withReferenceElement(?ElementInterface $element, callable $operation): mixed
    {
        $previous = self::$referenceElement;
        self::$referenceElement = $element ?? $previous;
        try {
            return $operation();
        } finally {
            self::$referenceElement = $previous;
        }
    }

    /**
     * Candidates are what the user could pick in this field by hand, built the
     * way Craft's element picker builds them: each input source's own criteria
     * (or custom-source condition), the field's selection criteria and selection
     * condition, no self-relation unless allowed, in the field's target site.
     * Input sources and criteria carry Craft's "Show unpermitted sections/entries"
     * settings. There is deliberately no per-target Elements::canView() check: an
     * editor who can save the entry may relate anything the field offers.
     *
     * Returns null when the field offers nothing: no sources left for this user,
     * or none that resolve. It never falls back to an unfiltered query.
     */
    protected function buildElementQuery(FieldInterface $field): ?ElementQueryInterface
    {
        $elementType = $this->elementTypeClass();
        $reference = self::$referenceElement;
        /** @var ElementQueryInterface $query */
        $query = $elementType::find();
        // Default to every status first, so a status rule in the selection condition can narrow it.
        if (method_exists($query, 'status')) {
            $query->status(null);
        }

        if ($field instanceof BaseRelationField) {
            $this->applyCriteria($query, $field->getInputSelectionCriteria());
            $condition = $field->getSelectionCondition();
            if ($condition instanceof ElementCondition) {
                $condition->referenceElement = $reference;
            }
            $condition?->modifyQuery($query);
            if (!$field->allowSelfRelations && $reference !== null) {
                // Like Craft's picker: a draft must not be related to its own published entry.
                $selfIds = array_values(array_unique(array_filter(
                    [(int)$reference->id, (int)$reference->getCanonicalId()],
                    static fn(int $id): bool => $id > 0,
                )));
                if ($selfIds !== []) {
                    $query->andWhere(['not', ['elements.id' => $selfIds]]);
                }
            }
            if (!$this->restrictToViewableSections($field, $query)) {
                return null;
            }
        }

        $siteId = $field instanceof BaseRelationField
            ? (fn(?ElementInterface $element): int => $this->targetSiteId($element))->call($field, $reference)
            : (int)Craft::$app->getSites()->getCurrentSite()->id;
        if (method_exists($query, 'siteId')) {
            $query->siteId($siteId);
        }

        if ($field instanceof BaseRelationField && !$this->applyInputSources($field, $elementType, $query)) {
            return null;
        }

        return $query;
    }

    /**
     * Enforces "Show unpermitted sections" off for the acting user explicitly.
     *
     * Craft builds the permitted source list from getEditableSections(), which returns
     * every section in console requests, so a queue worker would otherwise ignore the
     * initiating editor's "View entries" permissions. Returns false when the user can
     * view none of the sections.
     */
    private function restrictToViewableSections(BaseRelationField $field, ElementQueryInterface $query): bool
    {
        if (!$field instanceof \craft\fields\Entries || $field->showUnpermittedSections) {
            return true;
        }
        $user = Craft::$app->getUser()->getIdentity();
        if ($user === null) {
            return false;
        }
        $sectionIds = [];
        foreach (Craft::$app->getEntries()->getAllSections() as $section) {
            if ($user->can('viewEntries:' . $section->uid)) {
                $sectionIds[] = (int)$section->id;
            }
        }
        if ($sectionIds === []) {
            return false;
        }
        $query->andWhere(['entries.sectionId' => $sectionIds]);
        return true;
    }

    /**
     * Limits the query to the field's input sources, as Craft's picker does. Returns
     * false when no source is left or none resolves (a deleted section, a missing
     * custom source): that offers nothing rather than every element.
     *
     * @param class-string<ElementInterface> $elementType
     */
    private function applyInputSources(BaseRelationField $field, string $elementType, ElementQueryInterface $query): bool
    {
        $keys = $field->getInputSources(self::$referenceElement);
        if ($keys === '*' || $keys === null) {
            return true;
        }

        $sources = [];
        foreach ((array)$keys as $key) {
            $source = ElementHelper::findSource($elementType, (string)$key, ElementSources::CONTEXT_MODAL);
            if ($source !== null && ($source['type'] ?? null) !== ElementSources::TYPE_HEADING) {
                $sources[] = $source;
            }
        }
        if ($sources === []) {
            return false;
        }

        // Sources run on copies of the already restricted query and are combined by element ID.
        // Applying a source to the main query would let its criteria overwrite the field's own
        // restrictions on the same parameter (for example editable or status), not narrow them.
        $ids = [];
        foreach ($sources as $source) {
            $sourceQuery = clone $query;
            if ($this->applySource($sourceQuery, $source)) {
                foreach ($sourceQuery->limit(null)->ids() as $id) {
                    $ids[(int)$id] = true;
                }
            }
        }
        if ($ids === []) {
            return false;
        }
        $query->andWhere(['elements.id' => array_keys($ids)]);
        return true;
    }

    /** @param array<string,mixed> $source */
    private function applySource(ElementQueryInterface $query, array $source): bool
    {
        if (($source['type'] ?? null) === ElementSources::TYPE_CUSTOM) {
            if (empty($source['condition'])) {
                return false;
            }
            /** @var \craft\elements\conditions\ElementConditionInterface $condition */
            $condition = Craft::$app->getConditions()->createCondition($source['condition']);
            $condition->modifyQuery($query);
        }
        $this->applyCriteria($query, $source['criteria'] ?? []);
        return true;
    }

    private function applyCriteria(ElementQueryInterface $query, array $criteria): void
    {
        $criteria = ElementHelper::cleanseQueryCriteria($criteria);
        if ($criteria !== []) {
            Craft::configure($query, ComponentHelper::cleanseConfig($criteria));
        }
    }

    /**
     * @param int[] $targetIds
     * @return array<int,int>
     */
    protected function relationCountsByTargetId(FieldInterface $field, array $targetIds): array
    {
        if (!($field instanceof BaseRelationField) || !is_numeric($field->id) || (int)$field->id <= 0 || $targetIds === []) {
            return [];
        }

        $rows = (new \craft\db\Query())
            ->select(['targetId', 'count' => 'COUNT(*)'])
            ->from(Table::RELATIONS)
            ->where([
                'fieldId' => (int)$field->id,
                'targetId' => $targetIds,
            ])
            ->groupBy(['targetId'])
            ->all();

        $counts = [];
        foreach ($rows as $row) {
            $id = isset($row['targetId']) ? (int)$row['targetId'] : 0;
            $count = isset($row['count']) ? (int)$row['count'] : 0;
            if ($id > 0) {
                $counts[$id] = $count;
            }
        }

        return $counts;
    }

    /**
     * @return int[]
     */
    protected function topRelationTargetIds(int $fieldId, int $limit): array
    {
        if ($fieldId <= 0 || $limit <= 0) {
            return [];
        }

        $rows = (new \craft\db\Query())
            ->select(['targetId', 'count' => 'COUNT(*)'])
            ->from(Table::RELATIONS)
            ->where(['fieldId' => $fieldId])
            ->groupBy(['targetId'])
            ->orderBy(['count' => SORT_DESC, 'targetId' => SORT_ASC])
            ->limit($limit)
            ->all();

        $ids = [];
        foreach ($rows as $row) {
            $id = isset($row['targetId']) ? (int)$row['targetId'] : 0;
            if ($id > 0) {
                $ids[] = $id;
            }
        }

        return $ids;
    }

    abstract protected function elementTypeClass(): string;

    abstract protected function displayTypeName(): string;
}
