<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\workflows;

use Craft;
use craft\base\Component;
use craft\elements\User;
use craft\helpers\FileHelper;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\records\AutomationRecord;
use jtdev\craftautofill\records\WorkflowRecord;
use RuntimeException;
use Symfony\Component\Yaml\Exception\ParseException;
use Symfony\Component\Yaml\Yaml;
use Throwable;

/**
 * Workflows defined by YAML files in config/autofill/workflows/<handle>.yaml.
 *
 * A valid file is authoritative: `php craft up` applies it to the workflow with the same handle and
 * locks that workflow against edits. The lock is the `cfg:` marker in the record's sourceFieldUid
 * column (legacy field migration is its only other user), followed by the hash of the applied
 * definition, so repeat deploys are no-ops and no migration is needed. Deleting the file releases
 * the last applied record back to normal editing.
 */
class WorkflowConfigService extends Component
{
    public const VERSION = 1;
    public const MARKER = 'cfg:';
    private const HANDLE_PATTERN = '/^[a-zA-Z][a-zA-Z0-9_-]*$/';
    private const TOP_KEYS = ['version', 'handle', 'name', 'description', 'scope', 'entryType', 'volume', 'model', 'visibility',
        'actionButtonLabel', 'showUserPromptInput', 'showOnSidebar', 'globalPrompt', 'outputs', 'context'];

    /** Overrides the config directory. Tests use a temporary directory. */
    public ?string $directory = null;

    public function directory(): string
    {
        return rtrim($this->directory ?? Craft::getAlias('@config/autofill/workflows'), '/');
    }

    public function relativePath(string $handle): string
    {
        return 'config/autofill/workflows/' . $handle . '.yaml';
    }

    public static function isManagedMarker(?string $sourceFieldUid): bool
    {
        return is_string($sourceFieldUid) && str_starts_with($sourceFieldUid, self::MARKER);
    }

    /** Save to config is a development action: devMode, an administrator, and admin changes allowed. */
    public function canSaveToConfig(?User $user): bool
    {
        $general = Craft::$app->getConfig()->getGeneral();
        return $user !== null && (bool)$user->admin && $general->devMode && $general->allowAdminChanges;
    }

    /** Writes the workflow's YAML atomically and locks the workflow. Returns the file path. */
    public function saveToConfig(Workflow $workflow, ?User $actor): string
    {
        if (!$this->canSaveToConfig($actor)) {
            throw new RuntimeException('Save to config is only available to administrators on a development environment (devMode on, admin changes allowed).');
        }
        if ($workflow->id === null) throw new RuntimeException('Save the workflow before saving it to config.');
        if ($workflow->configManaged) throw new RuntimeException(sprintf('This workflow is already managed by %s.', $this->relativePath($workflow->handle)));
        if ($workflow->archived) throw new RuntimeException('Restore this workflow before saving it to config.');
        if (!preg_match(self::HANDLE_PATTERN, $workflow->handle)) throw new RuntimeException('The workflow handle can’t be used as a file name.');
        AutofillPlugin::getInstance()->getWorkflowService()->assertNotProcessing($workflow);

        $yaml = $this->toYaml($workflow);
        // Round-trip before writing, so the file on disk is exactly what a deploy will apply.
        $resolved = $this->resolve(Yaml::parse($yaml), $workflow->handle);

        $dir = $this->directory();
        FileHelper::createDirectory($dir);
        $path = $dir . '/' . $workflow->handle . '.yaml';
        $tmp = $dir . '/.' . $workflow->handle . '.yaml.' . bin2hex(random_bytes(4)) . '.tmp';
        if (file_put_contents($tmp, $yaml, LOCK_EX) === false || !rename($tmp, $path)) {
            @unlink($tmp);
            throw new RuntimeException(sprintf('Couldn’t write %s. Check that the config folder is writable.', $this->relativePath($workflow->handle)));
        }

        $record = WorkflowRecord::findOne($workflow->id);
        $record->sourceFieldUid = self::MARKER . $this->definitionHash($resolved);
        $record->save(false);
        $workflow->configManaged = true;
        return $path;
    }

