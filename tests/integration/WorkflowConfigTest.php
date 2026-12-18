<?php

declare(strict_types=1);

namespace Tests\integration;

use Codeception\Test\Unit;
use Craft;
use craft\console\controllers\UpController;
use craft\elements\User;
use craft\fieldlayoutelements\CustomField;
use craft\fields\PlainText;
use craft\helpers\FileHelper;
use craft\helpers\StringHelper;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\records\AutomationRecord;
use jtdev\craftautofill\records\WorkflowRecord;
use jtdev\craftautofill\records\WorkflowRunRecord;
use jtdev\craftautofill\services\workflows\WorkflowConfigService;
use RuntimeException;
use Symfony\Component\Yaml\Yaml;
use Tests\Support\TestProject;
use yii\base\ActionEvent;
use yii\base\Controller;
use yii\base\InlineAction;
use yii\console\ExitCode;

/** config/autofill/workflows/<handle>.yaml: dev-only Save to config, deploy on `craft up`, unlock on removal. */
final class WorkflowConfigTest extends Unit
{
    private WorkflowConfigService $config;
    private string $dir;
    private User $admin;
    private bool $devMode;
    private bool $allowAdminChanges;
    private array $modelConfigs;

    protected function _before(): void
    {
        $this->config = AutofillPlugin::getInstance()->getWorkflowConfigService();
        $this->dir = Craft::$app->getPath()->getTempPath() . '/autofill-config-' . StringHelper::randomString(8);
        $this->config->directory = $this->dir;
        $general = Craft::$app->getConfig()->getGeneral();
        [$this->devMode, $this->allowAdminChanges] = [$general->devMode, $general->allowAdminChanges];
        $general->devMode = true;
        $general->allowAdminChanges = true;
        $this->admin = User::find()->admin()->status(null)->one();
        Craft::$app->getUser()->setIdentity($this->admin);
        $settings = AutofillPlugin::getInstance()->getSettings();
        $this->modelConfigs = $settings->modelConfigs;
        $settings->modelConfigs = [
            ['uid' => 'site-default-model', 'label' => 'Site default', 'provider' => 'openai', 'modelId' => 'fixture', 'enabled' => true],
            ['uid' => 'dev-uid-for-writer', 'label' => 'Long-form writer', 'provider' => 'openai', 'modelId' => 'fixture', 'enabled' => true],
        ];
    }

    protected function _after(): void
    {
        $general = Craft::$app->getConfig()->getGeneral();
        $general->devMode = $this->devMode;
        $general->allowAdminChanges = $this->allowAdminChanges;
        AutofillPlugin::getInstance()->getSettings()->modelConfigs = $this->modelConfigs;
        $this->config->directory = null;
        FileHelper::removeDirectory($this->dir);
    }

    public function testSaveToConfigWritesPortableYamlLocksAndRedeploysIdempotently(): void
    {
        [$fixture, $workflow] = $this->workflow('saved-config', ['modelConfigUid' => 'dev-uid-for-writer']);
        $path = $this->config->saveToConfig($workflow, $this->admin);
        self::assertSame($this->dir . '/saved-config.yaml', $path);
        $yaml = (string)file_get_contents($path);

        self::assertStringContainsString("version: 1\n", $yaml);
        self::assertStringContainsString('entryType: ' . $fixture['entry']->getType()->handle, $yaml);
        self::assertStringContainsString('field: ' . $fixture['target']->handle, $yaml);
        self::assertStringContainsString('field: title', $yaml);
        self::assertStringContainsString('model: \'Long-form writer\'', $yaml);
        self::assertStringContainsString("globalPrompt: |-\n  Line one of the prompt.\n  Line two.", $yaml);
        foreach ([$fixture['entry']->getType()->uid, $fixture['targetUid'], 'dev-uid-for-writer', $workflow->uid, 'ownerId', 'id:'] as $local) {
            self::assertStringNotContainsString((string)$local, $yaml, 'Config files carry handles, not local IDs or UIDs.');
        }
        self::assertSame([], glob($this->dir . '/.*.tmp'), 'The atomic write leaves no temporary file.');

        $service = AutofillPlugin::getInstance()->getWorkflowService();
        $locked = $service->getById((int)$workflow->id);
        self::assertTrue($locked->configManaged);
        self::assertFalse($locked->adminManaged, 'File management is tracked apart from administrator protection.');
        self::assertFalse(AutofillPlugin::getInstance()->getWorkflowAccess()->canEdit($locked, $this->admin));
        $this->assertLocked(fn() => $service->saveWorkflow($locked));
        $this->assertLocked(fn() => $service->setArchived((int)$locked->id, true));
        $this->assertLocked(fn() => $service->deleteWorkflow((int)$locked->id));
        $this->assertLocked(fn() => AutofillPlugin::getInstance()->get('agentApi')->updateWorkflow($this->admin, 'saved-config', ['name' => 'Agent edit']));
        AutofillPlugin::getInstance()->getWorkflowAccess()->assertCanRun($locked, $fixture['entry'], $this->admin);

        $before = WorkflowRecord::findOne($workflow->id)->toArray();
        foreach ([1, 2] as $run) {
            $result = $this->config->sync();
            self::assertSame(['saved-config'], $result['unchanged'], "Repeat deploy $run is a no-op.");
            self::assertSame([], $result['errors']);
        }
        self::assertSame($before, WorkflowRecord::findOne($workflow->id)->toArray());
    }

