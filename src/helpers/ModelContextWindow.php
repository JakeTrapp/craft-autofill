<?php

declare(strict_types=1);

namespace jtdev\craftautofill\helpers;

/**
 * Published input context windows, in tokens, for model families Autofill knows. The workflow
 * editor uses them only to warn when relation candidate lists could fill a large share of the
 * window. Unknown or custom model IDs return null, and the editor then shows no warning: the
 * candidate limit still applies, and a request that is too large fails with the provider's error.
 */
final class ModelContextWindow
{
    /** Longest prefix wins. */
    private const WINDOWS = [
        'openai' => [
            'gpt-5' => 400000,
            'gpt-4.1' => 1047576,
            'gpt-4o' => 128000,
            'gpt-4-turbo' => 128000,
            'o1' => 200000,
            'o3' => 200000,
            'o4-mini' => 200000,
        ],
        'anthropic' => [
            'claude-' => 200000,
        ],
        'deepseek' => [
            'deepseek-chat' => 128000,
            'deepseek-reasoner' => 128000,
        ],
        'gemini' => [
            'gemini-1.5-pro' => 2097152,
            'gemini-1.5-flash' => 1048576,
            'gemini-2' => 1048576,
            'gemini-3' => 1048576,
        ],
    ];

    public static function tokens(string $provider, string $modelId): ?int
    {
        $modelId = strtolower(trim($modelId));
        $best = null;
        $bestLength = 0;
        foreach (self::WINDOWS[strtolower(trim($provider))] ?? [] as $prefix => $tokens) {
            if (str_starts_with($modelId, $prefix) && strlen($prefix) > $bestLength) {
                $best = $tokens;
                $bestLength = strlen($prefix);
            }
        }
        return $best;
    }
}
