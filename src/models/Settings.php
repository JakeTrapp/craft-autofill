<?php

namespace jtdev\craftautofill\models;

use craft\base\Model;
use craft\helpers\StringHelper;
use jtdev\craftautofill\models\ai\AiModelConfig;

/**
 * Autofill settings
 */
class Settings extends Model
{
    /** Ahead of Blitz's refresh cache jobs (10) and Craft's default job priority (1024). */
    public const DEFAULT_QUEUE_PRIORITY = 5;
    /** Craft's database queue stores priority 0 as its default (1024), so 1 is the most urgent value. */
    public const MIN_QUEUE_PRIORITY = 1;
    /** Craft's default job priority. A higher number would put editor runs behind ordinary queue work. */
    public const MAX_QUEUE_PRIORITY = 1024;
    /** Most candidate titles a Tags, Categories or Entries output sends in Most popular or All mode. */
    public const DEFAULT_RELATED_CANDIDATE_LIMIT = 1000;

    public bool $testMode = false;

    /**
     * Whether runs started by AI agents (through Craft’s MCP server) may apply outputs that are set to apply
     * automatically. When off, those outputs wait for review like every other output on an agent’s run.
     */
    public bool $allowAgentAutomaticOutputs = false;

    /**
     * Seconds to wait for one AI provider response. Set in config/autofill.php; there's no control panel setting.
     * Reasoning models may need 60–120 seconds.
     */
    public int $requestTimeout = AiModelConfig::DEFAULT_TIMEOUT;

    /**
     * Output token limit sent to every provider. Null uses each provider's default (Anthropic: 8192).
     * Set in config/autofill.php; there's no control panel setting.
     */
    public ?int $maxOutputTokens = null;

    /**
     * Queue priority for runs an editor starts or regenerates from an entry or asset. Lower numbers run sooner;
     * Craft's default is 1024 and Blitz refreshes its cache at 10. Null uses Craft's default.
     * Set in config/autofill.php; there's no control panel setting.
     */
    public ?int $queuePriority = self::DEFAULT_QUEUE_PRIORITY;

    /**
     * Whether a single run started or regenerated from an entry or asset editor is processed in the editor's own
     * web request right away, with its queued job kept as the fallback. Set in config/autofill.php; there's no
     * control panel setting. Bulk and automation runs always use the queue.
     */
    public bool $runEditorRunsImmediately = true;

    /**
     * Most candidate titles a Tags, Categories or Entries output sends to the model, for both Most popular and
     * All. 0 removes this ceiling (a Most popular count still applies). Set in config/autofill.php; there's no
     * control panel setting. Kept untyped so an invalid config value is reported clearly instead of failing
     * as a PHP type error; read it through getRelatedCandidateLimit().
     */
    public mixed $relatedCandidateLimit = self::DEFAULT_RELATED_CANDIDATE_LIMIT;

    /**
     * @var array<int, array<string, mixed>>
     */
    public array $modelConfigs = [];

    public function init(): void
    {
        parent::init();
        $this->modelConfigs = $this->normalizeModelConfigs($this->modelConfigs);
    }

    public function rules(): array
    {
        return [
            [['testMode', 'allowAgentAutomaticOutputs', 'runEditorRunsImmediately'], 'boolean'],
            ['requestTimeout', 'integer', 'min' => AiModelConfig::MIN_TIMEOUT, 'max' => AiModelConfig::MAX_TIMEOUT],
            ['queuePriority', 'integer', 'min' => self::MIN_QUEUE_PRIORITY, 'max' => self::MAX_QUEUE_PRIORITY],
            ['maxOutputTokens', 'integer', 'min' => AiModelConfig::MIN_OUTPUT_TOKENS, 'max' => AiModelConfig::MAX_OUTPUT_TOKENS],
            ['modelConfigs', 'validateModelConfigs'],
            ['relatedCandidateLimit', 'validateRelatedCandidateLimit', 'skipOnEmpty' => false],
        ];
    }

    /**
     * The candidate ceiling for relation outputs: a whole number, 0 meaning no ceiling.
     *
     * @throws \RuntimeException with an actionable message when config/autofill.php sets an invalid value. A
     *     RuntimeException, so Autofill shows the message to the person running or saving a workflow.
     */
    public function getRelatedCandidateLimit(): int
    {
        $error = self::relatedCandidateLimitError($this->relatedCandidateLimit);
        if ($error !== null) {
            throw new \RuntimeException($error);
        }
        return (int)$this->relatedCandidateLimit;
    }

    public function validateRelatedCandidateLimit(): void
    {
        $error = self::relatedCandidateLimitError($this->relatedCandidateLimit);
        if ($error !== null) {
            $this->addError('relatedCandidateLimit', $error);
        }
    }

    /** Accepts whole numbers of 0 or more, as integers or digit strings (environment-style config values). */
    public static function relatedCandidateLimitError(mixed $value): ?string
    {
        $valid = (is_int($value) && $value >= 0) || (is_string($value) && preg_match('/^\d{1,9}$/', trim($value)) === 1);
        if ($valid) {
            return null;
        }
        $shown = is_scalar($value) || $value === null ? var_export($value, true) : get_debug_type($value);
        return sprintf('relatedCandidateLimit in config/autofill.php must be a whole number of 0 or more (0 means no limit). It is set to %s.', $shown);
    }

