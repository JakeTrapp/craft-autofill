<?php

declare(strict_types=1);

namespace Tests\integration;

use Closure;
use Codeception\Test\Unit;
use Craft;
use craft\base\Model;
use craft\elements\conditions\entries\EntryCondition;
use craft\elements\conditions\users\AdminConditionRule;
use craft\elements\conditions\users\UserCondition;
use craft\elements\Entry;
use craft\elements\User;
use craft\fieldlayoutelements\CustomField;
use craft\fields\conditions\TextFieldConditionRule;
use craft\fields\Assets;
use craft\fields\PlainText;
use craft\helpers\Json;
use craft\helpers\StringHelper;
use craft\models\FieldLayoutTab;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\models\ai\AiGenerationRequest;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\records\WorkflowRunRecord;
use jtdev\craftautofill\services\ai\AiProviderInterface;
use jtdev\craftautofill\services\ai\providers\openai\OpenAiProvider;
use RuntimeException;
use Tests\Support\AssetTestProject;
use Tests\Support\TestProject;

/**
 * Context fields ignore content conditions ("show Sidebar 3 when Sidebar 2 has content") but keep
 * user and tab user conditions, which skip the field instead of stopping the run. Output fields keep
 * Craft's full visibility. The deterministic provider below answers every run; nothing reaches an AI service.
 */
final class HiddenContextFieldsTest extends Unit
{
    private const STALE_SIDEBAR = 'Stale sidebar three text';
    private const STAFF_NOTE = 'Staff only note';
    private const TAB_NOTE = 'Staff tab note';

    /**
     * Layout: Output, Sidebar 2, Sidebar 3 (shown only when Sidebar 2 has content), Staff note (admins only)
     * and a second tab, Staff (admins only), holding Tab note. Sidebar 2 is empty and Sidebar 3 still holds
     * an earlier value, as when an editor filled Sidebar 3 and later cleared Sidebar 2.
     */
    private function scenario(Closure $check): void
    {
        $suffix = substr(str_replace('-', '', StringHelper::UUID()), 0, 8);
        $fixture = TestProject::create(new PlainText(['name' => 'Hidden context output', 'handle' => 'hcOutput' . $suffix]));
        $plugin = AutofillPlugin::getInstance();
        $admin = User::find()->admin()->one();

        $fields = [];
        foreach (['sidebar2' => 'Sidebar 2', 'sidebar3' => 'Sidebar 3', 'staffNote' => 'Staff note', 'tabNote' => 'Tab note'] as $key => $name) {
            $field = new PlainText(['name' => $name . ' ' . $suffix, 'handle' => $key . $suffix]);
            self::assertTrue(Craft::$app->getFields()->saveField($field), implode(' ', $field->getFirstErrors()));
            $fields[$key] = $field;
        }
        $adminsOnly = static fn(): UserCondition => new UserCondition(null, [
            'conditionRules' => [['class' => AdminConditionRule::class, 'value' => true]],
        ]);
        $type = $fixture['entry']->getType();
        $layout = $type->getFieldLayout();
        $tabs = $layout->getTabs();
        $sidebar3 = new CustomField($fields['sidebar3'], ['uid' => StringHelper::UUID()]);
        $sidebar3->setElementCondition([
            'class' => EntryCondition::class,
            'elementType' => Entry::class,
            'conditionRules' => [['class' => TextFieldConditionRule::class, 'fieldUid' => (string)$fields['sidebar2']->uid, 'operator' => 'notempty']],
        ]);
        $staffNote = new CustomField($fields['staffNote'], ['uid' => StringHelper::UUID()]);
        $staffNote->setUserCondition($adminsOnly());
        $tabs[0]->setElements([
            ...$tabs[0]->getElements(),
            new CustomField($fields['sidebar2'], ['uid' => StringHelper::UUID()]),
            $sidebar3,
            $staffNote,
        ]);
        $staffTab = new FieldLayoutTab(['name' => 'Staff', 'layout' => $layout, 'uid' => StringHelper::UUID()]);
        $staffTab->setUserCondition($adminsOnly());
        $staffTab->setElements([new CustomField($fields['tabNote'], ['uid' => StringHelper::UUID()])]);
        $layout->setTabs([...$tabs, $staffTab]);
        $type->setFieldLayout($layout);
        self::assertTrue(Craft::$app->getEntries()->saveEntryType($type), implode(' ', $type->getFirstErrors()));

        $entry = TestProject::reloadEntry($fixture['entry']);
        $uids = ['output' => $fixture['targetUid']];
        foreach ($entry->getFieldLayout()->getCustomFields() as $field) {
            foreach ($fields as $key => $source) {
                if ($field->handle === $source->handle) $uids[$key] = (string)$field->layoutElement->uid;
            }
        }
        self::assertCount(5, $uids, 'Every fixture field is in the saved layout.');
        $entry->setFieldValue($fields['sidebar2']->handle, '');
        $entry->setFieldValue($fields['sidebar3']->handle, self::STALE_SIDEBAR);
        $entry->setFieldValue($fields['staffNote']->handle, self::STAFF_NOTE);
        $entry->setFieldValue($fields['tabNote']->handle, self::TAB_NOTE);
        self::assertTrue(Craft::$app->getElements()->saveElement($entry, false, false, false));
        $entry = TestProject::reloadEntry($entry);

        // Guard against a fixture that doesn't actually hide Sidebar 3: Craft's own form must hide it.
        $visible = array_map(static fn($field): string => (string)$field->handle, $entry->getFieldLayout()->getVisibleCustomFields($entry));
        self::assertNotContains($fields['sidebar3']->handle, $visible, 'Sidebar 3 should be hidden by its content condition.');
        self::assertSame(self::STALE_SIDEBAR, $entry->getFieldValue($fields['sidebar3']->handle));

        $before = $plugin->getSettings()->modelConfigs;
        $provider = new HiddenContextFixtureProvider($fixture['targetUid']);
        $plugin->getSettings()->modelConfigs = [['uid' => 'hidden-context-model', 'provider' => 'openai', 'modelId' => 'fixture', 'apiKeyEnv' => '$OPENAI_API_KEY', 'enabled' => true]];
        $plugin->getAiService()->registerProvider($provider);
        $workflow = new Workflow([
            'handle' => 'hidden-context-' . strtolower($suffix), 'name' => 'Hidden context workflow',
            'ownerId' => (int)$admin->id, 'visibility' => 'public',
            'entryTypeUid' => (string)$entry->getType()->uid, 'modelConfigUid' => 'hidden-context-model',
            'rows' => [['targetFieldUid' => $uids['output'], 'requiresApproval' => true, 'includeCurrentFieldValue' => false, 'prompt' => 'Write a summary.']],
            'contextRows' => [
                ['fieldUid' => $uids['sidebar2'], 'enabled' => true],
                ['fieldUid' => $uids['sidebar3'], 'enabled' => true],
                ['fieldUid' => $uids['staffNote'], 'enabled' => true],
                ['fieldUid' => $uids['tabNote'], 'enabled' => true],
            ],
        ]);
        self::assertTrue($plugin->getWorkflowService()->saveWorkflow($workflow), implode(' ', $workflow->getFirstErrors()));
        try {
            $check($plugin, $workflow, $entry, $uids, $admin, $provider);
        } finally {
            $plugin->getSettings()->modelConfigs = $before;
            $plugin->getAiService()->registerProvider(new OpenAiProvider());
        }
    }

