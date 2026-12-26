<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\ai;

use Craft;
use craft\base\Component;
use craft\base\ElementInterface;
use craft\base\FieldInterface;
use craft\elements\Asset;
use craft\elements\Entry;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\fields\AutofillField;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\services\assets\AssetInputService;
use jtdev\craftautofill\services\fields\FieldValuePresence;
use jtdev\craftautofill\services\fields\adapters\AbstractRelatedElementsFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\FieldAdapterInterface;
use RuntimeException;

class AutofillFieldConfigBuilder extends Component
{
    /** Prompt and normalization data for a field ID, used by the field-based entry points. */
    public function buildFromFieldId(int $fieldId, ?int $entryId = null, ?int $siteId = null): array
    {
        return $this->buildForElement($this->definitionForFieldId($fieldId), $this->resolveEntry($entryId, $siteId));
    }

    public function definitionForFieldId(int $fieldId): Workflow
    {
        $field = Craft::$app->getFields()->getFieldById($fieldId);
        if (!$field instanceof AutofillField) {
            throw new RuntimeException(sprintf('Autofill field %d could not be found.', $fieldId));
        }
        return AutofillPlugin::getInstance()->getWorkflowService()->resolveForField($field)
            ?? throw new RuntimeException('Autofill workflow is unavailable.');
    }

    /**
     * @return array<string, mixed>
     */
    public function buildForElement(Workflow $definition, ?ElementInterface $entry): array
    {
        $fieldContractsByUid = [];
        $fieldNameByUid = [];
        $fieldHandleByUid = [];
        $fieldAdapterKeyByUid = [];
        $contextValueByUid = [];
        $hasCurrentValueByUid = [];
        $currentValueByUid = [];

        foreach ($this->nativeFields() as $uid => $meta) {
            $fieldNameByUid[$uid] = $meta['name'];
            $fieldHandleByUid[$uid] = $meta['handle'];
            $fieldContractsByUid[$uid] = $this->nativeContract($uid, $entry);
            $fieldAdapterKeyByUid[$uid] = $meta['adapter'];
            $contextValueByUid[$uid] = '';
        }

        $adapterService = AutofillPlugin::getInstance()->getFieldAdapterService();
        $rowPromptConfigByUid = [];
        foreach ($definition->rows as $row) {
            if (!is_array($row)) {
                continue;
            }

            $targetUid = trim((string)($row['targetFieldUid'] ?? ''));
            if ($targetUid === '') {
                continue;
            }

            $rowPromptConfigByUid[$targetUid] = $row;
        }

        $contextUids = array_fill_keys(array_column(array_filter($definition->contextRows, static fn(array $row): bool => $row['enabled'] ?? true), 'fieldUid'), true);
        if ($entry instanceof Entry) {
            foreach (array_keys($rowPromptConfigByUid) as $targetUid) {
                $rowPromptConfigByUid[$targetUid]['entryId'] = (int)$entry->id;
            }
        }

        foreach ($this->layoutFields($definition) as $uid => $layoutField) {
            if (!isset($rowPromptConfigByUid[$uid]) && !isset($contextUids[$uid])) continue;
            $adapter = $adapterService->getAdapterForField($layoutField);
            if ($adapter === null) {
                continue;
            }

            $fieldContractsByUid[$uid] = \jtdev\craftautofill\services\fields\adapters\AbstractRelatedElementsFieldAdapter::withReferenceElement($entry, fn(): array => $adapter->buildPromptContract($layoutField, $rowPromptConfigByUid[$uid] ?? []));
            $fieldNameByUid[$uid] = (string)($layoutField->name ?? $uid);
            $fieldHandleByUid[$uid] = (string)($layoutField->handle ?? '');
            $fieldAdapterKeyByUid[$uid] = $adapter->getKey();
            $rawValue = $this->resolveCustomFieldRawValue($entry, $layoutField->handle ?? '');
            $hasCurrentValueByUid[$uid] = $entry !== null && !FieldValuePresence::isEmpty($rawValue, $entry, $layoutField);
            $readCurrent = isset($contextUids[$uid]) || ($rowPromptConfigByUid[$uid]['includeCurrentFieldValue'] ?? true) || $this->relatedForceUseCurrentValues($rowPromptConfigByUid[$uid] ?? []);
            $contextValueByUid[$uid] = $readCurrent && $hasCurrentValueByUid[$uid] ? $this->resolveCustomFieldContextValue($rawValue, $layoutField, $adapter) : '';
            $currentValueByUid[$uid] = $this->retainedTitles($adapter, $rawValue, $rowPromptConfigByUid[$uid] ?? []);
        }

        if ($entry instanceof Entry) {
            $contextValueByUid['__native__:title'] = trim((string)($entry->title ?? ''));
            $contextValueByUid['__native__:slug'] = trim((string)($entry->slug ?? ''));
            $contextValueByUid['__native__:enabled'] = $entry->enabled ? 'true' : 'false';
            $contextValueByUid['__native__:postDate'] = $entry->postDate?->format(\DateTimeInterface::ATOM) ?? '';
            $contextValueByUid['__native__:expiryDate'] = $entry->expiryDate?->format(\DateTimeInterface::ATOM) ?? '';
        }

        if ($entry instanceof Asset) {
            $fieldNameByUid['__native__:alt'] = 'Alt text';
            $fieldHandleByUid['__native__:alt'] = 'alt';
            $fieldContractsByUid['__native__:alt'] = $this->nativeContract('__native__:alt', $entry);
            $fieldAdapterKeyByUid['__native__:alt'] = 'plainText';
            $contextValueByUid['__native__:alt'] = (string)$entry->alt;
            $contextValueByUid['__native__:title'] = (string)$entry->title;
            $fieldNameByUid['__asset__:file'] = 'This asset’s file';
            $fieldHandleByUid['__asset__:file'] = '__file';
            $fieldContractsByUid['__asset__:file'] = $this->nativeContract('__asset__:file', $entry);
        }

        if ($entry instanceof Entry || $entry instanceof Asset) {
            foreach ($this->nativeHandles($entry) as $handle) {
                $hasCurrentValueByUid['__native__:' . $handle] = !FieldValuePresence::isEmpty($entry->{$handle}, $entry);
            }
        }
        $assetMetadataByUid = $entry === null ? [] : (new AssetInputService())->collect($definition, $entry, false)['metadata'];

        return [
            'globalPrompt' => $definition->globalPrompt,
            'rows' => $definition->rows,
            'contextRows' => $definition->contextRows,
            'fieldNameByUid' => $fieldNameByUid,
            'fieldHandleByUid' => $fieldHandleByUid,
            'fieldContractsByUid' => $fieldContractsByUid,
            'fieldAdapterKeyByUid' => $fieldAdapterKeyByUid,
            'contextValueByUid' => $contextValueByUid,
            'hasCurrentValueByUid' => $hasCurrentValueByUid,
            'assetMetadataByUid' => $assetMetadataByUid,
            'currentValueByUid' => $currentValueByUid,
        ];
    }

