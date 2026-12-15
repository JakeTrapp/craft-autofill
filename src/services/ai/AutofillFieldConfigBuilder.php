<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\ai;

use Craft;
use craft\base\Component;
use craft\base\ElementInterface;
use craft\elements\Asset;
use craft\elements\Entry;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\fields\AutofillField;
use jtdev\craftautofill\services\assets\AssetInputService;
use jtdev\craftautofill\services\fields\FieldValuePresence;
use jtdev\craftautofill\services\fields\adapters\AbstractRelatedElementsFieldAdapter;
use RuntimeException;

class AutofillFieldConfigBuilder extends Component
{
    /**
     * @return array<string, mixed>
     */
    public ?AutofillField $definitionOverride = null;
    public ?ElementInterface $elementOverride = null;

    public function buildForElement(AutofillField $definition, ElementInterface $element): array
    {
        $builder = clone $this;
        $builder->definitionOverride = $definition;
        $builder->elementOverride = $element;
        return $builder->buildFromFieldId(0, (int)$element->id, $element->siteId);
    }

    public function buildFromFieldId(int $fieldId, ?int $entryId = null, ?int $siteId = null): array
    {
        $field = $this->definitionOverride ?? Craft::$app->getFields()->getFieldById($fieldId);
        if (!$field instanceof AutofillField) {
            throw new RuntimeException(sprintf('Autofill field %d could not be found.', $fieldId));
        }

        if ($this->definitionOverride === null && $field->workflowHandle !== '') {
            $workflow = AutofillPlugin::getInstance()->getWorkflowService()->resolveForField($field);
            if ($workflow === null) {
                throw new RuntimeException('Autofill workflow is unavailable.');
            }
            $field = AutofillPlugin::getInstance()->getWorkflowService()->asField($workflow);
        }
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
            $fieldContractsByUid[$uid] = array_filter([
                'type' => $meta['type'],
                'format' => $meta['format'] ?? null,
            ], static fn($value) => $value !== null);
            $fieldAdapterKeyByUid[$uid] = $meta['adapter'];
            $contextValueByUid[$uid] = '';
        }

        $entry = $this->elementOverride ?? $this->resolveEntry($entryId, $siteId);
        $adapterService = AutofillPlugin::getInstance()->getFieldAdapterService();
        $rowPromptConfigByUid = [];
        foreach ($field->rows as $row) {
            if (!is_array($row)) {
                continue;
            }

            $targetUid = trim((string)($row['targetFieldUid'] ?? ''));
            if ($targetUid === '') {
                continue;
            }

            $rowPromptConfigByUid[$targetUid] = $row;
        }

        $contextUids = array_fill_keys(array_column(array_filter($field->contextRows, static fn(array $row): bool => $row['enabled'] ?? true), 'fieldUid'), true);
        if ($entry instanceof Entry) {
            foreach (array_keys($rowPromptConfigByUid) as $targetUid) {
                $rowPromptConfigByUid[$targetUid]['entryId'] = (int)$entry->id;
            }
        }

        if ($field->entryTypeUid !== '' || $field->volumeUid !== '') {
            $scope = $field->volumeUid !== ''
                ? Craft::$app->getVolumes()->getVolumeByUid($field->volumeUid)
                : Craft::$app->getEntries()->getEntryTypeByUid($field->entryTypeUid);

            foreach ($scope?->getFieldLayout()->getCustomFields() ?? [] as $layoutField) {
                $uid = trim((string)($layoutField->layoutElement->uid ?? ''));
                if ($uid === '') {
                    $uid = trim((string)($layoutField->uid ?? ''));
                }
                if ($uid === '') {
                    continue;
                }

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
                if (
                    $adapter instanceof AbstractRelatedElementsFieldAdapter &&
                    $this->relatedForceUseCurrentValues($rowPromptConfigByUid[$uid] ?? [])
                ) {
                    $currentValueByUid[$uid] = $adapter->getCurrentTitles($rawValue);
                }
            }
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
            $fieldContractsByUid['__native__:alt'] = ['type' => 'string'];
            $fieldAdapterKeyByUid['__native__:alt'] = 'plainText';
            $contextValueByUid['__native__:alt'] = (string)$entry->alt;
            $contextValueByUid['__native__:title'] = (string)$entry->title;
            $fieldNameByUid['__asset__:file'] = 'This asset’s file';
            $fieldHandleByUid['__asset__:file'] = '__file';
            $fieldContractsByUid['__asset__:file'] = ['type' => 'file'];
        }

        if ($entry instanceof Entry || $entry instanceof Asset) {
            $nativeHandles = $entry instanceof Asset ? ['title', 'alt'] : array_column($this->nativeFields(), 'handle');
            foreach ($nativeHandles as $handle) {
                $hasCurrentValueByUid['__native__:' . $handle] = !FieldValuePresence::isEmpty($entry->{$handle}, $entry);
            }
        }
        $assetMetadataByUid = $entry === null ? [] : (new AssetInputService())->collect($field, $entry, false)['metadata'];

        return [
            'globalPrompt' => $field->globalPrompt,
            'rows' => $field->rows,
            'contextRows' => $field->contextRows,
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