    public function testSaveToConfigNeedsDevModeAdminAndAdminChanges(): void
    {
        [, $workflow] = $this->workflow('dev-only');
        $editor = new User(['admin' => false]);
        self::assertTrue($this->config->canSaveToConfig($this->admin));
        self::assertFalse($this->config->canSaveToConfig($editor));
        self::assertFalse($this->config->canSaveToConfig(null));
        Craft::$app->getConfig()->getGeneral()->allowAdminChanges = false;
        self::assertFalse($this->config->canSaveToConfig($this->admin));
        Craft::$app->getConfig()->getGeneral()->allowAdminChanges = true;
        Craft::$app->getConfig()->getGeneral()->devMode = false;
        self::assertFalse($this->config->canSaveToConfig($this->admin));
        try {
            $this->config->saveToConfig($workflow, $this->admin);
            self::fail('Save to config must be refused outside development.');
        } catch (RuntimeException $error) {
            self::assertStringContainsString('development', $error->getMessage());
        }
        self::assertFileDoesNotExist($this->dir . '/dev-only.yaml');
        self::assertFalse(AutofillPlugin::getInstance()->getWorkflowService()->getById((int)$workflow->id)->configManaged);
    }

    public function testFileChangesApplyInPlaceInvalidFilesKeepLastGoodDataAndRemovalUnlocks(): void
    {
        [$fixture, $workflow] = $this->workflow('changing');
        $run = $this->addRun($workflow, $fixture, 'ready');
        $path = $this->config->saveToConfig($workflow, $this->admin);
        $original = (string)file_get_contents($path);

        file_put_contents($path, str_replace('Write the target value.', 'Write a shorter target value.', $original));
        $result = $this->config->sync();
        self::assertSame(['changing'], $result['applied']);
        $record = WorkflowRecord::findOne($workflow->id);
        self::assertSame($workflow->uid, $record->uid, 'The deploy updates the same record.');
        self::assertStringContainsString('Write a shorter target value.', $record->rowsJson);
        self::assertSame((int)$workflow->id, (int)WorkflowRunRecord::findOne($run)->workflowId);
        self::assertSame((int)$this->admin->id, (int)$record->ownerId, 'Ownership is preserved.');
        $good = $record->toArray();

        $invalid = [
            "version: 1\nhandle: changing\n  name: [broken" => 'Invalid YAML',
            str_replace('version: 1', 'version: 2', $original) => 'version: 1',
            str_replace('field: ' . $fixture['target']->handle, 'field: missingHandle', $original) => 'no supported field with the handle "missingHandle"',
            str_replace('entryType: ', 'entryType: missing', $original) => 'No entry type has the handle',
            str_replace('handle: changing', 'handle: other', $original) => 'must match the file name',
            $original . "secret: abc\n" => 'Unknown setting(s): secret',
            str_replace("name: 'Config workflow changing'", "name: !php/object 'O:8:\"stdClass\":0:{}'", $original) => 'name',
        ];
        foreach ($invalid as $contents => $message) {
            file_put_contents($path, $contents);
            $result = $this->config->sync();
            self::assertStringContainsString($message, $result['errors']['config/autofill/workflows/changing.yaml'] ?? '', $contents);
            self::assertSame($good, WorkflowRecord::findOne($workflow->id)->toArray(), 'An invalid file changes nothing.');
            self::assertSame([], $result['released'], 'An invalid file is not a deletion.');
        }

        unlink($path);
        $result = $this->config->sync();
        self::assertSame(['changing'], $result['released']);
        $released = AutofillPlugin::getInstance()->getWorkflowService()->getById((int)$workflow->id);
        self::assertFalse($released->configManaged);
        self::assertStringContainsString('Write a shorter target value.', json_encode($released->rows));
        $released->name = 'Edited after release';
        self::assertTrue(AutofillPlugin::getInstance()->getWorkflowService()->saveWorkflow($released), implode(' ', $released->getFirstErrors()));
        self::assertSame([], $this->config->sync()['released'], 'Release happens once.');
    }