    /**
     * What saving one suggestion needs to know about its output: only that field is read, and no choices are loaded.
     *
     * @return array{field: ?FieldInterface, row: array<string, mixed>, contract: array<string, mixed>, currentValue: ?array, hasCurrentValue: bool}|null
     * Null when the workflow has no such enabled output. `field` is null for native properties.
     */
    public function outputForSave(Workflow $definition, ElementInterface $element, string $uid): ?array
    {
        $row = null;
        foreach ($definition->rows as $candidate) {
            if (is_array($candidate) && ($candidate['enabled'] ?? true) !== false && (string)($candidate['targetFieldUid'] ?? '') === $uid) {
                $row = $candidate;
                break;
            }
        }
        if ($row === null) {
            return null;
        }

        // Refuses the save when an asset the workflow reads is no longer available to this user.
        (new AssetInputService())->collect($definition, $element, false);

        $contract = $this->nativeContract($uid, $element);
        if ($contract !== null) {
            $handle = substr($uid, strlen('__native__:'));
            return [
                'field' => null,
                'row' => $row,
                'contract' => $contract,
                'currentValue' => null,
                'hasCurrentValue' => in_array($handle, $this->nativeHandles($element), true) && !FieldValuePresence::isEmpty($element->{$handle}, $element),
            ];
        }

        $field = $this->layoutFields($definition)[$uid] ?? null;
        $adapter = $field === null ? null : AutofillPlugin::getInstance()->getFieldAdapterService()->getAdapterForField($field);
        if ($adapter === null) {
            return null;
        }
        $current = $this->resolveCustomFieldRawValue($element, $field->handle);
        return [
            'field' => $field,
            'row' => $row,
            'contract' => [],
            'currentValue' => $this->retainedTitles($adapter, $current, $row),
            'hasCurrentValue' => !FieldValuePresence::isEmpty($current, $element, $field),
        ];
    }

    /** @return array<string, FieldInterface> The custom fields in the workflow's layout, by layout UID. */
    private function layoutFields(Workflow $definition): array
    {
        $scope = match (true) {
            $definition->volumeUid !== '' => Craft::$app->getVolumes()->getVolumeByUid($definition->volumeUid),
            $definition->entryTypeUid !== '' => Craft::$app->getEntries()->getEntryTypeByUid($definition->entryTypeUid),
            default => null,
        };

        $fields = [];
        foreach ($scope?->getFieldLayout()->getCustomFields() ?? [] as $field) {
            $uid = trim((string)($field->layoutElement->uid ?? '')) ?: trim((string)($field->uid ?? ''));
            if ($uid !== '') {
                $fields[$uid] = $field;
            }
        }
        return $fields;
    }

    /** @return array<string, string>|null Null when the UID isn't a native property of this kind of element. */
    private function nativeContract(string $uid, ?ElementInterface $element): ?array
    {
        if ($element instanceof Asset && $uid === '__native__:alt') {
            return ['type' => 'string'];
        }
        if ($element instanceof Asset && $uid === '__asset__:file') {
            return ['type' => 'file'];
        }
        $meta = $this->nativeFields()[$uid] ?? null;
        return $meta === null ? null : array_intersect_key($meta, ['type' => true, 'format' => true]);
    }

