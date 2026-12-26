<?php

declare(strict_types=1);

namespace jtdev\craftautofill\helpers;

/** Reads the loose booleans found in stored workflow rows and model output. */
final class BooleanValue
{
    public static function parse(mixed $value, bool $defaultValue): bool
    {
        if ($value === null || $value === '') {
            return $defaultValue;
        }

        if (is_bool($value)) {
            return $value;
        }

        if (is_numeric($value)) {
            return (float)$value !== 0.0;
        }

        return match (strtolower(trim((string)$value))) {
            '0', 'false', 'off', 'no' => false,
            '1', 'true', 'on', 'yes' => true,
            default => $defaultValue,
        };
    }
}