    public function toYaml(Workflow $workflow): string
    {
        $fields = $this->fieldsByUid($workflow);
        $handleOf = function(string $uid, string $kind, int $index) use ($fields): string {
            if (!isset($fields[$uid])) throw new RuntimeException(sprintf('%s row %d uses a field that no longer exists. Fix the workflow before saving it to config.', $kind, $index + 1));
            return $fields[$uid];
        };
        $data = ['version' => self::VERSION, 'handle' => $workflow->handle, 'name' => $workflow->name];
        if ($workflow->description !== '') $data['description'] = $workflow->description;
        $data['scope'] = $workflow->scope;
        if ($workflow->scope === 'asset') {
            $volume = Craft::$app->getVolumes()->getVolumeByUid($workflow->volumeUid);
            if (!$volume) throw new RuntimeException('The workflow’s asset volume no longer exists.');
            $data['volume'] = (string)$volume->handle;
        } else {
            $type = Craft::$app->getEntries()->getEntryTypeByUid($workflow->entryTypeUid);
            if (!$type) throw new RuntimeException('The workflow’s entry type no longer exists.');
            $data['entryType'] = (string)$type->handle;
        }
        if ($workflow->modelConfigUid !== '') {
            $label = null;
            foreach (AutofillPlugin::getInstance()->getSettings()->modelConfigs as $config) {
                if (($config['uid'] ?? '') === $workflow->modelConfigUid) $label = trim((string)($config['label'] ?? ''));
            }
            if (!$label) throw new RuntimeException('The workflow’s model configuration has no name to map on other environments.');
            $data['model'] = $label;
        }
        $data += [
            'visibility' => $workflow->visibility,
            'actionButtonLabel' => $workflow->actionButtonLabel,
            'showUserPromptInput' => $workflow->showUserPromptInput,
            'showOnSidebar' => $workflow->showOnSidebar,
            'globalPrompt' => $workflow->globalPrompt,
        ];
        foreach (['outputs' => ['rows', 'targetFieldUid', 'Output'], 'context' => ['contextRows', 'fieldUid', 'Context']] as $key => [$attribute, $uidKey, $kind]) {
            $data[$key] = [];
            foreach (array_values($workflow->$attribute) as $index => $row) {
                $uid = (string)($row[$uidKey] ?? '');
                unset($row[$uidKey]);
                $data[$key][] = ['field' => $handleOf($uid, $kind, $index)] + $row;
            }
        }
        return "# Autofill workflow, managed by config. Change it on development, deploy, then run `php craft up`.\n"
            . "# Delete this file and run `php craft up` to return the workflow to normal editing.\n"
            . Yaml::dump($data, 8, 2, Yaml::DUMP_MULTI_LINE_LITERAL_BLOCK | Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE
                // "- field: x" list items need symfony/yaml 7.3; older versions put the dash on its own line.
                | (defined(Yaml::class . '::DUMP_COMPACT_NESTED_MAPPING') ? constant(Yaml::class . '::DUMP_COMPACT_NESTED_MAPPING') : 0));
    }

    /**
     * Applies every workflow file. Each file is validated before anything changes; an invalid file
     * leaves its workflow exactly as last applied.
     *
     * @return array{applied: list<string>, adopted: list<string>, unchanged: list<string>, replaced: list<string>, released: list<string>, errors: array<string, string>, warnings: list<string>}
     */
    public function sync(): array
    {
        $result = ['applied' => [], 'adopted' => [], 'unchanged' => [], 'replaced' => [], 'released' => [], 'errors' => [], 'warnings' => []];
        if (!Craft::$app->getDb()->tableExists(WorkflowRecord::tableName())) return $result;

        $dir = $this->directory();
        $present = [];
        $files = [];
        if (!is_dir($dir) && (file_exists($dir) || is_link($dir))) {
            // A file or broken link where the folder should be is invalid config, not a deletion.
            $result['errors'][$dir] = 'The workflow config path exists but isn’t a folder. Nothing was changed.';
            return $result;
        }
        if (is_dir($dir)) {
            $list = @scandir($dir);
            if ($list === false) {
                // Unreadable is not deleted: keep every lock and its last applied definition.
                $result['errors'][$dir] = 'The workflow config folder couldn’t be read. Nothing was changed.';
                return $result;
            }
            foreach ($list as $name) {
                if (!str_ends_with($name, '.yaml') && !str_ends_with($name, '.yml')) continue;
                $handle = preg_replace('/\.ya?ml$/', '', $name);
                $validHandle = (bool)preg_match(self::HANDLE_PATTERN, (string)$handle);
                // An unusable file still exists: keep its workflow locked at the last applied definition.
                if ($validHandle) $present[$handle] = true;
                if (!$validHandle || !is_file($dir . '/' . $name) || is_link($dir . '/' . $name)) {
                    $result['errors'][$name] = 'Skipped: workflow files must be regular files named <handle>.yaml, where the handle starts with a letter and uses only letters, numbers, - and _.';
                    continue;
                }
                $files[$handle] = $dir . '/' . $name;
            }
        }

        foreach ($files as $handle => $path) {
            try {
                $contents = file_get_contents($path);
                if ($contents === false) throw new RuntimeException('The file couldn’t be read.');
                try {
                    $data = Yaml::parse($contents);
                } catch (ParseException $exception) {
                    throw new RuntimeException('Invalid YAML: ' . $exception->getMessage());
                }
                $workflow = $this->resolve($data, $handle);
                $result[$this->apply($workflow, $result['warnings'])][] = $handle;
            } catch (Throwable $exception) {
                $result['errors'][$this->relativePath($handle)] = $exception->getMessage();
                Craft::error(sprintf('Autofill workflow config %s: %s', $this->relativePath($handle), $exception->getMessage()), __METHOD__);
            }
        }

        foreach (WorkflowRecord::find()->where(['like', 'sourceFieldUid', self::MARKER . '%', false])->all() as $record) {
            if (isset($present[$record->handle])) continue;
            $record->sourceFieldUid = null;
            $record->save(false);
            $result['released'][] = (string)$record->handle;
        }
        return $result;
    }