    /** @return string[] */
    private function nativeHandles(ElementInterface $element): array
    {
        return $element instanceof Asset ? ['title', 'alt'] : array_column($this->nativeFields(), 'handle');
    }

    /** @return string[]|null The saved titles a relation output must keep, when it's configured to. */
    private function retainedTitles(FieldAdapterInterface $adapter, mixed $value, array $row): ?array
    {
        return $adapter instanceof AbstractRelatedElementsFieldAdapter && $this->relatedForceUseCurrentValues($row)
            ? $adapter->getCurrentTitles($value)
            : null;
    }

    private function resolveEntry(?int $entryId, ?int $siteId): ?Entry
    {
        if (!is_numeric($entryId) || (int)$entryId <= 0) {
            return null;
        }

        $resolved = Craft::$app->getElements()->getElementById(
            (int)$entryId,
            Entry::class,
            is_numeric($siteId) && (int)$siteId > 0 ? (int)$siteId : null,
        );

        return $resolved instanceof Entry ? $resolved : null;
    }

    private function resolveCustomFieldRawValue(?ElementInterface $entry, mixed $handle): mixed
    {
        if (!$entry instanceof ElementInterface) {
            return null;
        }

        $fieldHandle = trim((string)$handle);
        if ($fieldHandle === '') {
            return null;
        }

        return $entry->getFieldValue($fieldHandle);
    }

    private function resolveCustomFieldContextValue(
        mixed $rawValue,
        mixed $layoutField,
        mixed $adapter,
    ): string {
        if ($rawValue === null) {
            return '';
        }

        try {
            $adapterContextValue = trim((string)$adapter->getContextValue($layoutField, $rawValue));
            if ($adapterContextValue !== '') {
                return $adapterContextValue;
            }
        } catch (\Throwable) {
            // Fall through to generic fallback conversion.
        }

        return $this->stringifyContextFallback($rawValue);
    }

    private function stringifyContextFallback(mixed $value, int $depth = 0): string
    {
        if ($depth > 3 || $value === null) {
            return '';
        }

        if (is_string($value)) {
            return trim($value);
        }

        if (is_scalar($value)) {
            return trim((string)$value);
        }

        if (is_array($value)) {
            $parts = [];
            foreach ($value as $item) {
                $text = $this->stringifyContextFallback($item, $depth + 1);
                if ($text !== '') {
                    $parts[] = $text;
                }
            }

            return trim(implode("\n\n", $parts));
        }

        if ($value instanceof \JsonSerializable) {
            try {
                return $this->stringifyContextFallback($value->jsonSerialize(), $depth + 1);
            } catch (\Throwable) {
                // Continue with object-based fallbacks below.
            }
        }

        if (is_object($value)) {
            foreach (['getText', 'getValue', 'getRawContent', '__toString'] as $method) {
                if (!method_exists($value, $method)) {
                    continue;
                }

                try {
                    $text = $this->stringifyContextFallback($value->{$method}(), $depth + 1);
                } catch (\Throwable) {
                    continue;
                }

                if ($text !== '') {
                    return $text;
                }
            }

            foreach (['content', 'value', 'text', 'html'] as $property) {
                if (!isset($value->{$property})) {
                    continue;
                }

                $text = $this->stringifyContextFallback($value->{$property}, $depth + 1);
                if ($text !== '') {
                    return $text;
                }
            }

            if ($value instanceof \Stringable) {
                return trim((string)$value);
            }
        }

        return '';
    }

    /**
     * @return array<string, array{name:string, handle:string, type:string, adapter:string, format?:string}>
     */
    private function nativeFields(): array
    {
        return [
            '__native__:title' => ['name' => 'Title', 'handle' => 'title', 'type' => 'string', 'adapter' => 'plainText'],
            '__native__:slug' => ['name' => 'Slug', 'handle' => 'slug', 'type' => 'string', 'adapter' => 'plainText'],
            '__native__:postDate' => ['name' => 'Post Date', 'handle' => 'postDate', 'type' => 'string', 'format' => 'date-time', 'adapter' => 'date'],
            '__native__:expiryDate' => ['name' => 'Expiration Date', 'handle' => 'expiryDate', 'type' => 'string', 'format' => 'date-time', 'adapter' => 'date'],
            '__native__:enabled' => ['name' => 'Enabled', 'handle' => 'enabled', 'type' => 'boolean', 'adapter' => 'lightswitch'],
        ];
    }

    private function relatedForceUseCurrentValues(array $row): bool
    {
        $related = is_array($row['related'] ?? null) ? $row['related'] : [];
        $value = $related['forceUseCurrentValues'] ?? false;

        if (is_bool($value)) {
            return $value;
        }

        if (is_numeric($value)) {
            return (int)$value === 1;
        }

        if (is_string($value)) {
            return in_array(strtolower($value), ['1', 'true', 'yes', 'on'], true);
        }

        return false;
    }
}
