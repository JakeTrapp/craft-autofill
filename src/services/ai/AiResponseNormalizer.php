<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\ai;

use Craft;
use craft\base\Component;
use craft\base\ElementInterface;
use craft\base\FieldInterface;
use craft\helpers\Json;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\helpers\BooleanValue;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\models\ai\AiGenerationRequest;
use jtdev\craftautofill\models\ai\AiGenerationResult;
use jtdev\craftautofill\services\fields\adapters\AbstractFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\AbstractRelatedElementsFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\ContractReviewEditor;
use jtdev\craftautofill\services\fields\adapters\DateFieldAdapter;
use Throwable;
use yii\base\InvalidArgumentException;

class AiResponseNormalizer extends Component
{
    public AutofillFieldConfigBuilder $fieldConfigBuilder;

    public function init(): void
    {
        parent::init();

        $this->fieldConfigBuilder ??= new AutofillFieldConfigBuilder();
    }

    public function normalizeForElement(
        string $rawResponse,
        Workflow $definition,
        ElementInterface $element,
        bool $fromModel = false,
    ): AiGenerationResult {
        return $this->normalizeWithConfig(
            $rawResponse,
            fn(): array => [$definition, $this->fieldConfigBuilder->buildForElement($definition, $element)],
            $element,
            $fromModel,
        );
    }

    public function normalize(array $rawResponse, AiGenerationRequest $request): AiGenerationResult
    {
        $text = $this->extractText($rawResponse);

        if ($text === null || trim($text) === '') {
            return new AiGenerationResult([
                'success' => false,
                'suggestions' => [],
                'confidence' => $this->extractConfidence($rawResponse),
                'error' => 'Provider response did not include text output.',
            ]);
        }

        $parsed = Json::decodeIfJson($text);
        if (!is_array($parsed)) {
            return new AiGenerationResult([
                'success' => false,
                'suggestions' => [],
                'confidence' => $this->extractConfidence($rawResponse),
                'error' => 'Provider output was not valid JSON.',
            ]);
        }

        $result = new AiGenerationResult([
            'success' => true,
            'suggestions' => $parsed,
            'confidence' => $this->extractConfidence($rawResponse),
            'error' => null,
        ]);

        if (!$result->validate()) {
            $result->success = false;
            $result->error = 'Normalized result failed validation.';
        }

        return $result;
    }

    public function normalizeAutofillResponse(
        string $rawResponse,
        int $fieldId,
        ?int $entryId = null,
        ?int $siteId = null,
        bool $fromModel = false,
    ): AiGenerationResult
    {
        return $this->normalizeWithConfig(
            $rawResponse,
            fn(): array => [
                $this->fieldConfigBuilder->definitionForFieldId($fieldId),
                $this->fieldConfigBuilder->buildFromFieldId($fieldId, $entryId, $siteId),
            ],
            $entryId ? Craft::$app->getElements()->getElementById($entryId, null, $siteId) : null,
            $fromModel,
        );
    }

    /**
     * @param callable(): array{Workflow, array<string, mixed>} $load Loads the definition and its field configuration
     * once the response has parsed, so a loading failure is reported as an unsuccessful result.
     */
    private function normalizeWithConfig(
        string $rawResponse,
        callable $load,
        ?ElementInterface $element,
        bool $fromModel,
    ): AiGenerationResult {
        // Relation suggestions are matched against the field's selection condition for this element.
        return AbstractRelatedElementsFieldAdapter::withReferenceElement(
            $element,
            fn(): AiGenerationResult => $this->normalizeLoadedResponse($rawResponse, $load, $fromModel),
        );
    }