    private function editor(Entry $entry): User
    {
        $suffix = substr(str_replace('-', '', StringHelper::UUID()), 0, 10);
        $user = new User(['username' => 'hidden-ctx-' . $suffix, 'email' => 'hidden-ctx-' . $suffix . '@example.test', 'enabled' => true]);
        $user->newPassword = 'local-test-password';
        self::assertTrue(Craft::$app->getElements()->saveElement($user, false, false, false));
        Craft::$app->getUsers()->activateUser($user);
        $sectionUid = $entry->getSection()->uid;
        $permissions = ['accessCp', 'autofill-run', 'autofill-review'];
        foreach (['viewEntries', 'saveEntries', 'viewPeerEntries', 'savePeerEntries'] as $prefix) $permissions[] = "$prefix:$sectionUid";
        // Craft caches the list of known permissions; sections created by this test would be dropped as orphans.
        (fn() => [$this->_allPermissions = null, $this->_allPermissionNames = null])->call(Craft::$app->getUserPermissions());
        self::assertTrue(Craft::$app->getUserPermissions()->saveUserPermissions((int)$user->id, $permissions));
        $user = Craft::$app->getUsers()->getUserById((int)$user->id);
        self::assertFalse((bool)$user->admin);
        return $user;
    }

    private function runToReady(AutofillPlugin $plugin, Workflow $workflow, Entry $entry, User $actor): WorkflowRunRecord
    {
        $service = $plugin->getWorkflowRunService();
        $run = $service->start($workflow, $entry, $actor);
        $service->process((int)$run->id);
        $run = WorkflowRunRecord::findOne($run->id);
        self::assertSame('ready', $run->status, (string)$run->errorMessage);
        return $run;
    }