    /**
     * Validates a parsed file and maps its handles to this site's UIDs. Throws with an actionable
     * message and changes nothing when the file is unusable.
     */
    public function resolve(mixed $data, string $fileHandle): Workflow
    {
        if (!is_array($data) || array_is_list($data)) throw new RuntimeException('The file must contain a YAML mapping of workflow settings.');
        $unknown = array_diff(array_keys($data), self::TOP_KEYS);
        if ($unknown !== []) throw new RuntimeException('Unknown setting(s): ' . implode(', ', $unknown) . '.');
        if (($data['version'] ?? null) !== self::VERSION) throw new RuntimeException(sprintf('Set "version: %d". This Autofill version reads only that format.', self::VERSION));
        $string = static function(string $key, bool $required = false) use ($data): string {
            $value = $data[$key] ?? null;
            if ($value === null && !$required) return '';
            if (!is_string($value) || ($required && trim($value) === '')) throw new RuntimeException(sprintf('"%s" must be %stext.', $key, $required ? 'non-empty ' : ''));
            return $value;
        };
        $bool = static function(string $key, bool $default) use ($data): bool {
            $value = $data[$key] ?? $default;
            if (!is_bool($value)) throw new RuntimeException(sprintf('"%s" must be true or false.', $key));
            return $value;
        };
        $handle = $string('handle', true);
        if ($handle !== $fileHandle) throw new RuntimeException(sprintf('The handle "%s" must match the file name (%s.yaml).', $handle, $fileHandle));
        $scope = $string('scope', true);
        if (!in_array($scope, ['entry', 'asset'], true)) throw new RuntimeException('"scope" must be entry or asset.');
        $visibility = $string('visibility') ?: 'public';
        if (!in_array($visibility, ['public', 'private'], true)) throw new RuntimeException('"visibility" must be public or private.');

        $workflow = new Workflow([
            'handle' => $handle, 'name' => $string('name', true), 'description' => $string('description'), 'scope' => $scope,
            'visibility' => $visibility, 'actionButtonLabel' => $string('actionButtonLabel'), 'globalPrompt' => $string('globalPrompt'),
            'showUserPromptInput' => $bool('showUserPromptInput', true), 'showOnSidebar' => $bool('showOnSidebar', false),
        ]);
        if ($scope === 'asset') {
            $volumeHandle = $string('volume', true);
            $volume = Craft::$app->getVolumes()->getVolumeByHandle($volumeHandle);
            if (!$volume) throw new RuntimeException(sprintf('No asset volume has the handle "%s" on this site.', $volumeHandle));
            $workflow->volumeUid = (string)$volume->uid;
        } else {
            $typeHandle = $string('entryType', true);
            $type = Craft::$app->getEntries()->getEntryTypeByHandle($typeHandle);
            if (!$type) throw new RuntimeException(sprintf('No entry type has the handle "%s" on this site.', $typeHandle));
            $workflow->entryTypeUid = (string)$type->uid;
        }
        $model = $string('model');
        if ($model !== '') {
            foreach (AutofillPlugin::getInstance()->getSettings()->modelConfigs as $config) {
                if (strcasecmp(trim((string)($config['label'] ?? '')), trim($model)) !== 0) continue;
                if ($workflow->modelConfigUid !== '') throw new RuntimeException(sprintf('More than one model configuration is named "%s". Rename one in Autofill settings.', $model));
                if (!($config['enabled'] ?? false)) throw new RuntimeException(sprintf('The model configuration "%s" is disabled on this site.', $model));
                $workflow->modelConfigUid = (string)$config['uid'];
            }
            if ($workflow->modelConfigUid === '') throw new RuntimeException(sprintf('No model configuration is named "%s" on this site. Add it in Autofill settings, or remove "model" to use the site default.', $model));
        }

        $uids = array_flip($this->fieldsByUid($workflow));
        foreach (['outputs' => ['rows', 'targetFieldUid'], 'context' => ['contextRows', 'fieldUid']] as $key => [$attribute, $uidKey]) {
            $rows = $data[$key] ?? [];
            if (!is_array($rows) || !array_is_list($rows)) throw new RuntimeException(sprintf('"%s" must be a list.', $key));
            $resolved = [];
            foreach ($rows as $index => $row) {
                if (!is_array($row) || array_is_list($row) && $row !== []) throw new RuntimeException(sprintf('%s item %d must be a mapping.', $key, $index + 1));
                $this->assertPlainValues($row, sprintf('%s item %d', $key, $index + 1));
                $fieldHandle = $row['field'] ?? null;
                if (!is_string($fieldHandle) || !isset($uids[$fieldHandle])) {
                    throw new RuntimeException(sprintf('%s item %d: the %s layout has no supported field with the handle "%s".', $key, $index + 1, $scope === 'asset' ? 'volume' : 'entry type', is_scalar($fieldHandle) ? $fieldHandle : ''));
                }
                if (isset($row[$uidKey])) throw new RuntimeException(sprintf('%s item %d: use "field" with a handle, not %s.', $key, $index + 1, $uidKey));
                unset($row['field']);
                $resolved[] = [$uidKey => $uids[$fieldHandle]] + $row;
            }
            $workflow->$attribute = $resolved;
        }
        return $workflow;
    }

