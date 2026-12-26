<?php

declare(strict_types=1);

namespace Tests\integration;

use Codeception\Test\Unit;
use Craft;
use craft\base\Element;
use craft\base\Model;
use craft\elements\Asset;
use craft\elements\conditions\users\AdminConditionRule;
use craft\elements\conditions\users\UserCondition;
use craft\elements\Entry;
use craft\elements\User;
use craft\fieldlayoutelements\CustomField;
use craft\fields\Assets;
use craft\fields\Entries;
use craft\fields\PlainText;
use craft\helpers\Json;
use craft\helpers\StringHelper;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\fields\AutofillField;
use jtdev\craftautofill\jobs\RunWorkflowJob;
use jtdev\craftautofill\models\ai\AiGenerationRequest;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\records\WorkflowRunRecord;
use jtdev\craftautofill\services\ai\AiProviderInterface;
use jtdev\craftautofill\services\ai\providers\openai\OpenAiProvider;
use RuntimeException;
use Tests\Support\AssetTestProject;
use Tests\Support\TestProject;

/** The same recipe behaves the same as a saved workflow and as configuration still embedded in an Autofill field. */
final class SavedWorkflowParityTest extends Unit
{
    private const STAFF_NOTE = 'Staff only parity note';

    /** @var array<string, mixed>|null */
    private ?array $files = null;

    protected function _after(): void
    {
        Craft::$app->getUser()->setIdentity(null);
        if ($this->files !== null) AssetTestProject::cleanup($this->files);
    }

    public function testSavedAndEmbeddedRecipesBuildTheSamePrompt(): void
    {
        $recipe = $this->recipe();
        $plugin = AutofillPlugin::getInstance();
        $runtime = $plugin->getWorkflowRuntimeService();
        $admin = User::find()->admin()->one();
        $editor = $this->editor($recipe);
        $embedded = $plugin->getWorkflowService()->resolveForField($recipe['field']);

        foreach (['admin' => $admin, 'editor' => $editor] as $name => $actor) {
            $saved = $runtime->preview($recipe['workflow'], $recipe['entry'], 'Extra guidance', $actor);
            self::assertSame($saved, $runtime->preview($embedded, $recipe['entry'], 'Extra guidance', $actor), $name);
            // Guard against two equally empty prompts.
            foreach (['Shared parity guidance.', 'Extra guidance', 'Choose a related entry.', 'Write a title.', 'Parity candidate'] as $expected) {
                self::assertStringContainsString($expected, $saved, $name);
            }
            // The staff note and the private asset are only context for people who can access them.
            foreach ([self::STAFF_NOTE, 'parity-brief.txt'] as $restricted) {
                self::assertSame($name === 'admin', str_contains($saved, $restricted), "$name: $restricted");
            }
        }

        // The field ID entry point reads the same embedded configuration.
        Craft::$app->getUser()->setIdentity($admin);
        self::assertSame(
            $runtime->preview($recipe['workflow'], $recipe['entry'], 'Extra guidance'),
            $plugin->getAiService()->buildAutofillPromptPreview('Extra guidance', (int)$recipe['field']->id, (int)$recipe['entry']->id, $recipe['entry']->siteId),
        );
    }

