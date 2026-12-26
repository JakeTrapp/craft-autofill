<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\fields\adapters;

/** Review editors that follow from a prompt contract alone, for custom fields and native properties alike. */
final class ContractReviewEditor
{
    /**
     * @param callable(string): string|null $optionEditorType Picks the editor for an option list from its selection mode.
     * @return array<string, mixed>|null Null when the contract doesn't determine an editor.
     */
    public static function describe(array $contract, mixed $value, ?callable $optionEditorType = null): ?array
    {
        $format = (string)($contract['format'] ?? '');
        if ($format === 'date') {
            return ['type' => 'date', 'source' => 'contract:format=date'];
        }

        if ($format === 'date-time') {
            return ['type' => 'datetime', 'source' => 'contract:format=date-time'];
        }

        if ($format === 'time') {
            return [
                'type' => 'time',
                'source' => 'contract:format=time',
                'minuteIncrement' => max(1, (int)($contract['minuteIncrement'] ?? 1)),
                'min' => trim((string)($contract['min'] ?? '')),
                'max' => trim((string)($contract['max'] ?? '')),
            ];
        }

        if ((string)($contract['type'] ?? '') === 'boolean') {
            return ['type' => 'lightswitch', 'source' => 'contract:type=boolean'];
        }

        $options = $contract['options'] ?? null;
        if (!is_array($options) || $options === []) {
            return null;
        }

        $selectionMode = (string)($contract['selectionMode'] ?? 'single');
        return [
            'type' => $optionEditorType !== null
                ? $optionEditorType($selectionMode)
                : ($selectionMode === 'multiple' ? 'multiselect' : 'dropdown'),
            'source' => 'contract:options',
            'displayValue' => self::displayValue($value, $options),
            'options' => self::options($options),
            'selectionMode' => $selectionMode,
        ];
    }

    /** @return array<string, mixed> */
    public static function textarea(string $displayMode = 'default'): array
    {
        return ['type' => 'textarea', 'source' => 'fallback:textarea', 'displayMode' => $displayMode];
    }

    /**
     * @param array<int, mixed> $options
     * @return array<int, array{value:string,label:string}>
     */
    private static function options(array $options): array
    {
        $normalized = [];

        foreach ($options as $option) {
            if (!is_array($option)) {
                continue;
            }

            $value = trim((string)($option['value'] ?? ''));
            if ($value === '') {
                continue;
            }

            $label = trim((string)($option['label'] ?? $value));
            $normalized[] = [
                'value' => $value,
                'label' => $label !== '' ? $label : $value,
            ];
        }

        return $normalized;
    }

    /** The option's label, or the value itself when no option gives it a different one. */
    private static function displayValue(mixed $value, array $options): mixed
    {
        if (is_array($value)) {
            return array_values(array_map(static fn(mixed $item): mixed => self::displayValue($item, $options), $value));
        }

        $normalized = trim((string)$value);
        if ($normalized === '') {
            return $value;
        }

        foreach ($options as $option) {
            if (!is_array($option) || trim((string)($option['value'] ?? '')) !== $normalized) {
                continue;
            }

            $label = trim((string)($option['label'] ?? ''));
            return $label !== '' && $label !== $normalized ? $label : $value;
        }

        return $value;
    }
}