    /** Hash of everything a deploy applies, in this site's UIDs. */
    public function definitionHash(Workflow $workflow): string
    {
        return md5(json_encode([
            $workflow->handle, $workflow->name, $workflow->description, $workflow->scope, $workflow->entryTypeUid, $workflow->volumeUid,
            $workflow->modelConfigUid, $workflow->visibility, $workflow->actionButtonLabel, $workflow->showUserPromptInput,
            $workflow->showOnSidebar, $workflow->globalPrompt, $workflow->rows, $workflow->contextRows,
        ], JSON_THROW_ON_ERROR));
    }

    /** Whether two workflows do the same work (labels, sharing and description may differ). */
    private function equivalent(Workflow $a, Workflow $b): bool
    {
        $behavior = fn(Workflow $w): string => json_encode([$w->scope, $w->entryTypeUid, $w->volumeUid, $w->modelConfigUid,
            $w->globalPrompt, $w->showUserPromptInput, $this->effectiveRows($w->rows, true), $this->effectiveRows($w->contextRows, false)], JSON_THROW_ON_ERROR);
        return $behavior($a) === $behavior($b);
    }

    /**
     * Rows as they behave at run time: settings left at their runtime default are dropped and mapping
     * keys are sorted, so an omitted "enabled: true" or reordered keys don't count as a difference.
     */
    private function effectiveRows(array $rows, bool $outputs): array
    {
        $defaults = $outputs
            ? ['enabled' => true, 'includeCurrentFieldValue' => true, 'overrideCurrentValue' => true, 'requiresApproval' => true, 'prompt' => '']
            : ['enabled' => true, 'prompt' => ''];
        $sort = static function(mixed $value) use (&$sort): mixed {
            if (!is_array($value)) return $value;
            $value = array_map($sort, $value);
            if (!array_is_list($value)) ksort($value);
            return $value;
        };
        $normalized = [];
        foreach (array_values($rows) as $row) {
            if (is_array($row)) {
                foreach ($defaults as $key => $default) {
                    if (array_key_exists($key, $row) && ($row[$key] === $default || ($key === 'prompt' && $row[$key] === null))) unset($row[$key]);
                }
            }
            $normalized[] = $sort($row);
        }
        return $normalized;
    }