    public function testSavedAndEmbeddedRecipesGiveTheSameOutputs(): void
    {
        $recipe = $this->recipe();
        $plugin = AutofillPlugin::getInstance();
        $runtime = $plugin->getWorkflowRuntimeService();
        $embedded = $plugin->getWorkflowService()->resolveForField($recipe['field']);
        Craft::$app->getUser()->setIdentity(User::find()->admin()->one());
        $raw = Json::encode(['suggestions' => [
            ['fieldName' => $recipe['uids']['target'], 'value' => ['Parity candidate']],
            ['fieldName' => '__native__:title', 'value' => 'Parity title'],
            ['fieldName' => $recipe['uids']['staffNote'], 'value' => 'Not an output'],
        ]]);

        $saved = $runtime->normalize($raw, $recipe['workflow'], $recipe['entry']);
        self::assertSame($saved, $runtime->normalize($raw, $embedded, $recipe['entry']));
        self::assertSame($saved, $plugin->getAiService()->normalizeAutofillResponse(
            $raw, (int)$recipe['field']->id, (int)$recipe['entry']->id, $recipe['entry']->siteId,
        )->suggestions);
        self::assertSame([[], []], array_column(array_slice($saved, 0, 2), 'validationErrors'));
        self::assertNotEmpty($saved[2]['validationErrors']);
        self::assertSame([true, false], array_column(array_slice($saved, 0, 2), 'requiresApproval'));
        // Nested row options survive: forceUseCurrentValues keeps the relation the entry already has.
        self::assertContains('Current parity relation', $saved[0]['value']);

        // Applying through the workflow and through the deprecated field ID entry point saves the same relation.
        $ids = [];
        foreach (['workflow', 'field'] as $path) {
            $entry = TestProject::reloadEntry($recipe['entry']);
            $path === 'workflow'
                ? $runtime->apply($recipe['workflow'], $entry, $saved[0])
                : $plugin->getEntrySuggestionApplyService()->applySuggestion((int)$recipe['field']->id, (int)$entry->id, $entry->siteId, $saved[0]);
            $ids[$path] = TestProject::reloadEntry($entry)->getFieldValue($recipe['target'])->ids();
            $entry = TestProject::reloadEntry($entry);
            $entry->setFieldValue($recipe['target'], [$recipe['currentId']]);
            self::assertTrue(Craft::$app->getElements()->saveElement($entry, false, false, false));
        }
        self::assertCount(2, $ids['workflow']);
        self::assertSame($ids['workflow'], $ids['field']);
    }

    public function testSavedAndEmbeddedRecipesGiveTheSamePermissionResults(): void
    {
        $recipe = $this->recipe();
        $plugin = AutofillPlugin::getInstance();
        $runtime = $plugin->getWorkflowRuntimeService();
        $embedded = $plugin->getWorkflowService()->resolveForField($recipe['field']);
        $editor = $this->editor($recipe);
        $reader = $this->editor($recipe, canSave: false);
        $uids = $recipe['uids'];

        foreach (['saved' => $recipe['workflow'], 'embedded' => $embedded] as $name => $definition) {
            $allowed = $runtime->definitionForActor($definition, $recipe['entry'], $editor);
            self::assertSame([$uids['target'], '__native__:title'], array_column($allowed->rows, 'targetFieldUid'), $name);
            self::assertSame([], $allowed->contextRows, $name);
            self::assertCount(2, $definition->contextRows, 'Preparing for one person must not change the definition.');

            $staffOnly = clone $definition;
            $staffOnly->rows = [['targetFieldUid' => $uids['staffNote'], 'prompt' => 'Write a staff note.']];
            $staffOnly->contextRows = [];
            $title = ['targetFieldUid' => '__native__:title', 'value' => 'Not allowed'];
            $note = ['targetFieldUid' => $uids['staffNote'], 'value' => 'Not allowed'];
            self::assertSame('No output fields are available to you.', $this->failure(fn() => $runtime->preview($staffOnly, $recipe['entry'], '', $editor)), $name);
            self::assertSame('You cannot edit this output field.', $this->failure(fn() => $runtime->apply($staffOnly, $recipe['entry'], $note, $editor)), $name);
            self::assertSame('You do not have permission to change this content.', $this->failure(fn() => $runtime->apply($definition, $recipe['entry'], $title, $reader)), $name);
        }
        $entry = TestProject::reloadEntry($recipe['entry']);
        self::assertSame('Before Autofill', $entry->title);
        self::assertSame(self::STAFF_NOTE, $entry->getFieldValue($recipe['staffNote']));
    }