    private function normalizeLoadedResponse(string $rawResponse, callable $load, bool $fromModel): AiGenerationResult
    {
        try {
            $parsed = $this->parseSuggestionJson($rawResponse);
            [$definition, $config] = $load();
        } catch (InvalidArgumentException $exception) {
            return new AiGenerationResult([
                'success' => false,
                'suggestions' => [],
                'error' => $exception->getMessage(),
            ]);
        } catch (Throwable $exception) {
            Craft::error($exception->getMessage(), __METHOD__);

            return new AiGenerationResult([
                'success' => false,
                'suggestions' => [],
                'error' => 'Could not load Autofill field configuration.',
            ]);
        }

        $suggestions = [];
        $droppedRelatedTitles = [];
        $targetFieldMap = $this->buildTargetFieldMap($config);

        foreach ($parsed as $index => $item) {
            if (!is_array($item)) {
                continue;
            }

            $fieldName = is_scalar($item['fieldName'] ?? null) ? trim((string)$item['fieldName']) : '';

            $hasRawValue = array_key_exists('value', $item);
            $valueIsNull = $hasRawValue && $item['value'] === null;
            if ($fromModel && $valueIsNull) {
                continue;
            }
            $rawValue = $hasRawValue && !$valueIsNull ? $item['value'] : '';
            $match = $this->resolveTargetFieldMatch($fieldName, $targetFieldMap);
            $displayFieldName = trim((string)($match['name'] ?? $fieldName));
            $targetFieldUid = (string)($match['targetFieldUid'] ?? '');
            $fieldContract = is_array($match['fieldContract'] ?? null) ? $match['fieldContract'] : [];
            $field = $this->getCustomField($definition, $targetFieldUid);
            $adapter = $this->adapterFor($field);
            $row = is_array($match['row'] ?? null) ? $match['row'] : [];
            $currentValue = $match['currentValue'] ?? null;
            $hasCurrentValue = $config['hasCurrentValueByUid'][$targetFieldUid] ?? false;
            $overrideCurrentValue = BooleanValue::parse($match['overrideCurrentValue'] ?? true, true);
            if ($fromModel && !$overrideCurrentValue && $hasCurrentValue) {
                continue;
            }
            $validationErrors = [];

            if (!$hasRawValue) {
                $validationErrors[] = 'Suggestion is missing a value.';
            } elseif ($valueIsNull) {
                $validationErrors[] = 'Suggestion value cannot be null.';
            }

            if ($match === null) {
                $validationErrors[] = 'Suggestion field could not be matched to a configured field.';
            }

            if ($fromModel && $validationErrors === [] && $field !== null) {
                try {
                    $pruned = $adapter?->pruneUnavailableTitles($field, $rawValue);
                } catch (Throwable) {
                    // Fall back to strict validation when choices could not be looked up.
                    $pruned = null;
                }
                if ($pruned !== null) {
                    $droppedRelatedTitles[] = [
                        'fieldName' => $displayFieldName,
                        'targetFieldUid' => $targetFieldUid,
                        'titles' => $pruned['dropped'],
                        'suggestionSkipped' => $pruned['titles'] === [],
                    ];
                    // Never treat a response containing only unavailable titles as an instruction to clear a field.
                    if ($pruned['titles'] === []) continue;
                    $rawValue = $pruned['titles'];
                }
            }

            if ($match === null) {
                $value = $this->normalizeUnmatchedSuggestionValue($rawValue);
                $valueErrors = $this->validateByContract($rawValue, $value, []);
            } else {
                [$value, $valueErrors] = $this->checkValue($field, $rawValue, $row, $fieldContract, $currentValue, $hasRawValue && $hasCurrentValue);
            }
            $validationErrors = array_merge($validationErrors, $valueErrors);
            $reviewEditor = $field !== null && $adapter !== null
                ? $adapter->describeReview($field, $value, $fieldContract)
                : ContractReviewEditor::describe($fieldContract, $value) ?? ContractReviewEditor::textarea();

            $suggestions[] = [
                'fieldName' => $fieldName,
                'displayFieldName' => $displayFieldName !== '' ? $displayFieldName : $fieldName,
                'value' => $value,
                'rawValue' => $item['value'] ?? null,
                'reviewEditor' => $reviewEditor,
                'hasRawValue' => $hasRawValue,
                'valueIsNull' => $valueIsNull,
                'targetFieldUid' => $targetFieldUid,
                'matchedHandle' => (string)($match['handle'] ?? ''),
                'requiresApproval' => BooleanValue::parse($match['requiresApproval'] ?? true, true),
                'overrideCurrentValue' => $overrideCurrentValue,
                'hasCurrentValue' => $hasCurrentValue,
                'validationErrors' => array_values(array_unique($validationErrors)),
            ];
        }

        return new AiGenerationResult([
            'success' => true,
            'suggestions' => $suggestions,
            'droppedRelatedTitles' => $droppedRelatedTitles,
            'error' => null,
        ]);
    }