    public function testDeployToSiteWithDifferentUidsMapsHandlesAndModelNames(): void
    {
        [$fixture, $workflow] = $this->workflow('portable', ['modelConfigUid' => 'dev-uid-for-writer']);
        $yaml = $this->config->toYaml($workflow);
        // Destination: no workflow yet, the target's layout element and the model have different UIDs.
        self::assertTrue(AutofillPlugin::getInstance()->getWorkflowService()->deleteWorkflow($workflow));
        $type = $fixture['entry']->getType();
        $layout = $type->getFieldLayout();
        foreach ($layout->getTabs() as $tab) {
            $tab->setElements(array_map(static function($element) use ($fixture) {
                if ($element instanceof CustomField && $element->getField()->handle === $fixture['target']->handle) {
                    return new CustomField($element->getField(), ['uid' => StringHelper::UUID()]);
                }
                return $element;
            }, $tab->getElements()));
        }
        $type->setFieldLayout($layout);
        self::assertTrue(Craft::$app->getEntries()->saveEntryType($type));
        $newUid = null;
        foreach (Craft::$app->getEntries()->getEntryTypeById((int)$type->id)->getFieldLayout()->getCustomFields() as $field) {
            if ($field->handle === $fixture['target']->handle) $newUid = (string)$field->layoutElement->uid;
        }
        self::assertNotSame($fixture['targetUid'], $newUid);
        AutofillPlugin::getInstance()->getSettings()->modelConfigs[1]['uid'] = 'live-uid-for-writer';

        FileHelper::createDirectory($this->dir);
        file_put_contents($this->dir . '/portable.yaml', $yaml);
        $result = $this->config->sync();
        self::assertSame(['portable'], $result['applied'], json_encode($result));
        $deployed = AutofillPlugin::getInstance()->getWorkflowService()->getByHandle('portable');
        self::assertNotSame($workflow->id, $deployed->id);
        self::assertSame($newUid, $deployed->rows[0]['targetFieldUid']);
        self::assertSame('live-uid-for-writer', $deployed->modelConfigUid);
        self::assertTrue($deployed->configManaged);
        self::assertTrue($deployed->adminManaged, 'A new deployed workflow belongs to administrators; owners are local.');
        self::assertNull($deployed->ownerId);

        // Without "model" the workflow follows the site default; an unknown name is an actionable error.
        file_put_contents($this->dir . '/portable.yaml', preg_replace("/^model: .*\n/m", '', $yaml));
        $this->config->sync();
        self::assertSame('', AutofillPlugin::getInstance()->getWorkflowService()->getByHandle('portable')->modelConfigUid);
        file_put_contents($this->dir . '/portable.yaml', str_replace('Long-form writer', 'Missing model', $yaml));
        self::assertStringContainsString('No model configuration is named "Missing model"', $this->config->sync()['errors']['config/autofill/workflows/portable.yaml']);
    }

