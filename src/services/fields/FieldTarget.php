<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\fields;

use craft\base\FieldInterface;

/** What a workflow row points at: one placement of a custom field, one native property, or the asset's own file. */
final class FieldTarget
{
    private function __construct(
        public readonly ?FieldInterface $field = null,
        /** Native property name, such as `title`. */
        public readonly ?string $attribute = null,
    ) {
    }

    public static function field(FieldInterface $field): self
    {
        return new self(field: $field);
    }

    public static function native(string $attribute): self
    {
        return new self(attribute: $attribute);
    }

    public static function assetFile(): self
    {
        return new self();
    }

    public function isAssetFile(): bool
    {
        return $this->field === null && $this->attribute === null;
    }
}