    /**
     * Normalizes and validates one value for a configured output, for generated responses and saves alike.
     *
     * @param FieldInterface|null $field Null for native properties, which follow their contract instead of an adapter.
     * @param array<string, mixed> $row The output's workflow row.
     * @return array{mixed, string[]} The normalized value, and why it can't be saved.
     */
    public function checkValue(
        ?FieldInterface $field,
        mixed $rawValue,
        array $row,
        array $contract,
        mixed $currentValue,
        bool $hasCurrentValue,
    ): array {
        $adapter = $this->adapterFor($field);
        if ($field !== null && $adapter !== null) {
            try {
                $value = $adapter->normalizeForOutput($field, $rawValue, $row, $currentValue);
            } catch (Throwable) {
                $value = '';
            }
            try {
                $errors = $adapter->validationErrors($field, $rawValue, $value);
            } catch (Throwable) {
                $errors = ['Suggestion value is not valid for this field type.'];
            }
        } else {
            $value = $this->normalizeByContract($rawValue, $contract);
            $errors = $this->validateByContract($rawValue, $value, $contract);
        }

        if ($hasCurrentValue && ($this->isEmptySuggestion($rawValue, $value) || $adapter?->isEmptySuggestion($value))) {
            $errors[] = 'An empty suggestion cannot erase existing content.';
        }
        return [$value, $errors];
    }

    private function adapterFor(?FieldInterface $field): ?AbstractFieldAdapter
    {
        return $field === null ? null : AutofillPlugin::getInstance()->getFieldAdapterService()->getBehaviorForField($field);
    }

    private function extractText(array $rawResponse): ?string
    {
        if (isset($rawResponse['output_text']) && is_string($rawResponse['output_text'])) {
            return $rawResponse['output_text'];
        }

        $output = $rawResponse['output'] ?? null;
        if (!is_array($output)) {
            return null;
        }

        foreach ($output as $item) {
            if (!is_array($item)) {
                continue;
            }

            $content = $item['content'] ?? null;
            if (!is_array($content)) {
                continue;
            }

            foreach ($content as $contentItem) {
                if (!is_array($contentItem)) {
                    continue;
                }

                $text = $contentItem['text'] ?? null;
                if (is_string($text) && $text !== '') {
                    return $text;
                }
            }
        }

        return null;
    }

    private function isEmptySuggestion(mixed $raw, mixed $normalized): bool
    {
        if ($raw === null || $raw === [] || (is_string($raw) && trim($raw) === '')) return true;
        if (is_array($normalized)) {
            if ($normalized === []) return true;
            foreach (['selectedTitles', 'selectedAssetIds', 'rows', 'addresses'] as $key) {
                if (array_key_exists($key, $normalized) && $normalized[$key] === []) return true;
            }
        }
        return false;
    }