    public function testCollisionsAdoptEquivalentAndArchiveDifferentWorkflows(): void
    {
        [$fixture, $workflow] = $this->workflow('shared-handle');
        $yaml = $this->config->toYaml($workflow);
        FileHelper::createDirectory($this->dir);

        // Equivalent editable workflow: adopted in place with its ID, owner and history.
        file_put_contents($this->dir . '/shared-handle.yaml', str_replace("name: 'Config workflow shared-handle'", "name: 'Deployed name'", $yaml));
        $result = $this->config->sync();
        self::assertSame(['shared-handle'], $result['adopted'], json_encode($result));
        $adopted = AutofillPlugin::getInstance()->getWorkflowService()->getById((int)$workflow->id);
        self::assertSame('Deployed name', $adopted->name);
        self::assertSame((int)$this->admin->id, $adopted->ownerId);
        self::assertTrue($adopted->configManaged);

        // A different editable workflow with the handle is renamed and archived; links move when compatible.
        [$fixture2, $local] = $this->workflow('edited-on-live');
        $run = $this->addRun($local, $fixture2, 'ready');
        $automation = $this->automation($local, $fixture2['siteId']);
        file_put_contents($this->dir . '/edited-on-live.yaml', str_replace('Write the target value.', 'Deployed prompt.', $this->config->toYaml($local)));
        $result = $this->config->sync();
        self::assertSame(['edited-on-live'], $result['replaced'], json_encode($result));
        $archived = AutofillPlugin::getInstance()->getWorkflowService()->getById((int)$local->id);
        self::assertSame('edited-on-live-replaced', $archived->handle);
        self::assertTrue($archived->archived);
        self::assertFalse($archived->configManaged);
        self::assertStringContainsString('Write the target value.', json_encode($archived->rows), 'The replaced definition is kept.');
        self::assertSame((int)$local->id, (int)WorkflowRunRecord::findOne($run)->workflowId, 'Runs and inbox items stay with the archived workflow.');
        $deployed = AutofillPlugin::getInstance()->getWorkflowService()->getByHandle('edited-on-live');
        self::assertNotSame($local->id, $deployed->id);
        self::assertFalse($deployed->archived);
        self::assertSame((int)$deployed->id, (int)AutomationRecord::findOne($automation)->workflowId, 'A compatible automation follows the deployed workflow.');
        self::assertSame(['edited-on-live', 'shared-handle'], $this->sorted($this->config->sync()['unchanged']));

        // A processing workflow is never replaced mid-run.
        [$fixture3, $busy] = $this->workflow('busy-handle');
        $this->addRun($busy, $fixture3, 'running');
        file_put_contents($this->dir . '/busy-handle.yaml', str_replace('Write the target value.', 'Other prompt.', $this->config->toYaml($busy)));
        $result = $this->config->sync();
        self::assertStringContainsString('processing', $result['errors']['config/autofill/workflows/busy-handle.yaml']);
        self::assertSame('busy-handle', AutofillPlugin::getInstance()->getWorkflowService()->getById((int)$busy->id)->handle);
    }

    public function testInvalidPathsAndFolderStatesKeepTheLock(): void
    {
        [, $workflow] = $this->workflow('linked-path');
        $path = $this->config->saveToConfig($workflow, $this->admin);
        $good = WorkflowRecord::findOne($workflow->id)->toArray();
        $target = $this->dir . '-target.yaml';
        rename($path, $target);
        symlink($target, $path);
        try {
            $result = $this->config->sync();
            self::assertArrayHasKey('linked-path.yaml', $result['errors']);
            self::assertSame([], $result['released'], 'A symlinked file is invalid config, not a deletion.');
            self::assertSame($good, WorkflowRecord::findOne($workflow->id)->toArray());
            self::assertTrue(AutofillPlugin::getInstance()->getWorkflowService()->getById((int)$workflow->id)->configManaged);

            unlink($path);
            mkdir($path);
            $result = $this->config->sync();
            self::assertArrayHasKey('linked-path.yaml', $result['errors']);
            self::assertSame([], $result['released'], 'A folder in place of the file is not a deletion.');
            rmdir($path);

            // A file where the folder should be is an invalid folder state: nothing is released.
            FileHelper::removeDirectory($this->dir);
            file_put_contents($this->dir, 'not a folder');
            $result = $this->config->sync();
            self::assertArrayHasKey($this->dir, $result['errors']);
            self::assertSame([], $result['released']);
            self::assertTrue(AutofillPlugin::getInstance()->getWorkflowService()->getById((int)$workflow->id)->configManaged);
        } finally {
            @unlink($target);
            if (is_file($this->dir)) unlink($this->dir);
        }
    }