    /** @param list<string> $warnings */
    private function apply(Workflow $deployed, array &$warnings): string
    {
        $service = AutofillPlugin::getInstance()->getWorkflowService();
        $hash = $this->definitionHash($deployed);
        $record = WorkflowRecord::find()->where(['handle' => $deployed->handle])->one();
        $existing = $record instanceof WorkflowRecord ? $service->getById((int)$record->id) : null;

        if ($existing?->configManaged && $record->sourceFieldUid === self::MARKER . $hash && !$existing->archived) {
            return 'unchanged';
        }
        $outcome = 'applied';
        $replace = null;
        if ($existing !== null) {
            if (!$existing->configManaged) {
                $outcome = $this->equivalent($existing, $deployed) ? 'adopted' : 'replaced';
            }
            if ($outcome !== 'replaced') {
                // Update in place: keep the ID, UID, owner, protection and run history.
                $deployed->id = $existing->id;
                $deployed->uid = $existing->uid;
                $deployed->ownerId = $existing->ownerId;
                $deployed->adminManaged = $existing->adminManaged;
            } else {
                $replace = $existing;
            }
            $service->assertNotProcessing($existing);
        }
        if ($deployed->id === null) {
            $deployed->adminManaged = true;
            $deployed->ownerId = null;
        }
        $deployed->archived = false;

        if (!$service->validateDeployed($deployed)) {
            $messages = [];
            foreach ($deployed->getErrors() as $errors) array_push($messages, ...$errors);
            throw new RuntimeException(implode(' ', array_unique($messages)) ?: 'The workflow is invalid.');
        }

        $transaction = Craft::$app->getDb()->beginTransaction();
        try {
            if ($replace !== null) {
                $newHandle = $this->archivedHandle($replace->handle);
                WorkflowRecord::updateAll(['handle' => $newHandle, 'archived' => true], ['id' => $replace->id]);
                $warnings[] = sprintf('"%s" differed from %s, so it was renamed to "%s" and archived. Its runs stay with it.', $replace->handle, $this->relativePath($deployed->handle), $newHandle);
            }
            if (!$service->saveDeployed($deployed)) {
                throw new RuntimeException(implode(' ', $deployed->getFirstErrors()) ?: 'The workflow couldn’t be saved.');
            }
            WorkflowRecord::updateAll(['sourceFieldUid' => self::MARKER . $hash], ['id' => $deployed->id]);
            if ($replace !== null && Craft::$app->getDb()->tableExists(AutomationRecord::tableName())) {
                $compatible = $replace->scope === $deployed->scope && $replace->entryTypeUid === $deployed->entryTypeUid && $replace->volumeUid === $deployed->volumeUid;
                if ($compatible) {
                    $moved = AutomationRecord::updateAll(['workflowId' => $deployed->id], ['workflowId' => $replace->id]);
                    if ($moved > 0) $warnings[] = sprintf('%d automation(s) now use the deployed "%s".', $moved, $deployed->handle);
                } elseif (AutomationRecord::find()->where(['workflowId' => $replace->id])->exists()) {
                    $warnings[] = sprintf('Automations on the archived "%s" target different content than the deployed workflow, so they were left paused on it. Review them in Autofill → Automations.', $this->archivedHandle($replace->handle, false));
                }
            }
            $transaction->commit();
        } catch (Throwable $exception) {
            $transaction->rollBack();
            throw $exception;
        }
        return $outcome;
    }

    private function archivedHandle(string $handle, bool $unique = true): string
    {
        $base = $handle . '-replaced';
        if (!$unique) return $base;
        $candidate = $base;
        for ($i = 2; WorkflowRecord::find()->where(['handle' => $candidate])->exists(); $i++) $candidate = $base . '-' . $i;
        return $candidate;
    }

    /** @return array<string, string> layout field UID => handle */
    private function fieldsByUid(Workflow $workflow): array
    {
        $discovery = AutofillPlugin::getInstance()->getFieldDiscoveryService();
        if ($workflow->scope === 'asset') {
            $volume = Craft::$app->getVolumes()->getVolumeByUid($workflow->volumeUid);
            $fields = $volume ? $discovery->getSupportedVolumeFields($volume) : [];
        } else {
            $type = Craft::$app->getEntries()->getEntryTypeByUid($workflow->entryTypeUid);
            $fields = $type ? $discovery->getSupportedEntryTypeFields($type) : [];
        }
        $map = [];
        foreach ($fields as $field) {
            $handle = (string)($field['handle'] ?? '');
            if ($handle !== '' && !in_array($handle, $map, true)) $map[(string)$field['uid']] = $handle;
        }
        return $map;
    }

    private function assertPlainValues(array $value, string $where): void
    {
        foreach ($value as $key => $item) {
            if (is_array($item)) {
                $this->assertPlainValues($item, $where);
            } elseif ($item !== null && !is_scalar($item)) {
                throw new RuntimeException(sprintf('%s: "%s" has an unsupported value type.', $where, $key));
            }
        }
    }
}