    private function extractConfidence(array $rawResponse): ?float
    {
        $confidence = $rawResponse['confidence'] ?? null;
        if (is_numeric($confidence)) {
            return (float)$confidence;
        }

        return null;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function parseSuggestionJson(string $rawResponse): array
    {
        $text = trim($rawResponse);
        if ($text === '') {
            throw new InvalidArgumentException('Response cannot be empty.');
        }

        $parsed = Json::decodeIfJson($text);
        if (!is_array($parsed)) {
            $start = strpos($text, '[');
            $end = strrpos($text, ']');

            if ($start !== false && $end !== false && $end > $start) {
                $parsed = Json::decode(substr($text, $start, $end - $start + 1));
            }
        }

        if (!is_array($parsed)) {
            throw new InvalidArgumentException('Response must be valid JSON.');
        }

        if (array_is_list($parsed)) {
            return $parsed;
        }

        $suggestions = $parsed['suggestions'] ?? null;
        if (is_array($suggestions) && array_is_list($suggestions)) {
            return $suggestions;
        }

        $result = $parsed['result'] ?? null;
        if (is_array($result) && array_is_list($result)) {
            return $result;
        }

        throw new InvalidArgumentException('Response must be a JSON array or an object with a suggestions/result array.');
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function buildTargetFieldMap(array $config): array
    {
        $map = [];

        foreach (($config['rows'] ?? []) as $row) {
            if (!is_array($row) || ($row['enabled'] ?? true) === false) {
                continue;
            }

            $targetFieldUid = (string)($row['targetFieldUid'] ?? '');
            $name = (string)($config['fieldNameByUid'][$targetFieldUid] ?? $targetFieldUid);
            $handle = (string)($config['fieldHandleByUid'][$targetFieldUid] ?? '');

            if ($name === '' || $handle === '') {
                continue;
            }

            $target = [
                'targetFieldUid' => $targetFieldUid,
                'name' => $name,
                'handle' => $handle,
                'requiresApproval' => $row['requiresApproval'] ?? true,
                'overrideCurrentValue' => $row['overrideCurrentValue'] ?? true,
                'row' => $row,
                'currentValue' => $config['currentValueByUid'][$targetFieldUid] ?? null,
                'fieldContract' => $config['fieldContractsByUid'][$targetFieldUid] ?? [],
            ];
            foreach ([$name, $handle, $targetFieldUid] as $alias) {
                $key = $this->normalizeName($alias);
                if (array_key_exists($key, $map) && ($map[$key]['targetFieldUid'] ?? '') !== $targetFieldUid) {
                    $map[$key] = null;
                } elseif (!array_key_exists($key, $map)) {
                    $map[$key] = $target;
                }
            }
        }

        return $map;
    }

    /**
     * @param array<string, array<string, mixed>> $targetFieldMap
     * @return array<string, mixed>|null
     */
    private function resolveTargetFieldMatch(string $fieldName, array $targetFieldMap): ?array
    {
        $normalized = $this->normalizeName($fieldName);
        if ($normalized !== '' && isset($targetFieldMap[$normalized])) {
            return $targetFieldMap[$normalized];
        }

        return null;
    }

    private function normalizeUnmatchedSuggestionValue(mixed $value): mixed
    {
        if (is_array($value)) {
            $encoded = Json::encode($value, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
            return is_string($encoded) ? $encoded : '';
        }

        if (is_object($value)) {
            if ($value instanceof \JsonSerializable) {
                return $this->normalizeUnmatchedSuggestionValue($value->jsonSerialize());
            }

            return $this->normalizeUnmatchedSuggestionValue((array)$value);
        }

        return is_scalar($value) ? trim((string)$value) : '';
    }

    private function getCustomField(Workflow $definition, string $fieldUid): ?FieldInterface
    {
        if ($fieldUid === '' || str_starts_with($fieldUid, '__native__:')) {
            return null;
        }

        return AutofillPlugin::getInstance()
            ->getEntryTypeFieldResolverService()
            ->resolveForWorkflow($definition, $fieldUid);
    }

    private function normalizeByContract(mixed $value, array $fieldContract): mixed
    {
        $type = (string)($fieldContract['type'] ?? 'string');

        if (($fieldContract['format'] ?? '') === 'date-time' && is_string($value)) {
            $date = DateFieldAdapter::parseDateTime($value, new \DateTimeZone(Craft::$app->getTimeZone()));
            return $date?->format(\DateTimeInterface::ATOM) ?? trim($value);
        }

        if ($type === 'number') {
            return $this->normalizeNumber($value);
        }

        if ($type === 'boolean') {
            return BooleanValue::parse($value, false);
        }

        if ($type === 'array') {
            return $this->normalizeOptionValues($value, $fieldContract);
        }

        // Plain string fields (including native entry titles) are not option lists.
        // Passing them through normalizeOptionValue() splits comma-containing text
        // before it can be reviewed or saved.
        if (!is_array($fieldContract['options'] ?? null)) {
            return $this->normalizeStringValue($value);
        }

        return $this->normalizeOptionValue($value, $fieldContract);
    }

    private function normalizeStringValue(mixed $value): string
    {
        if (is_string($value)) {
            return trim($value);
        }

        if (is_scalar($value)) {
            return trim((string)$value);
        }

        return '';
    }

    /**
     * @return string[]
     */
    private function validateByContract(mixed $rawValue, mixed $normalizedValue, array $fieldContract): array
    {
        $errors = [];
        $type = (string)($fieldContract['type'] ?? 'string');

        if ($type === 'string' && !is_scalar($rawValue) && $rawValue !== null) $errors[] = 'Suggestion value must be text.';

        if ($type === 'number' && !is_numeric($normalizedValue)) {
            $errors[] = 'Suggestion value must be numeric.';
        }

        if ($type === 'boolean' && !$this->isBoolLike($rawValue)) {
            $errors[] = 'Suggestion value must be boolean.';
        }

        if ($type === 'array' && !is_array($normalizedValue)) {
            $errors[] = 'Suggestion value must be an array.';
        }

        $options = $fieldContract['options'] ?? null;

        if (is_array($options) && $options !== [] && $type !== 'array' && $this->hasMultipleNormalizedOptions($rawValue, $fieldContract)) {
            $errors[] = 'Suggestion value must contain exactly one option.';
        }

        $format = (string)($fieldContract['format'] ?? '');
        if ($format === 'date-time' && (!is_string($rawValue) || DateFieldAdapter::parseDateTime($normalizedValue) === null)) {
            $errors[] = 'Suggestion value must be a valid date.';
        }

        if ($format === 'date' && (!is_string($rawValue) || !(new DateFieldAdapter())->validateSuggestion(new \craft\fields\Date(['showTime' => false]), $rawValue))) {
            $errors[] = 'Suggestion value must be a valid date.';
        }

        if ($format === 'time' && !$this->isValidTimeValue($normalizedValue)) {
            $errors[] = 'Suggestion value must be a valid time.';
        }

        if ($format === 'email') {
            $candidate = trim((string)$rawValue);
            if ($candidate === '' || filter_var($candidate, FILTER_VALIDATE_EMAIL) === false) {
                $errors[] = 'Suggestion value must be a valid email address.';
            }
        }

        if ($format === 'color') {
            $candidate = trim((string)$normalizedValue);
            if ($candidate === '' || !$this->isValidColor($candidate)) {
                $errors[] = 'Suggestion value must be a valid color.';
            }
        }

        $allowCustomValue = BooleanValue::parse($fieldContract['allowCustomValue'] ?? false, false);
        if (is_array($options) && $options !== [] && !$allowCustomValue) {
            if ($type === 'array' && !$this->matchesOptions($normalizedValue, $options)) {
                $errors[] = 'Suggestion values must match the configured options.';
            } elseif ($type !== 'array' && !$this->matchesOption($rawValue, $options)) {
                $errors[] = 'Suggestion value must match one of the configured options.';
            }
        }

        return $errors;
    }

    private function normalizeOptionValue(mixed $value, array $fieldContract): string
    {
        $normalizedValues = $this->normalizeOptionValues($value, $fieldContract);
        return $normalizedValues[0] ?? '';
    }

    /**
     * @return string[]
     */
    private function normalizeOptionValues(mixed $value, array $fieldContract): array
    {
        if (is_array($value)) {
            $normalized = [];
            foreach ($value as $item) {
                $resolved = $this->normalizeOptionValue($item, $fieldContract);
                if ($resolved !== '' && !in_array($resolved, $normalized, true)) {
                    $normalized[] = $resolved;
                }
            }

            return $normalized;
        }

        $raw = trim((string)$value);
        $options = $fieldContract['options'] ?? null;

        if ($raw !== '' && str_starts_with($raw, '[')) {
            $decoded = Json::decodeIfJson($raw);
            if (is_array($decoded)) {
                return $this->normalizeOptionValues($decoded, $fieldContract);
            }
        }

        if (is_array($options)) {
            foreach ($options as $option) {
                if (!is_array($option)) {
                    continue;
                }

                $optionValue = trim((string)($option['value'] ?? ''));
                $optionLabel = trim((string)($option['label'] ?? ''));

                if ($raw === $optionValue || strcasecmp($raw, $optionLabel) === 0) {
                    return [$optionValue];
                }
            }
        }

        if ($raw === '') {
            return [];
        }

        $parts = preg_split('/\s*(?:,|\n|\r\n|;)\s*/', $raw) ?: [];
        $parts = array_values(array_filter(array_map('trim', $parts), static fn(string $part) => $part !== ''));

        if (count($parts) > 1) {
            return $this->normalizeOptionValues($parts, $fieldContract);
        }

        return [$raw];
    }

    private function normalizeNumber(mixed $value): ?float
    {
        if (is_numeric($value)) {
            return (float)$value;
        }

        $cleaned = preg_replace('/[^\d.+-]/', '', str_replace([',', ' '], '', (string)$value));
        if ($cleaned === null || $cleaned === '' || in_array($cleaned, ['.', '-', '+'], true) || !is_numeric($cleaned)) {
            return null;
        }

        return (float)$cleaned;
    }

    private function isValidTimeValue(mixed $value): bool
    {
        $raw = trim((string)$value);
        if ($raw === '') {
            return false;
        }

        if (preg_match('/^\d{2}:\d{2}$/', $raw) !== 1 && preg_match('/^\d{2}:\d{2}:\d{2}$/', $raw) !== 1) {
            return false;
        }

        [$hour, $minute, $second] = array_pad(array_map('intval', explode(':', $raw)), 3, 0);
        return $hour >= 0 && $hour <= 23 && $minute >= 0 && $minute <= 59 && $second >= 0 && $second <= 59;
    }

    /**
     * @param array<int, mixed> $options
     */
    private function matchesOption(mixed $value, array $options): bool
    {
        $raw = trim((string)$value);

        foreach ($options as $option) {
            if (!is_array($option)) {
                continue;
            }

            if ($raw === trim((string)($option['value'] ?? '')) || strcasecmp($raw, trim((string)($option['label'] ?? ''))) === 0) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param array<int, mixed> $values
     * @param array<int, mixed> $options
     */
    private function matchesOptions(mixed $values, array $options): bool
    {
        if (!is_array($values) || $values === []) {
            return false;
        }

        foreach ($values as $value) {
            if (!$this->matchesOption($value, $options)) {
                return false;
            }
        }

        return true;
    }

    private function hasMultipleNormalizedOptions(mixed $value, array $fieldContract): bool
    {
        return count($this->normalizeOptionValues($value, $fieldContract)) > 1;
    }

    private function isValidColor(string $value): bool
    {
        return preg_match('/^#?(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/', trim($value)) === 1;
    }

    private function isBoolLike(mixed $value): bool
    {
        if (is_bool($value) || is_numeric($value)) {
            return true;
        }

        if (!is_string($value)) {
            return false;
        }

        return in_array(strtolower(trim($value)), ['0', '1', 'false', 'true', 'off', 'on', 'no', 'yes'], true);
    }

    private function normalizeName(mixed $value): string
    {
        $normalized = trim((string)$value);
        if ($normalized === '') {
            return '';
        }

        return strtolower($normalized);
    }
}