    public function testNonTextContextPromptIsRejectedBeforeApplying(): void
    {
        [, $workflow] = $this->workflow('context-prompt');
        $path = $this->config->saveToConfig($workflow, $this->admin);
        $good = WorkflowRecord::findOne($workflow->id)->toArray();
        $data = Yaml::parse((string)file_get_contents($path));
        $data['context'][0]['prompt'] = ['invalid', 'prompt'];
        file_put_contents($path, Yaml::dump($data, 8, 2));
        $result = $this->config->sync();
        self::assertStringContainsString('Context row 1: instructions must be text.', $result['errors']['config/autofill/workflows/context-prompt.yaml'] ?? '', json_encode($result));
        self::assertSame($good, WorkflowRecord::findOne($workflow->id)->toArray(), 'The last good definition stays.');
        self::assertSame([], $result['released']);

        // The editor path applies the same check.
        $editable = AutofillPlugin::getInstance()->getWorkflowService()->getById((int)$this->workflow('editor-context')[1]->id);
        $editable->contextRows[0]['prompt'] = ['invalid'];
        self::assertFalse(AutofillPlugin::getInstance()->getWorkflowService()->saveWorkflow($editable));
        self::assertStringContainsString('instructions must be text', implode(' ', $editable->getErrors('contextRows')));
    }

    public function testEquivalenceIgnoresRuntimeDefaultsAndKeyOrder(): void
    {
        [, $workflow] = $this->workflow('default-flags');
        $rows = $workflow->rows;
        $rows[0] += ['enabled' => true, 'includeCurrentFieldValue' => true, 'overrideCurrentValue' => true];
        $workflow->rows = $rows;
        self::assertTrue(AutofillPlugin::getInstance()->getWorkflowService()->saveWorkflow($workflow), implode(' ', $workflow->getFirstErrors()));

        $data = Yaml::parse($this->config->toYaml($workflow));
        foreach (['enabled', 'includeCurrentFieldValue', 'overrideCurrentValue', 'requiresApproval'] as $flag) unset($data['outputs'][0][$flag]);
        unset($data['context'][0]['enabled']);
        $data['outputs'][0] = array_reverse($data['outputs'][0], true);
        FileHelper::createDirectory($this->dir);
        file_put_contents($this->dir . '/default-flags.yaml', Yaml::dump($data, 8, 2));
        $result = $this->config->sync();
        self::assertSame(['default-flags'], $result['adopted'], json_encode($result));
        self::assertSame([], $result['replaced']);
        $adopted = AutofillPlugin::getInstance()->getWorkflowService()->getByHandle('default-flags');
        self::assertSame((int)$workflow->id, (int)$adopted->id, 'Adopted in place with the same ID.');
        self::assertFalse(WorkflowRecord::find()->where(['handle' => 'default-flags-replaced'])->exists());

        // A real behavior difference (disabled output) still replaces.
        [, $other] = $this->workflow('disabled-output');
        $data = Yaml::parse($this->config->toYaml($other));
        $data['outputs'][0]['enabled'] = false;
        file_put_contents($this->dir . '/disabled-output.yaml', Yaml::dump($data, 8, 2));
        self::assertSame(['disabled-output'], $this->config->sync()['replaced']);
    }

