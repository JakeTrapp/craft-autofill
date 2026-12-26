<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\fields\adapters;

use craft\base\ElementInterface;
use craft\base\FieldInterface;
use craft\elements\Entry;

/**
 * Gives an adapter written against FieldAdapterInterface alone the default field behavior. One registered under a
 * built-in key replaces that adapter's values but keeps its review editor.
 */
final class InterfaceOnlyFieldAdapter extends AbstractFieldAdapter
{
    public function __construct(private readonly FieldAdapterInterface $adapter)
    {
    }

    public function getKey(): string
    {
        return $this->adapter->getKey();
    }

    public function isAvailableInLiteVersion(): bool
    {
        return $this->adapter->isAvailableInLiteVersion();
    }

    public function supports(FieldInterface $field): bool
    {
        return $this->adapter->supports($field);
    }

    public function getPromptConfigSchema(FieldInterface $field): array
    {
        return $this->adapter->getPromptConfigSchema($field);
    }

    public function normalizePromptConfig(array $config, FieldInterface $field): array
    {
        return $this->adapter->normalizePromptConfig($config, $field);
    }

    public function validatePromptConfig(array $config, FieldInterface $field): array
    {
        return $this->adapter->validatePromptConfig($config, $field);
    }

    public function buildPromptContract(FieldInterface $field, array $promptConfig = []): array
    {
        return $this->adapter->buildPromptContract($field, $promptConfig);
    }

    public function getContextValue(FieldInterface $field, mixed $value, array $options = []): string
    {
        return $this->adapter->getContextValue($field, $value, $options);
    }

    public function validateSuggestion(FieldInterface $field, mixed $value): bool
    {
        return $this->adapter->validateSuggestion($field, $value);
    }

    public function normalizeSuggestion(FieldInterface $field, mixed $value): mixed
    {
        return $this->adapter->normalizeSuggestion($field, $value);
    }

    public function applySuggestionToEntry(FieldInterface $field, ElementInterface $entry, mixed $value): mixed
    {
        /** @var Entry $entry The interface asks for an entry; adapters that also support assets accept any element. */
        return $this->adapter->applySuggestionToEntry($field, $entry, $value);
    }
}