    public function getDefaultModelConfigUid(): ?string
    {
        foreach ($this->modelConfigs as $config) {
            if (!($config['enabled'] ?? false)) {
                continue;
            }

            $uid = (string)($config['uid'] ?? '');
            if ($uid !== '') {
                return $uid;
            }
        }

        return null;
    }

    /** The provider response wait, clamped to the supported range. Used to size queue time limits. */
    public function getMaxRequestTimeout(): int
    {
        return max(AiModelConfig::MIN_TIMEOUT, min($this->requestTimeout, AiModelConfig::MAX_TIMEOUT));
    }

    /** The editor run queue priority, clamped to the supported range. Null leaves Craft's default. */
    public function getEditorQueuePriority(): ?int
    {
        if ($this->queuePriority === null) {
            return null;
        }
        return max(self::MIN_QUEUE_PRIORITY, min($this->queuePriority, self::MAX_QUEUE_PRIORITY));
    }

    /** @return string[] Labels of rows that still store a literal API key. */
    public function getLiteralApiKeyRows(): array
    {
        $rows = [];
        foreach ($this->modelConfigs as $index => $config) {
            $value = trim((string)($config['apiKeyEnv'] ?? ''));
            if ($value !== '' && !AiModelConfig::isEnvReference($value)) {
                $rows[] = ($config['label'] ?? '') !== '' ? (string)$config['label'] : sprintf('Row %d', $index + 1);
            }
        }
        return $rows;
    }

    public function validateModelConfigs(): void
    {
        $this->modelConfigs = $this->normalizeModelConfigs($this->modelConfigs);

        foreach ($this->modelConfigs as $index => $config) {
            $provider = (string)($config['provider'] ?? 'openai');
            $rowLabel = sprintf('Model config row %d', $index + 1);

            if (!in_array($provider, ['openai', 'anthropic', 'deepseek', 'gemini'], true)) {
                $this->addError('modelConfigs', sprintf('%s has unsupported provider "%s".', $rowLabel, $provider));
                continue;
            }

            $apiKeyEnv = trim((string)($config['apiKeyEnv'] ?? ''));
            if ($apiKeyEnv !== '' && !AiModelConfig::isEnvReference($apiKeyEnv)) {
                $this->addError('modelConfigs', sprintf('%s must reference an environment variable for its API key, like $OPENAI_API_KEY. Add the key to your .env file instead of entering it here.', $rowLabel));
            }

            $modelConfig = new AiModelConfig($config);
            if (!$modelConfig->validate()) {
                foreach ($modelConfig->getFirstErrors() as $attribute => $message) {
                    $this->addError('modelConfigs', sprintf('%s (%s): %s', $rowLabel, $attribute, $message));
                }
                continue;
            }

            $allowedEfforts = match ($provider) {
                'openai' => ['', 'low', 'medium', 'high'],
                'deepseek' => ['', 'none', 'low', 'high', 'max'],
                default => [''],
            };
            $effort = strtolower(trim((string)($config['reasoningEffort'] ?? '')));
            if (!in_array($effort, $allowedEfforts, true)) {
                $this->addError('modelConfigs', sprintf('%s has unsupported reasoning effort "%s" for %s.', $rowLabel, $effort, $provider));
            }
        }
    }

    /**
     * @param mixed $rows
     * @return array<int, array<string, mixed>>
     */
    private function normalizeModelConfigs(mixed $rows): array
    {
        if (!is_array($rows)) {
            return [];
        }

        $normalized = [];

        foreach ($rows as $row) {
            if (!is_array($row)) {
                continue;
            }

            $uid = trim((string)($row['uid'] ?? ''));
            $label = trim((string)($row['label'] ?? ''));
            $provider = strtolower(trim((string)($row['provider'] ?? 'openai')));
            $apiKeyEnv = trim((string)($row['apiKeyEnv'] ?? ''));
            $modelId = trim((string)($row['modelId'] ?? ''));
            $reasoningEffort = trim((string)($row['reasoningEffort'] ?? ''));
            $enabled = $this->toBool($row['enabled'] ?? true);

            $hasMeaningfulInput = $uid !== '' || $label !== '' || $apiKeyEnv !== '' || $modelId !== '' || $reasoningEffort !== '';
            if (!$hasMeaningfulInput) {
                continue;
            }

            $normalized[] = [
                'uid' => $uid !== '' ? $uid : StringHelper::UUID(),
                'label' => $label,
                'provider' => $provider !== '' ? $provider : 'openai',
                'apiKeyEnv' => $apiKeyEnv,
                'modelId' => $modelId,
                'reasoningEffort' => $reasoningEffort !== '' ? $reasoningEffort : null,
                'enabled' => $enabled,
            ];
        }

        return $normalized;
    }

    private function toBool(mixed $value): bool
    {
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