    public function testCraftUpRunsTheSyncAndFailsOnInvalidFiles(): void
    {
        [, $workflow] = $this->workflow('via-up');
        $path = $this->config->saveToConfig($workflow, $this->admin);
        file_put_contents($path, str_replace('Write the target value.', 'Changed by deploy.', (string)file_get_contents($path)));
        $controller = new UpController('up', Craft::$app);
        $event = new ActionEvent(new InlineAction('index', $controller, 'actionIndex'), ['result' => ExitCode::OK]);
        $controller->trigger(Controller::EVENT_AFTER_ACTION, $event);
        self::assertSame(ExitCode::OK, $event->result);
        self::assertStringContainsString('Changed by deploy.', WorkflowRecord::findOne($workflow->id)->rowsJson);

        file_put_contents($path, 'not: [valid');
        $event = new ActionEvent(new InlineAction('index', $controller, 'actionIndex'), ['result' => ExitCode::OK]);
        $controller->trigger(Controller::EVENT_AFTER_ACTION, $event);
        self::assertSame(ExitCode::UNSPECIFIED_ERROR, $event->result, 'An invalid workflow file fails the deploy command.');

        $event = new ActionEvent(new InlineAction('index', $controller, 'actionIndex'), ['result' => ExitCode::UNSPECIFIED_ERROR]);
        unlink($path);
        $controller->trigger(Controller::EVENT_AFTER_ACTION, $event);
        self::assertTrue(AutofillPlugin::getInstance()->getWorkflowService()->getById((int)$workflow->id)->configManaged, 'A failed craft up does not sync.');
    }

    public function testUnsafeFileNamesAreSkipped(): void
    {
        FileHelper::createDirectory($this->dir);
        file_put_contents($this->dir . '/1bad name.yaml', "version: 1\n");
        $result = $this->config->sync();
        self::assertArrayHasKey('1bad name.yaml', $result['errors']);
        self::assertSame([], $result['applied']);
    }

    /** @return array{0: array, 1: Workflow} */
    private function workflow(string $handle, array $config = []): array
    {
        $fixture = TestProject::create(new PlainText(['name' => 'Config target', 'handle' => 'cfgTarget' . StringHelper::randomString(6)]));
        $workflow = new Workflow($config + [
            'handle' => $handle,
            'name' => 'Config workflow ' . $handle,
            'ownerId' => (int)$this->admin->id,
            'visibility' => 'public',
            'scope' => 'entry',
            'entryTypeUid' => (string)$fixture['entry']->getType()->uid,
            'globalPrompt' => "Line one of the prompt.\nLine two.",
            'contextRows' => [['fieldUid' => '__native__:title', 'enabled' => true]],
            'rows' => [['targetFieldUid' => $fixture['targetUid'], 'requiresApproval' => true, 'prompt' => 'Write the target value.']],
        ]);
        self::assertTrue(AutofillPlugin::getInstance()->getWorkflowService()->saveWorkflow($workflow), implode(' ', $workflow->getFirstErrors()));
        return [$fixture, $workflow];
    }

    private function addRun(Workflow $workflow, array $fixture, string $status): int
    {
        $run = new WorkflowRunRecord();
        $run->setAttributes([
            'workflowId' => $workflow->id, 'visibility' => 'public', 'elementId' => $fixture['entry']->id,
            'elementType' => 'entry', 'siteId' => $fixture['siteId'], 'status' => $status, 'definitionJson' => '{}',
        ], false);
        self::assertTrue($run->save());
        return (int)$run->id;
    }

    private function automation(Workflow $workflow, int $siteId): int
    {
        $automation = new \jtdev\craftautofill\models\Automation(['name' => 'Config automation', 'workflowId' => (int)$workflow->id, 'siteIds' => [$siteId], 'enabled' => false]);
        self::assertTrue(AutofillPlugin::getInstance()->getAutomationService()->save($automation, $this->admin), implode(' ', $automation->getFirstErrors()));
        return (int)$automation->id;
    }

    private function assertLocked(callable $mutation): void
    {
        try {
            $mutation();
            self::fail('A config-managed workflow must refuse changes.');
        } catch (RuntimeException $error) {
            self::assertStringContainsString('managed by config/autofill/workflows/', $error->getMessage());
        }
    }

    private function sorted(array $values): array
    {
        sort($values);
        return $values;
    }
}