    public function testRunAndJobQueuedBeforeAnUpdateStillFinish(): void
    {
        $recipe = $this->recipe();
        $plugin = AutofillPlugin::getInstance();
        $admin = User::find()->admin()->one();
        $before = $plugin->getSettings()->modelConfigs;
        $plugin->getSettings()->modelConfigs = [['uid' => 'parity-model', 'provider' => 'openai', 'modelId' => 'fixture', 'apiKeyEnv' => '$OPENAI_API_KEY', 'enabled' => true]];
        $plugin->getAiService()->registerProvider(new class implements AiProviderInterface {
            public function getProviderKey(): string { return 'openai'; }
            public function generate(AiGenerationRequest $request, Model $providerConfig): array
            {
                return ['output_text' => '{"suggestions":[{"fieldName":"__native__:title","value":"Finished after the update"}]}'];
            }
        });
        try {
            $recipe['workflow']->rows = [['targetFieldUid' => '__native__:title', 'prompt' => 'Write a title.', 'requiresApproval' => false]];
            $recipe['workflow']->contextRows = [];
            $run = $plugin->getWorkflowRunService()->start($recipe['workflow'], $recipe['entry'], $admin, deferQueue: true);
            // The snapshot and job exactly as 2.6.0 stored them.
            $run->definitionJson = Json::encode([
                'id' => $recipe['workflow']->id, 'uid' => $recipe['workflow']->uid, 'ownerId' => null, 'visibility' => 'public',
                'adminManaged' => false, 'archived' => false, 'handle' => $recipe['workflow']->handle, 'name' => 'Parity', 'description' => '',
                'scope' => 'entry', 'entryTypeUid' => $recipe['workflow']->entryTypeUid, 'volumeUid' => '', 'modelConfigUid' => '',
                'globalPrompt' => '', 'actionButtonLabel' => '', 'showUserPromptInput' => true, 'showOnSidebar' => false, 'configManaged' => false,
                'rows' => $recipe['workflow']->rows, 'contextRows' => [],
            ]);
            self::assertTrue($run->save(false));
            $class = RunWorkflowJob::class;
            $job = unserialize(sprintf('O:%d:"%s":2:{s:5:"runId";i:%d;s:8:"priority";N;}', strlen($class), $class, $run->id));
            $job->execute(Craft::$app->getQueue());
            $run = WorkflowRunRecord::findOne($run->id);
            self::assertSame('completed', $run->status, (string)$run->errorMessage);
            self::assertSame('Finished after the update', TestProject::reloadEntry($recipe['entry'])->title);
        } finally {
            $plugin->getSettings()->modelConfigs = $before;
            $plugin->getAiService()->registerProvider(new OpenAiProvider());
        }
    }

    private function failure(callable $operation): string
    {
        try {
            $operation();
        } catch (RuntimeException $error) {
            return $error->getMessage();
        }
        self::fail('The operation was allowed.');
    }

