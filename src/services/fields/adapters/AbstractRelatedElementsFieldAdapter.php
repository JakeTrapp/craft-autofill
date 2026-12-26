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
use jtdev\craftautofill\helpers\BooleanValue;
use yii\base\InvalidConfigException;

abstract class AbstractRelatedElementsFieldAdapter extends AbstractFieldAdapter
{
    /** The default Most popular count, kept for existing workflows that never stored one. */
    public const DEFAULT_TOP_N = 25;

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
        $limit = self::candidateLimit();
        $requestedTopN = $this->relatedTopN($promptConfig);
        $maxSelections = $this->maxSelections($field);

        // Most popular sends the editor's count; All sends every eligible title. The site-wide
        // ceiling caps both, and 0 removes only that ceiling, never the editor's own count.
        $wanted = $mode === 'topN' ? $requestedTopN : null;
        if ($limit > 0) {
            $wanted = $wanted === null ? $limit : min($wanted, $limit);
        }
        ['titles' => $candidateTitles, 'truncated' => $truncated] = $this->candidateList($field, $mode, $wanted);
        // Only report a cut the editor didn't ask for: the ceiling, not their own Most popular count.
        $limited = $truncated && $limit > 0 && ($mode === 'all' || $requestedTopN > $limit);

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
        if ($limited) {
            $rules[] = sprintf('The candidate list is limited to %d of the available titles.', $limit);
            Craft::info(sprintf('Autofill sent %d of the available candidates for the "%s" field (relatedCandidateLimit).', $limit, (string)($field->handle ?? '')), __METHOD__);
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
            'topN' => $mode === 'topN' ? $requestedTopN : null,
        ];
    }

    /**
     * Why a related selection can't be saved, or null when it can. Counts over the site's ceiling are
     * rejected rather than silently lowered; 0 as the ceiling accepts any count of 1 or more.
     *
     * @param array<string,mixed> $related
     */
    public static function relatedConfigError(array $related, int $limit): ?string
    {
        $mode = $related['mode'] ?? 'topN';
        if (!in_array($mode, ['topN', 'all'], true)) {
            return 'Related selection must be "topN" (Most popular) or "all".';
        }
        if ($mode !== 'topN') {
            return null;
        }
        $topN = $related['topN'] ?? self::DEFAULT_TOP_N;
        $whole = is_int($topN) || (is_string($topN) && preg_match('/^\d{1,9}$/', trim($topN)) === 1) || (is_float($topN) && floor($topN) === $topN);
        if (!$whole || (int)$topN < 1 || ($limit > 0 && (int)$topN > $limit)) {
            return $limit > 0
                ? sprintf('The Most popular count must be a whole number from 1 to %d, the site’s relatedCandidateLimit.', $limit)
                : 'The Most popular count must be a whole number of 1 or more.';
        }
        return null;
    }

    /** The site-wide ceiling from config/autofill.php; 0 means none. Throws a RuntimeException with a clear message for invalid values. */
    public static function candidateLimit(): int
    {
        return \jtdev\craftautofill\AutofillPlugin::getInstance()->getSettings()->getRelatedCandidateLimit();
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

    public function normalizeForOutput(FieldInterface $field, mixed $value, array $row, mixed $currentValue = null): mixed
    {
        $titles = $this->normalizeSuggestion($field, $value);
        if (
            !$this->reviewsTitles() ||
            !BooleanValue::parse($row['related']['forceUseCurrentValues'] ?? false, false) ||
            !is_array($currentValue)
        ) {
            return $titles;
        }

        $merged = [];
        foreach (array_merge($currentValue, $titles) as $title) {
            $trimmed = trim((string)$title);
            if ($trimmed !== '' && !isset($merged[strtolower($trimmed)])) {
                $merged[strtolower($trimmed)] = $trimmed;
            }
        }

        return array_slice(array_values($merged), 0, $this->maxSelections($field));
    }

    public function validationErrors(FieldInterface $field, mixed $rawValue, mixed $normalizedValue): array
    {
        // Retained selections count toward the minimum after merging.
        return $this->suggestionValidationErrors($field, $rawValue, checkMinimum: false)
            ?: $this->suggestionValidationErrors($field, $normalizedValue);
    }

    protected function describeFieldReview(FieldInterface $field, mixed $value, array $contract): array
    {
        return $this->reviewsTitles()
            ? ['type' => 'relatedTitles', 'source' => 'adapter:related']
            : parent::describeFieldReview($field, $value, $contract);
    }

    /** Custom adapters extending this class under their own key are validated here but keep the plain editor and values. */
    private function reviewsTitles(): bool
    {
        return in_array($this->getKey(), ['categories', 'tags', 'entries'], true);
    }

    public function pruneUnavailableTitles(FieldInterface $field, mixed $value): ?array
    {
        if (!$this->reviewsTitles()) {
            return null;
        }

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
        return $this->candidateList($field, $mode, $topN)['titles'];
    }

    /**
     * How many eligible candidates this field offers and their total title length, for the
     * workflow editor's context-size estimate. One aggregate query; no elements are loaded.
     * Conditions that depend on the entry being filled are evaluated without one.
     *
     * @return array{count: int, titleChars: int}|null
     */
    public function candidateStats(FieldInterface $field): ?array
    {
        $query = $this->buildElementQuery($field);
        if ($query === null) {
            return ['count' => 0, 'titleChars' => 0];
        }
        $row = $query
            ->select(['count' => 'COUNT(*)', 'titleChars' => 'SUM(CHAR_LENGTH([[elements_sites.title]]))'])
            ->orderBy(null)
            ->limit(null)
            ->asArray()
            ->all()[0] ?? null;
        return is_array($row) ? ['count' => (int)$row['count'], 'titleChars' => (int)$row['titleChars']] : null;
    }

    /**
     * Eligible candidate titles, read as ID/title projections without loading elements.
     *
     * Most popular orders by this field's relation count, then title, then ID, and fills any
     * remaining places with less used or unused titles in the same order. All orders by title,
     * then ID. Both stop at $max distinct, nonblank titles (null reads every eligible title) and
     * report whether more were available.
     *
     * @return array{titles: string[], truncated: bool}
     */
    protected function candidateList(FieldInterface $field, string $mode, ?int $max): array
    {
        $query = $this->buildElementQuery($field);
        if ($query === null || ($max !== null && $max <= 0)) {
            return ['titles' => [], 'truncated' => false];
        }

        $order = ['elements_sites.title' => SORT_ASC, 'elements.id' => SORT_ASC];
        if ($mode === 'topN' && $field instanceof BaseRelationField && is_numeric($field->id) && (int)$field->id > 0) {
            // How often each candidate is already related in this field, counted per row through
            // the relations targetId index. Used only for ordering, so the outer query that loads
            // the selected rows counts just those.
            $popularity = sprintf('(SELECT COUNT(*) FROM %s [[autofillRelations]] WHERE [[autofillRelations.targetId]] = [[elements.id]] AND [[autofillRelations.fieldId]] = %d)', Table::RELATIONS, (int)$field->id);
            $order = [$popularity => SORT_DESC] + $order;
        }
        $query
            ->select(['id' => 'elements.id', 'title' => 'elements_sites.title'])
            ->andWhere(['not', ['elements_sites.title' => null]])
            ->andWhere(['not', ['elements_sites.title' => '']])
            ->orderBy($order)
            ->asArray();

        $titles = [];
        $seen = [];
        $offset = 0;
        while (true) {
            // One extra row tells whether anything was left out; about 10% more absorbs duplicate
            // and blank titles, so a second page is rarely needed.
            $pageSize = $max === null ? null : (int)ceil(($max - count($titles) + 1) * 1.1) + 10;
            $rows = (clone $query)->offset($offset)->limit($pageSize)->all();
            foreach ($rows as $row) {
                $title = trim((string)($row['title'] ?? ''));
                if ($title === '' || isset($seen[$title])) {
                    continue;
                }
                if ($max !== null && count($titles) >= $max) {
                    return ['titles' => $titles, 'truncated' => true];
                }
                $seen[$title] = true;
                $titles[] = $title;
            }
            if ($pageSize === null || count($rows) < $pageSize) {
                return ['titles' => $titles, 'truncated' => false];
            }
            $offset += $pageSize;
        }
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

        // Read only the eligible elements whose titles could match, as ID/title pairs. The
        // database filter is a superset of the exact comparison below, which still decides.
        $keys = [];
        foreach ($titles as $title) {
            $key = mb_strtolower(trim((string)$title));
            if ($key !== '') {
                $keys[$key] = true;
            }
        }
        if ($keys === []) {
            return [];
        }
        $params = [];
        foreach (array_keys($keys) as $index => $key) {
            $params[':autofillTitle' . $index] = (string)$key;
        }
        $query
            ->select(['id' => 'elements.id', 'title' => 'elements_sites.title'])
            ->andWhere(new \yii\db\Expression('LOWER(TRIM([[elements_sites.title]])) IN (' . implode(', ', array_keys($params)) . ')', $params))
            ->orderBy(['elements.id' => SORT_ASC])
            ->limit(null)
            ->asArray();

        try {
            $rows = $query->all();
        } catch (\Throwable $error) {
            if (!$ignoreQueryFailure) throw $error;
            return [];
        }

        $idsByLowerTitle = [];
        foreach ($rows as $row) {
            $title = trim((string)($row['title'] ?? ''));
            if ($title === '' || !is_numeric($row['id'] ?? null)) {
                continue;
            }
            $idsByLowerTitle[strtolower($title)][(int)$row['id']] = (int)$row['id'];
        }

        $matched = [];
        foreach ($titles as $title) {
            $key = strtolower(trim((string)$title));
            if ($key === '' || !isset($idsByLowerTitle[$key])) {
                continue;
            }
            $candidateIds = array_values($idsByLowerTitle[$key]);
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

    /** The editor's Most popular count. Validation rejects counts over the ceiling before they are saved. */
    protected function relatedTopN(array $promptConfig): int
    {
        $related = is_array($promptConfig['related'] ?? null) ? $promptConfig['related'] : [];
        return max(1, (int)($related['topN'] ?? self::DEFAULT_TOP_N));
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
        // Each source joins as an ID subquery, so the database filters instead of PHP holding
        // and resending every eligible ID. A source that matches nothing (or can't run) is left
        // out, and when none match the field offers nothing.
        $conditions = [];
        foreach ($sources as $source) {
            $sourceQuery = clone $query;
            if ($this->applySource($sourceQuery, $source) && $sourceQuery->limit(null)->exists()) {
                $conditions[] = ['elements.id' => $sourceQuery->select(['elements.id'])->orderBy(null)];
            }
        }
        if ($conditions === []) {
            return false;
        }
        $query->andWhere(count($conditions) === 1 ? $conditions[0] : ['or', ...$conditions]);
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

    abstract protected function elementTypeClass(): string;

    abstract protected function displayTypeName(): string;
}
