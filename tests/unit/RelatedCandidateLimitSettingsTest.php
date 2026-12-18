<?php

declare(strict_types=1);

namespace jtdev\craftautofill\tests\unit;

use jtdev\craftautofill\helpers\ModelContextWindow;
use jtdev\craftautofill\models\Settings;
use PHPUnit\Framework\TestCase;
use RuntimeException;

final class RelatedCandidateLimitSettingsTest extends TestCase
{
    public function testDefaultIsOneThousandAndZeroOrWholeNumbersAreAccepted(): void
    {
        self::assertSame(1000, (new Settings())->getRelatedCandidateLimit());
        foreach ([0 => 0, 1 => 1, 5000 => 5000, '250' => 250, ' 40 ' => 40] as $value => $expected) {
            $settings = new Settings(['relatedCandidateLimit' => is_int($value) ? $value : (string)$value]);
            self::assertSame($expected, $settings->getRelatedCandidateLimit());
            self::assertTrue($settings->validate(['relatedCandidateLimit']));
        }
    }

    public function testInvalidValuesAreRejectedWithAnActionableMessage(): void
    {
        foreach ([-1, 2.5, '10.5', 'lots', '', null, true, []] as $value) {
            $settings = new Settings(['relatedCandidateLimit' => $value]);
            self::assertFalse($settings->validate(['relatedCandidateLimit']), var_export($value, true));
            self::assertStringContainsString('must be a whole number of 0 or more (0 means no limit)', $settings->getFirstError('relatedCandidateLimit'));
            try {
                $settings->getRelatedCandidateLimit();
                self::fail('Expected an invalid limit to throw.');
            } catch (RuntimeException $error) {
                self::assertStringContainsString('relatedCandidateLimit in config/autofill.php', $error->getMessage());
            }
        }
    }

    public function testKnownContextWindowsUseTheLongestPrefixAndUnknownModelsHaveNone(): void
    {
        self::assertSame(128000, ModelContextWindow::tokens('openai', 'gpt-4o-mini'));
        self::assertSame(1047576, ModelContextWindow::tokens('openai', 'GPT-4.1-mini'));
        self::assertSame(200000, ModelContextWindow::tokens('anthropic', 'claude-sonnet-4-5'));
        self::assertSame(2097152, ModelContextWindow::tokens('gemini', 'gemini-1.5-pro-002'));
        self::assertNull(ModelContextWindow::tokens('openai', 'my-fine-tune'));
        self::assertNull(ModelContextWindow::tokens('unknown', 'claude-sonnet-4-5'));
    }
}