    /**
     * One recipe, stored twice. Outputs: a relation with nested options and the title. Context: a note only
     * administrators can see and an asset in a volume other editors can't view.
     *
     * @return array{entry:Entry,field:AutofillField,workflow:Workflow,uids:array<string,string>,target:string,staffNote:string,currentId:int,relatedSectionUid:string}
     */
    private function recipe(): array
    {
        $suffix = substr(str_replace('-', '', StringHelper::UUID()), 0, 8);
        $related = TestProject::create(new PlainText(['name' => 'Related ' . $suffix, 'handle' => 'related' . $suffix]))['entry'];
        $related->title = 'Current parity relation';
        self::assertTrue(Craft::$app->getElements()->saveElement($related, false, false, false));
        $candidate = new Entry(['sectionId' => $related->sectionId, 'typeId' => $related->typeId, 'siteId' => $related->siteId, 'title' => 'Parity candidate']);
        self::assertTrue(Craft::$app->getElements()->saveElement($candidate, false, false, false));

        $project = TestProject::create(new Entries(['name' => 'Parity relation', 'handle' => 'parity' . $suffix, 'sources' => ['section:' . $related->getSection()->uid]]));
        $this->files = AssetTestProject::createVolumeWithAssets(['parity-brief.txt' => 'private brief']);
        $staffNote = new PlainText(['name' => 'Staff note ' . $suffix, 'handle' => 'staffNote' . $suffix]);
        $brief = new Assets(['name' => 'Brief ' . $suffix, 'handle' => 'brief' . $suffix, 'sources' => ['volume:' . $this->files['volume']->uid]]);
        foreach ([$staffNote, $brief] as $field) self::assertTrue(Craft::$app->getFields()->saveField($field));
        $type = $project['entry']->getType();
        $layout = $type->getFieldLayout();
        $staffElement = new CustomField($staffNote, ['uid' => StringHelper::UUID()]);
        $staffElement->setUserCondition(new UserCondition(null, ['conditionRules' => [['class' => AdminConditionRule::class, 'value' => true]]]));
        $briefElement = new CustomField($brief, ['uid' => StringHelper::UUID()]);
        $tab = $layout->getTabs()[0];
        $tab->setElements([...$tab->getElements(), $staffElement, $briefElement]);
        $type->setFieldLayout($layout);
        self::assertTrue(Craft::$app->getEntries()->saveEntryType($type), implode(' ', $type->getFirstErrors()));

        $entry = TestProject::reloadEntry($project['entry']);
        $entry->setFieldValues([
            $project['target']->handle => [(int)$related->id],
            $staffNote->handle => self::STAFF_NOTE,
            $brief->handle => array_map(static fn(Asset $asset): int => (int)$asset->id, $this->files['assets']),
        ]);
        self::assertTrue(Craft::$app->getElements()->saveElement($entry, false, false, false));

        $uids = ['target' => $project['targetUid'], 'staffNote' => (string)$staffElement->uid, 'brief' => (string)$briefElement->uid];
        // Options left out here must fall back to the same defaults in both places.
        $configuration = [
            'entryTypeUid' => (string)$type->uid,
            'globalPrompt' => 'Shared parity guidance.',
            'rows' => [
                ['targetFieldUid' => $uids['target'], 'prompt' => 'Choose a related entry.', 'related' => ['mode' => 'all', 'forceUseCurrentValues' => true]],
                ['targetFieldUid' => '__native__:title', 'prompt' => 'Write a title.', 'requiresApproval' => false],
            ],
            'contextRows' => [
                ['fieldUid' => $uids['staffNote'], 'prompt' => 'Internal background.'],
                ['fieldUid' => $uids['brief'], 'assets' => ['metadata' => ['filename'], 'maxFiles' => 1]],
            ],
        ];
        $workflow = new Workflow($configuration + ['handle' => 'parity-' . strtolower($suffix), 'name' => 'Parity', 'visibility' => 'public']);
        self::assertTrue(AutofillPlugin::getInstance()->getWorkflowService()->saveWorkflow($workflow), implode(' ', $workflow->getFirstErrors()));
        $field = new AutofillField($configuration + ['name' => 'Embedded ' . $suffix, 'handle' => 'embedded' . $suffix]);
        self::assertTrue(Craft::$app->getFields()->saveField($field), implode(' ', $field->getFirstErrors()));
        $field = Craft::$app->getFields()->getFieldById((int)$field->id);
        self::assertSame('', $field->workflowHandle);

        // Craft memoizes sections and sources for the process; a web request starts fresh.
        Craft::$app->getEntries()->reset();
        Element::forgetSources();
        (fn() => $this->sources = [])->call(Craft::$app->getElementSources());
        return [
            'entry' => TestProject::reloadEntry($entry), 'field' => $field, 'workflow' => $workflow, 'uids' => $uids,
            'target' => (string)$project['target']->handle, 'staffNote' => (string)$staffNote->handle, 'currentId' => (int)$related->id,
            'relatedSectionUid' => (string)$related->getSection()->uid,
        ];
    }

    /** @param array<string, mixed> $recipe */
    private function editor(array $recipe, bool $canSave = true): User
    {
        $suffix = substr(str_replace('-', '', StringHelper::UUID()), 0, 10);
        $user = new User(['username' => 'parity-' . $suffix, 'email' => 'parity-' . $suffix . '@example.test', 'enabled' => true]);
        $user->newPassword = 'local-test-password';
        self::assertTrue(Craft::$app->getElements()->saveElement($user, false, false, false));
        Craft::$app->getUsers()->activateUser($user);
        $permissions = ['accessCp', 'autofill-run', 'autofill-review'];
        $sectionUid = $recipe['entry']->getSection()->uid;
        // Relation candidates only include entries the person can view.
        $permissions[] = 'viewEntries:' . $recipe['relatedSectionUid'];
        $permissions[] = 'viewPeerEntries:' . $recipe['relatedSectionUid'];
        foreach ($canSave ? ['viewEntries', 'saveEntries', 'viewPeerEntries', 'savePeerEntries'] : ['viewEntries', 'viewPeerEntries'] as $prefix) {
            $permissions[] = "$prefix:$sectionUid";
        }
        // Craft caches the list of known permissions; sections created by this test would be dropped as orphans.
        (fn() => [$this->_allPermissions = null, $this->_allPermissionNames = null])->call(Craft::$app->getUserPermissions());
        self::assertTrue(Craft::$app->getUserPermissions()->saveUserPermissions((int)$user->id, $permissions));
        return Craft::$app->getUsers()->getUserById((int)$user->id);
    }
}