    /** @return list<string> */
    private static function contextUids(WorkflowRunRecord $run): array
    {
        return array_column(Json::decode($run->definitionJson)['contextRows'], 'fieldUid');
    }

    public function testContentHiddenContextFieldIsIncludedAndItsSavedValueReachesThePrompt(): void
    {
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, Entry $entry, array $uids, User $admin, HiddenContextFixtureProvider $provider): void {
            foreach ([$admin, $this->editor($entry)] as $actor) {
                $calls = $provider->calls;
                $run = $this->runToReady($plugin, $workflow, $entry, $actor);
                self::assertSame($calls + 1, $provider->calls);
                self::assertContains($uids['sidebar3'], self::contextUids($run));
                self::assertContains($uids['sidebar2'], self::contextUids($run));
                self::assertStringContainsString(self::STALE_SIDEBAR, $provider->prompt());
                self::assertSame('Hidden context fixture value', Json::decode($run->suggestionsJson)[0]['value'] ?? null);
                $run->status = 'cancelled';
                self::assertTrue($run->save(false));
            }
        });
    }

    public function testUserConditionHiddenContextFieldIsSkippedAndTheRunProceeds(): void
    {
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, Entry $entry, array $uids, User $admin, HiddenContextFixtureProvider $provider): void {
            $editor = $this->editor($entry);
            $run = $this->runToReady($plugin, $workflow, $entry, $editor);
            self::assertSame([$uids['sidebar2'], $uids['sidebar3']], self::contextUids($run));
            self::assertStringContainsString(self::STALE_SIDEBAR, $provider->prompt());
            self::assertStringNotContainsString(self::STAFF_NOTE, $provider->prompt());
            self::assertStringNotContainsString(self::TAB_NOTE, $provider->prompt());

            // Admins pass the same user conditions, so the same workflow sends them everything.
            $run->status = 'cancelled';
            self::assertTrue($run->save(false));
            $adminRun = $this->runToReady($plugin, $workflow, $entry, $admin);
            self::assertSame([$uids['sidebar2'], $uids['sidebar3'], $uids['staffNote'], $uids['tabNote']], self::contextUids($adminRun));
            self::assertStringContainsString(self::STAFF_NOTE, $provider->prompt());
            self::assertStringContainsString(self::TAB_NOTE, $provider->prompt());
        });
    }

    public function testRunStillGoesAheadWhenEveryContextFieldIsSkipped(): void
    {
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, Entry $entry, array $uids, User $admin, HiddenContextFixtureProvider $provider): void {
            $workflow->contextRows = [
                ['fieldUid' => $uids['staffNote'], 'enabled' => true],
                ['fieldUid' => $uids['tabNote'], 'enabled' => true],
            ];
            self::assertTrue($plugin->getWorkflowService()->saveWorkflow($workflow));
            $editor = $this->editor($entry);
            $definition = $plugin->getWorkflowRuntimeService()->definitionForActor($workflow, $entry, $editor);
            self::assertSame([], $definition->contextRows);
            self::assertSame([$uids['output']], array_column($definition->rows, 'targetFieldUid'));

            $run = $this->runToReady($plugin, $workflow, $entry, $editor);
            self::assertSame(1, $provider->calls);
            self::assertSame([], self::contextUids($run));
            self::assertStringContainsString('Write a summary.', $provider->prompt());
            self::assertStringNotContainsString(self::STAFF_NOTE, $provider->prompt());
            self::assertStringNotContainsString(self::TAB_NOTE, $provider->prompt());
            self::assertSame($uids['output'], Json::decode($run->suggestionsJson)[0]['targetFieldUid'] ?? null);
        });
    }

    public function testContentHiddenOutputFieldIsStillSkipped(): void
    {
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, Entry $entry, array $uids, User $admin, HiddenContextFixtureProvider $provider): void {
            $workflow->rows[] = ['targetFieldUid' => $uids['sidebar3'], 'requiresApproval' => true, 'includeCurrentFieldValue' => false, 'prompt' => 'Write a sidebar.'];
            $workflow->contextRows = [['fieldUid' => $uids['sidebar2'], 'enabled' => true]];
            self::assertTrue($plugin->getWorkflowService()->saveWorkflow($workflow), implode(' ', $workflow->getFirstErrors()));
            $service = $plugin->getWorkflowRuntimeService();
            $definition = $service->definitionForActor($workflow, $entry, $admin);
            self::assertSame([$uids['output']], array_column($definition->rows, 'targetFieldUid'));
            // Sidebar 3 is readable as context but still not writable as an output.
            $access = $plugin->getWorkflowAccess();
            self::assertTrue($access->canUseField($workflow, $uids['sidebar3'], $admin, $entry, context: true));
            self::assertFalse($access->canUseField($workflow, $uids['sidebar3'], $admin, $entry));
            self::assertFalse($access->canUseField($workflow, $uids['sidebar3'], $admin, $entry, true));
            $run = $this->runToReady($plugin, $workflow, $entry, $admin);
            self::assertSame([$uids['output']], array_column(Json::decode($run->definitionJson)['rows'], 'targetFieldUid'));
            self::assertSame([$uids['output']], array_column(Json::decode($run->suggestionsJson), 'targetFieldUid'));

            $workflow->rows = [['targetFieldUid' => $uids['sidebar3'], 'requiresApproval' => true, 'includeCurrentFieldValue' => false, 'prompt' => 'Write a sidebar.']];
            try {
                $service->definitionForActor($workflow, $entry, $admin);
                self::fail('A workflow whose only output is content-hidden must not run.');
            } catch (RuntimeException $error) {
                self::assertSame('No output fields are available to you.', $error->getMessage());
            }
        });
    }

    public function testAssetContextTheActorCannotViewIsSkipped(): void
    {
        $files = AssetTestProject::createVolumeWithAssets(['private-brief.txt' => 'private brief']);
        try {
            $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, Entry $entry, array $uids, User $admin, HiddenContextFixtureProvider $provider) use ($files): void {
                $field = new Assets(['name' => 'Private files', 'handle' => 'privateFiles' . substr(str_replace('-', '', StringHelper::UUID()), 0, 8), 'sources' => ['volume:' . $files['volume']->uid]]);
                self::assertTrue(Craft::$app->getFields()->saveField($field), implode(' ', $field->getFirstErrors()));
                $type = $entry->getType();
                $layout = $type->getFieldLayout();
                $tabs = $layout->getTabs();
                $tabs[0]->setElements([...$tabs[0]->getElements(), new CustomField($field, ['uid' => StringHelper::UUID()])]);
                $layout->setTabs($tabs);
                $type->setFieldLayout($layout);
                self::assertTrue(Craft::$app->getEntries()->saveEntryType($type));
                $entry = TestProject::reloadEntry($entry);
                $filesUid = null;
                foreach ($entry->getFieldLayout()->getCustomFields() as $layoutField) {
                    if ($layoutField->handle === $field->handle) $filesUid = (string)$layoutField->layoutElement->uid;
                }
                self::assertNotNull($filesUid);
                $entry->setFieldValue($field->handle, [(int)$files['assets'][0]->id]);
                self::assertTrue(Craft::$app->getElements()->saveElement($entry, false, false, false));
                $entry = TestProject::reloadEntry($entry);

                $workflow->contextRows = [
                    ['fieldUid' => $uids['sidebar3'], 'enabled' => true],
                    ['fieldUid' => $filesUid, 'enabled' => true, 'assets' => ['metadata' => ['filename']]],
                ];
                self::assertTrue($plugin->getWorkflowService()->saveWorkflow($workflow), implode(' ', $workflow->getFirstErrors()));
                // The editor has no permission for the volume, so the file stays out and the rest of the run goes ahead.
                $editor = $this->editor($entry);
                self::assertFalse(Craft::$app->getElements()->canView($files['assets'][0], $editor));
                $run = $this->runToReady($plugin, $workflow, $entry, $editor);
                self::assertSame([$uids['sidebar3']], self::contextUids($run));
                self::assertStringContainsString(self::STALE_SIDEBAR, $provider->prompt());
                self::assertStringNotContainsString('private-brief.txt', $provider->prompt());

                $run->status = 'cancelled';
                self::assertTrue($run->save(false));
                $adminRun = $this->runToReady($plugin, $workflow, $entry, $admin);
                self::assertSame([$uids['sidebar3'], $filesUid], self::contextUids($adminRun));
                self::assertStringContainsString('private-brief.txt', $provider->prompt());
            });
        } finally {
            AssetTestProject::cleanup($files);
        }
    }
}

final class HiddenContextFixtureProvider implements AiProviderInterface
{
    public int $calls = 0;
    public ?AiGenerationRequest $lastRequest = null;

    public function __construct(private readonly string $targetUid) {}

    public function getProviderKey(): string { return 'openai'; }

    public function generate(AiGenerationRequest $request, Model $providerConfig): array
    {
        $this->calls++;
        $this->lastRequest = $request;
        return ['output_text' => Json::encode(['suggestions' => [['fieldName' => $this->targetUid, 'value' => 'Hidden context fixture value']]])];
    }

    public function prompt(): string
    {
        return Json::encode($this->lastRequest?->messages ?? [], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }
}
