<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\fields\adapters;

use craft\base\ElementInterface;
use craft\base\FieldInterface;
use craft\fields\Addresses;
use craft\helpers\Json;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\reviewkit\comparison\ComparisonBuilder;

/**
 * What a field type does with a suggestion beyond FieldAdapterInterface. The defaults suit a field whose value is
 * validated, assigned and compared as a whole; an adapter overrides only what its field type does differently.
 *
 * These methods aren't part of FieldAdapterInterface, so adapters written against the interface alone keep working.
 */
abstract class AbstractFieldAdapter implements FieldAdapterInterface
{
    /**
     * Normalizes a suggestion for one configured output.
     *
     * @param array<string, mixed> $row The output's workflow row.
     * @param mixed $currentValue The saved value the output must retain, if it's configured to.
     */
    public function normalizeForOutput(FieldInterface $field, mixed $value, array $row, mixed $currentValue = null): mixed
    {
        return $this->normalizeSuggestion($field, $value);
    }

    /** @return string[] Why the suggestion can't be saved. */
    public function validationErrors(FieldInterface $field, mixed $rawValue, mixed $normalizedValue): array
    {
        return $this->validateSuggestion($field, $rawValue) && $this->validateSuggestion($field, $normalizedValue)
            ? []
            : ['Suggestion value is not valid for this field type.'];
    }

    /** Whether a normalized value is empty in a way only this field type can tell. */
    public function isEmptySuggestion(mixed $normalizedValue): bool
    {
        return $this->builtInForKey()?->isEmptySuggestion($normalizedValue) ?? false;
    }

    /**
     * Splits off titles a model returned that this field doesn't offer.
     *
     * @return array{titles: string[], dropped: string[]}|null Null when nothing needs to be dropped.
     */
    public function pruneUnavailableTitles(FieldInterface $field, mixed $value): ?array
    {
        return null;
    }

    /**
     * Describes the editor and extra data the review dialog needs. The dialog owns the rendering.
     *
     * @param array<string, mixed> $contract
     * @return array<string, mixed>
     */
    public function describeReview(FieldInterface $field, mixed $value, array $contract): array
    {
        return ContractReviewEditor::describe($contract, $value, $this->optionEditorType(...))
            ?? $this->describeFieldReview($field, $value, $contract);
    }

    /**
     * Compares a suggestion with the saved value for the review dialog, without saving anything.
     *
     * @return array<string, mixed>
     */
    public function compareSuggestion(
        FieldInterface $field,
        ElementInterface $element,
        mixed $value,
        bool $invalid,
        ComparisonBuilder $builder,
    ): array {
        // However addresses are adapted, comparing them must not create nested drafts.
        if ($field instanceof Addresses) {
            return AddressesFieldAdapter::compareRows($field, $element, $this->normalizeSuggestion($field, $value), $builder);
        }

        // Invalid suggestions can’t be applied, so show the raw value against the saved one.
        if ($invalid) {
            return $builder->auto($field->serializeValue($element->getFieldValue($field->handle), $element), $value);
        }

        [$candidate] = $this->assignToCopy($field, $element, $value);
        return $builder->field($field, $element, $candidate);
    }

    /** Whether applying the suggestion would leave the saved value as it is. Nothing is saved. */
    public function matchesSavedValue(FieldInterface $field, ElementInterface $element, mixed $value): bool
    {
        $before = $field->serializeValue($element->getFieldValue($field->handle), $element);
        [$candidate, $assignment] = $this->assignToCopy($field, $element, $value);
        return $this->assignmentMatches($field, $candidate, $before, $assignment);
    }

    /** The review editor when the contract doesn't determine one. */
    protected function describeFieldReview(FieldInterface $field, mixed $value, array $contract): array
    {
        return $this->builtInForKey()?->describeFieldReview($field, $value, $contract) ?? ContractReviewEditor::textarea();
    }

    protected function optionEditorType(string $selectionMode): string
    {
        return $this->builtInForKey()?->optionEditorType($selectionMode)
            ?? ($selectionMode === 'multiple' ? 'multiselect' : 'dropdown');
    }

    /**
     * @param ElementInterface $candidate A copy of the element with the suggestion assigned.
     * @param mixed $before The saved value, serialized.
     * @param mixed $assignment What applySuggestionToEntry() returned.
     */
    protected function assignmentMatches(FieldInterface $field, ElementInterface $candidate, mixed $before, mixed $assignment): bool
    {
        if ($field instanceof Addresses) {
            return AddressesFieldAdapter::rowsMatch($before, $assignment);
        }

        $after = $field->serializeValue($candidate->getFieldValue($field->handle), $candidate);
        return self::comparableValue($before) === self::comparableValue($after);
    }

    /**
     * Whether this adapter is registered under the given built-in key. Review editors go with the key, so a custom
     * adapter that extends a built-in one under its own key doesn't inherit them. It can override the method instead.
     */
    protected function usesBuiltInKey(string $key): bool
    {
        return $this->getKey() === $key;
    }

    /** The built-in adapter this one replaces, if it's registered under a built-in key. */
    private function builtInForKey(): ?self
    {
        $builtIn = AutofillPlugin::getInstance()?->getFieldAdapterService()->getBuiltInAdapter($this->getKey());
        return $builtIn === $this ? null : $builtIn;
    }

    /**
     * Assigns the suggestion the way apply does, to an isolated copy of the element.
     *
     * @return array{ElementInterface, mixed}
     */
    private function assignToCopy(FieldInterface $field, ElementInterface $element, mixed $value): array
    {
        $candidate = clone $element;
        $candidate->setFieldValue($field->handle, $element->getFieldValue($field->handle));
        return [$candidate, $this->applySuggestionToEntry($field, $candidate, $value)];
    }

    private static function comparableValue(mixed $value): string
    {
        return Json::encode(self::sortObjectKeys(Json::decode(Json::encode($value), false)));
    }

    private static function sortObjectKeys(mixed $value): mixed
    {
        if ($value instanceof \stdClass) {
            $properties = get_object_vars($value);
            ksort($properties, SORT_STRING);
            return (object)array_map(self::sortObjectKeys(...), $properties);
        }
        return is_array($value) ? array_map(self::sortObjectKeys(...), $value) : $value;
    }
}
