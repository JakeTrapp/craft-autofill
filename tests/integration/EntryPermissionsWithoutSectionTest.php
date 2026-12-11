<?php

declare(strict_types=1);

namespace Tests\integration;

use Closure;
use Codeception\Test\Unit;
use Craft;
use craft\base\Model;
use craft\elements\User;
use craft\fields\PlainText;
use craft\helpers\StringHelper;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\controllers\AutomationsController;
use jtdev\craftautofill\controllers\BulkController;
use jtdev\craftautofill\controllers\FieldSettingsController;
use jtdev\craftautofill\controllers\InboxController;
use jtdev\craftautofill\controllers\PromptPreviewController;
use jtdev\craftautofill\controllers\ResponsePreviewController;
use jtdev\craftautofill\controllers\WorkflowRunController;
use jtdev\craftautofill\controllers\WorkflowsController;
use jtdev\craftautofill\models\ai\AiGenerationRequest;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\records\WorkflowRunRecord;
use jtdev\craftautofill\services\ai\AiProviderInterface;
use jtdev\craftautofill\services\ai\providers\openai\OpenAiProvider;
use Tests\Support\TestProject;
use yii\web\ForbiddenHttpException;

/**
 * Run and review permissions work on entries without "Access Autofill"; everything in the section still needs it.
 * The deterministic provider below answers every run, so nothing reaches an AI service.
 */
final class EntryPermissionsWithoutSectionTest extends Unit
{
    private const SECTION_CAPS = ['view', 'viewOthers', 'create', 'edit', 'editOthers', 'delete', 'deleteOthers', 'bulk', 'automatic', 'automations', 'automationsOthers'];

    private ?User $previousIdentity = null;

    protected function _before(): void
    {
        $this->previousIdentity = Craft::$app->getUser()->getIdentity();
    }

    protected function _after(): void
    {
        Craft::$app->getUser()->setIdentity($this->previousIdentity);
        Craft::$app->getRequest()->setIsCpRequest(null);
        unset($_SERVER['REQUEST_METHOD']);
    }

    private function scenario(Closure $check, string $visibility = 'public'): void
    {
        $handle = 'entryPermissionTarget' . substr(str_replace('-', '', StringHelper::UUID()), 0, 8);
        $fixture = TestProject::create(new PlainText(['name' => 'Entry permission target', 'handle' => $handle]));
        $fixture['handle'] = $handle;
        $plugin = AutofillPlugin::getInstance();
        $admin = User::find()->admin()->one();
        Craft::$app->getUser()->setIdentity($this->previousIdentity);
        $before = $plugin->getSettings()->modelConfigs;
        $plugin->getSettings()->modelConfigs = [['uid' => 'entry-permission-model', 'provider' => 'openai', 'modelId' => 'fixture', 'apiKeyEnv' => '$OPENAI_API_KEY', 'enabled' => true]];
        $plugin->getAiService()->registerProvider(new EntryPermissionFixtureProvider($handle));
        $workflow = new Workflow([
            'handle' => 'entry-permission-' . substr(str_replace('-', '', StringHelper::UUID()), 0, 8), 'name' => 'Entry permission workflow',
            'ownerId' => (int)$admin->id, 'visibility' => $visibility, 'showOnSidebar' => true,
            'entryTypeUid' => (string)$fixture['entry']->getType()->uid, 'modelConfigUid' => 'entry-permission-model',
            'rows' => [['targetFieldUid' => $fixture['targetUid'], 'requiresApproval' => true, 'includeCurrentFieldValue' => false, 'prompt' => 'Generate a value.']],
        ]);
        self::assertTrue($plugin->getWorkflowService()->saveWorkflow($workflow), implode(' ', $workflow->getFirstErrors()));
        try {
            $check($plugin, $workflow, $fixture, $admin);
        } finally {
            $plugin->getSettings()->modelConfigs = $before;
            $plugin->getAiService()->registerProvider(new OpenAiProvider());
        }
    }

    /** @param list<string> $caps Autofill capabilities without the "autofill-" prefix. */
    private function editor(array $fixture, bool $section, array $caps, bool $canSave = true): User
    {
        $suffix = substr(str_replace('-', '', StringHelper::UUID()), 0, 10);
        $user = new User(['username' => 'entry-perm-' . $suffix, 'email' => 'entry-perm-' . $suffix . '@example.test', 'enabled' => true]);
        $user->newPassword = 'local-test-password';
        self::assertTrue(Craft::$app->getElements()->saveElement($user, false, false, false));
        Craft::$app->getUsers()->activateUser($user);
        $sectionUid = $fixture['entry']->getSection()->uid;
        $permissions = ['accessCp', "viewEntries:$sectionUid", "viewPeerEntries:$sectionUid"];
        if ($canSave) {
            array_push($permissions, "saveEntries:$sectionUid", "savePeerEntries:$sectionUid");
        }
        if ($section) $permissions[] = 'accessPlugin-autofill';
        foreach ($caps as $cap) $permissions[] = 'autofill-' . $cap;
        // Craft caches the list of known permissions; sections created by this test would be dropped as orphans.
        (fn() => [$this->_allPermissions = null, $this->_allPermissionNames = null])->call(Craft::$app->getUserPermissions());
        self::assertTrue(Craft::$app->getUserPermissions()->saveUserPermissions((int)$user->id, $permissions));
        $saved = Craft::$app->getUserPermissions()->getPermissionsByUserId((int)$user->id);
        self::assertContains(strtolower("viewentries:$sectionUid"), $saved);
        return Craft::$app->getUsers()->getUserById((int)$user->id);
    }

    private function actAs(User $user, array $body = []): void
    {
        Craft::$app->getUser()->setIdentity($user);
        $request = Craft::$app->getRequest();
        $request->setIsCpRequest(true);
        $_SERVER['REQUEST_METHOD'] = 'POST';
        $request->setAcceptableContentTypes(['application/json' => ['q' => 1]]);
        $request->setBodyParams($body);
    }

    /** @return array{forbidden: bool, data: array} */
    private function callRun(string $action, User $user, array $body = []): array
    {
        $this->actAs($user, $body);
        $controller = new WorkflowRunController('workflow-run', AutofillPlugin::getInstance());
        try {
            $response = $controller->{'action' . ucfirst($action)}();
            return ['forbidden' => false, 'data' => (array)$response->data];
        } catch (ForbiddenHttpException) {
            return ['forbidden' => true, 'data' => []];
        }
    }

    private function readyRun(AutofillPlugin $plugin, Workflow $workflow, array $fixture, User $initiator): WorkflowRunRecord
    {
        $service = $plugin->getWorkflowRunService();
        $run = $service->start($workflow, $fixture['entry'], $initiator);
        $service->process((int)$run->id);
        $run = WorkflowRunRecord::findOne($run->id);
        self::assertSame('ready', $run->status, (string)$run->errorMessage);
        return $run;
    }

    private function sidebarHtml(User $user, array $fixture): string
    {
        Craft::$app->getUser()->setIdentity($user);
        Craft::$app->getRequest()->setIsCpRequest(true);
        Craft::$app->getView()->setTemplateMode('cp');
        $entry = TestProject::reloadEntry($fixture['entry']);
        return $entry->getSidebarHtml(false);
    }

    /** Section access on/off × run/review/reviewOthers. Codeception here doesn't run PHPUnit data providers, so loop. */
    public function testEntryActionsFollowRunAndReviewPermissionsWithOrWithoutSectionAccess(): void
    {
        foreach ([true, false] as $section) {
            foreach ([[], ['run'], ['review'], ['run', 'review'], ['review', 'reviewOthers'], ['run', 'review', 'reviewOthers']] as $caps) {
                $this->checkCombination($section, $caps);
                codecept_debug(sprintf('%s + %s: ok', $section ? 'section' : 'no section', $caps === [] ? 'nothing' : implode('/', $caps)));
            }
        }
    }

    private function checkCombination(bool $section, array $caps): void
    {
        $label = ($section ? 'section' : 'no section') . ' + ' . ($caps === [] ? 'nothing' : implode('/', $caps)) . ': ';
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, array $fixture, User $admin) use ($section, $caps, $label) {
            $canRun = in_array('run', $caps, true);
            $canReview = in_array('review', $caps, true);
            // "Run workflows" alone reviews and applies the editor's own results.
            $canReviewOwn = $canRun || $canReview;
            $canReviewOthers = $canReview && in_array('reviewOthers', $caps, true);
            $editor = $this->editor($fixture, $section, $caps);
            $entryBody = ['workflowHandle' => $workflow->handle, 'elementId' => (int)$fixture['entry']->id, 'siteId' => $fixture['siteId']];

            // The launcher appears in the sidebar only for users who can run the workflow.
            $html = $this->sidebarHtml($editor, $fixture);
            self::assertSame($canRun, str_contains($html, 'Entry permission workflow'), $label . 'sidebar launcher');

            // Someone with no Autofill permissions at all is refused before the run service is reached.
            $noAccess = !$section && $caps === [];
            $notifications = $this->callRun('notifications', $editor);
            self::assertSame($noAccess, $notifications['forbidden'], $label . 'notifications');

            $start = $this->callRun('start', $editor, $entryBody);
            self::assertSame($noAccess, $start['forbidden'], $label . 'start refused at the door');
            if (!$noAccess) self::assertSame($canRun, $start['data']['success'], $label . 'start: ' . ($start['data']['error'] ?? ''));

            if ($canRun) {
                $ownRunId = (int)$start['data']['run']['id'];
                $plugin->getWorkflowRunService()->process($ownRunId);
                $status = $this->callRun('status', $editor, ['runId' => $ownRunId]);
                self::assertTrue($status['data']['success'], $label . 'own status: ' . ($status['data']['error'] ?? ''));
                self::assertSame('ready', $status['data']['run']['status']);
                self::assertSame($canReviewOwn, $status['data']['run']['canReview'], $label . 'own canReview');
                $current = $this->callRun('current', $editor, $entryBody);
                self::assertSame($ownRunId, $current['data']['run']['id'] ?? null, $label . 'current returns own run');
                if ($canReviewOwn) {
                    // The toast for editors without the section links back to the entry and opens the review.
                    $state = $this->callRun('notifications', $editor)['data'];
                    self::assertSame($ownRunId, $state['latestId']);
                    self::assertStringContainsString('autofillRun=' . $ownRunId, (string)$state['reviewUrl']);
                }
                $decide = $this->callRun('decide', $editor, ['runId' => $ownRunId, 'index' => 0, 'accept' => true, 'suggestion' => ['targetFieldUid' => $fixture['targetUid'], 'value' => 'Accepted by editor']]);
                self::assertSame($canReviewOwn, $decide['data']['success'], $label . 'decide own: ' . ($decide['data']['error'] ?? ''));
                if ($canReviewOwn) {
                    self::assertSame('Accepted by editor', TestProject::reloadEntry($fixture['entry'])->getFieldValue($fixture['handle']));
                }
                // A second own run to regenerate and cancel, since the first one was decided above.
                $second = $this->callRun('start', $editor, $entryBody);
                self::assertTrue($second['data']['success'], $label . 'second start: ' . ($second['data']['error'] ?? ''));
                $plugin->getWorkflowRunService()->process((int)$second['data']['run']['id']);
                $regenerate = $this->callRun('regenerate', $editor, ['runId' => (int)$second['data']['run']['id']]);
                self::assertTrue($regenerate['data']['success'], $label . 'regenerate own: ' . ($regenerate['data']['error'] ?? ''));
                $cancel = $this->callRun('cancel', $editor, ['runId' => (int)$regenerate['data']['run']['id']]);
                self::assertTrue($cancel['data']['success'], $label . 'cancel own: ' . ($cancel['data']['error'] ?? ''));
            }

            // Another user's run on a shared workflow: needs Review + Review others.
            $adminRun = $this->readyRun($plugin, $workflow, $fixture, $admin);
            if (!$noAccess) {
                $status = $this->callRun('status', $editor, ['runId' => (int)$adminRun->id]);
                self::assertSame($canReviewOthers, $status['data']['success'], $label . 'status of another user’s run');
                $decide = $this->callRun('decide', $editor, ['runId' => (int)$adminRun->id, 'index' => 0, 'accept' => false]);
                self::assertSame($canReviewOthers, $decide['data']['success'], $label . 'decide another user’s run: ' . ($decide['data']['error'] ?? ''));
            }
        });
    }

    public function testRunAndReviewDoNotBypassCraftContentPermissions(): void
    {
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, array $fixture) {
            $viewer = $this->editor($fixture, false, ['run', 'review', 'reviewOthers'], canSave: false);
            self::assertStringNotContainsString('Entry permission workflow', $this->sidebarHtml($viewer, $fixture));
            $start = $this->callRun('start', $viewer, ['workflowHandle' => $workflow->handle, 'elementId' => (int)$fixture['entry']->id, 'siteId' => $fixture['siteId']]);
            self::assertFalse($start['data']['success']);
            self::assertStringContainsString('permission', $start['data']['error']);
        });
    }

    public function testPrivateWorkflowsStayWithTheirOwnerWithoutSectionAccess(): void
    {
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, array $fixture, User $admin) {
            $editor = $this->editor($fixture, false, ['run', 'review', 'reviewOthers']);
            self::assertStringNotContainsString('Entry permission workflow', $this->sidebarHtml($editor, $fixture));
            $start = $this->callRun('start', $editor, ['workflowHandle' => $workflow->handle, 'elementId' => (int)$fixture['entry']->id, 'siteId' => $fixture['siteId']]);
            self::assertFalse($start['data']['success']);
            $run = $this->readyRun($plugin, $workflow, $fixture, $admin);
            self::assertFalse($this->callRun('status', $editor, ['runId' => (int)$run->id])['data']['success']);

            // The owner of a private workflow can still run it from the entry without the section.
            $owner = $this->editor($fixture, false, ['run', 'review']);
            $workflow->ownerId = (int)$owner->id;
            Craft::$app->getUser()->setIdentity($admin);
            self::assertTrue($plugin->getWorkflowService()->saveWorkflow($workflow));
            self::assertStringContainsString('Entry permission workflow', $this->sidebarHtml($owner, $fixture));
            $start = $this->callRun('start', $owner, ['workflowHandle' => $workflow->handle, 'elementId' => (int)$fixture['entry']->id, 'siteId' => $fixture['siteId']]);
            self::assertTrue($start['data']['success'], (string)($start['data']['error'] ?? ''));
        }, 'private');
    }

    public function testSidebarHandoffOpensTheRequestedRunForEditorsWithoutSection(): void
    {
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, array $fixture) {
            $editor = $this->editor($fixture, false, ['run', 'review']);
            $run = $this->readyRun($plugin, $workflow, $fixture, $editor);
            Craft::$app->getRequest()->setQueryParams(['autofillRun' => (int)$run->id]);
            try {
                $html = $this->sidebarHtml($editor, $fixture);
            } finally {
                Craft::$app->getRequest()->setQueryParams([]);
            }
            $html = html_entity_decode($html, ENT_QUOTES | ENT_HTML5);
            self::assertStringContainsString('"autoOpenReview":true', $html);
            self::assertStringContainsString('"selectedRunId":' . (int)$run->id . ',', $html);
        });
    }

    /** @return iterable<string, array{class-string, string}> */
    private static function sectionActions(): iterable
    {
        yield 'workflows index' => [WorkflowsController::class, 'actionIndex'];
        yield 'workflow edit' => [WorkflowsController::class, 'actionEdit'];
        yield 'workflow save' => [WorkflowsController::class, 'actionSave'];
        yield 'workflow fields' => [WorkflowsController::class, 'actionFields'];
        yield 'workflow delete' => [WorkflowsController::class, 'actionDelete'];
        yield 'inbox' => [InboxController::class, 'actionIndex'];
        yield 'bulk' => [BulkController::class, 'actionIndex'];
        yield 'bulk queue' => [BulkController::class, 'actionQueue'];
        yield 'automations' => [AutomationsController::class, 'actionIndex'];
        yield 'automation save' => [AutomationsController::class, 'actionSave'];
        yield 'prompt preview' => [PromptPreviewController::class, 'actionBuildPrompt'];
        yield 'prompt preview generate' => [PromptPreviewController::class, 'actionGenerateSuggestions'];
        yield 'response preview' => [ResponsePreviewController::class, 'actionNormalizeResponse'];
        yield 'response preview apply' => [ResponsePreviewController::class, 'actionApplySuggestion'];
        yield 'field settings' => [FieldSettingsController::class, 'actionSupportedFields'];
        yield 'entry prompt preview' => [WorkflowRunController::class, 'actionPreview'];
        yield 'entry response parsing' => [WorkflowRunController::class, 'actionNormalize'];
    }

    public function testSectionPagesStillNeedAccessAutofill(): void
    {
        $fixture = TestProject::create(new PlainText(['name' => 'Section target', 'handle' => 'sectionTarget']));
        // Every Autofill permission except "Access Autofill".
        $editor = $this->editor($fixture, false, ['run', 'review', 'reviewOthers', ...self::SECTION_CAPS]);
        foreach (self::sectionActions() as $name => [$class, $method]) {
            $this->actAs($editor);
            $controller = new $class('autofill', AutofillPlugin::getInstance());
            try {
                $method === 'actionEdit' ? $controller->$method('missing-handle') : $controller->$method();
                self::fail("$name ($class::$method) allowed a user without Access Autofill.");
            } catch (ForbiddenHttpException) {
                codecept_debug("$name: refused");
            }
        }
        // The same actions are not refused for section users at the permission check.
        $sectionUser = $this->editor($fixture, true, ['run', 'review', 'reviewOthers', ...self::SECTION_CAPS]);
        $this->actAs($sectionUser);
        try {
            (new WorkflowsController('autofill', AutofillPlugin::getInstance()))->actionIndex();
        } catch (ForbiddenHttpException) {
            self::fail('A section user was refused the workflows page.');
        } catch (\Throwable) {
            // Rendering the page outside a real request may fail after the permission check; that's fine here.
        }
    }

    public function testLegacyApplyNeedsReviewButNotSectionAccess(): void
    {
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, array $fixture) {
            $body = ['workflowHandle' => $workflow->handle, 'elementId' => (int)$fixture['entry']->id, 'siteId' => $fixture['siteId'],
                'suggestion' => ['targetFieldUid' => $fixture['targetUid'], 'value' => 'Applied directly']];
            self::assertTrue($this->callRun('apply', $this->editor($fixture, false, ['run']), $body)['forbidden']);
            $result = $this->callRun('apply', $this->editor($fixture, false, ['run', 'review']), $body);
            self::assertTrue($result['data']['success'], (string)($result['data']['error'] ?? ''));
        });
    }

    public function testNotificationScriptIsRegisteredForReviewersWithoutSection(): void
    {
        $fixture = TestProject::create(new PlainText(['name' => 'Notice target', 'handle' => 'noticeTarget']));
        $access = AutofillPlugin::getInstance()->getWorkflowAccess();
        $reviewer = $this->editor($fixture, false, ['review']);
        $runner = $this->editor($fixture, false, ['run']);
        self::assertFalse($access->canAccessSection($reviewer));
        self::assertTrue($access->can($reviewer, 'review'));
        self::assertFalse($access->can($runner, 'review'));
        $script = Craft::$app->getView()->renderTemplate('autofill/cp/_notifications.js', ['actorId' => 1, 'isPro' => true, 'hasSection' => false], 'cp');
        self::assertStringContainsString('state.reviewUrl', $script);
        self::assertStringNotContainsString('#nav-autofill', $script);
        $sectionScript = Craft::$app->getView()->renderTemplate('autofill/cp/_notifications.js', ['actorId' => 1, 'isPro' => true, 'hasSection' => true], 'cp');
        self::assertStringContainsString('#nav-autofill', $sectionScript);
        self::assertStringNotContainsString('state.reviewUrl', $sectionScript);
    }

    public function testClosingAReviewMarksTheRunSeenWithoutRemovingItFromTheEntry(): void
    {
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, array $fixture): void {
            $service = $plugin->getWorkflowRunService();
            $editor = $this->editor($fixture, false, ['run', 'review']);
            $run = $this->readyRun($plugin, $workflow, $fixture, $editor);
            $other = $this->readyRun($plugin, $workflow, $fixture, $this->editor($fixture, false, ['run', 'review']));
            self::assertSame(1, $service->notificationState($editor)['count']);

            $result = $this->callRun('seen', $editor, ['runId' => (int)$run->id]);
            self::assertFalse($result['forbidden']);
            self::assertTrue($result['data']['success'], (string)($result['data']['error'] ?? ''));
            $seen = WorkflowRunRecord::findOne($run->id);
            self::assertSame('ready', $seen->status, 'Seen runs keep their pending fields.');
            self::assertNotNull($seen->reviewSeenAt);
            self::assertSame(0, $service->notificationState($editor)['count'], 'Seen runs no longer notify or count in the badge.');
            self::assertNull($service->nextForReview($other, $editor), 'Seen runs leave the review queue.');

            // Still reviewable on the entry, the same way as before.
            $current = $service->current((int)$workflow->id, (int)$fixture['entry']->id, (int)$fixture['entry']->siteId, $editor);
            self::assertSame((int)$run->id, (int)$current->id);
            self::assertTrue($service->payload($current, $editor)['canReview']);

            // Only the first close is recorded.
            $first = $seen->reviewSeenAt;
            sleep(1);
            $this->callRun('seen', $editor, ['runId' => (int)$run->id]);
            self::assertSame($first, WorkflowRunRecord::findOne($run->id)->reviewSeenAt);
        });
    }

    public function testAnyoneWhoCanReviewARunCanMarkItSeen(): void
    {
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, array $fixture): void {
            $initiator = $this->editor($fixture, false, ['run', 'review']);
            $runOnly = $this->editor($fixture, false, ['run']);
            $reviewer = $this->editor($fixture, false, ['run', 'review', 'reviewOthers']);
            $run = $this->readyRun($plugin, $workflow, $fixture, $initiator);

            $refused = $this->callRun('seen', $runOnly, ['runId' => (int)$run->id]);
            self::assertTrue($refused['forbidden'] || ($refused['data']['success'] ?? null) === false);
            self::assertNull(WorkflowRunRecord::findOne($run->id)->reviewSeenAt, 'People who cannot review it cannot hide it.');

            // "Run workflows" alone can review, and so close, the editor's own run.
            $ownRun = $this->readyRun($plugin, $workflow, $fixture, $runOnly);
            $own = $this->callRun('seen', $runOnly, ['runId' => (int)$ownRun->id]);
            self::assertTrue($own['data']['success'] ?? false, (string)($own['data']['error'] ?? ''));
            self::assertNotNull(WorkflowRunRecord::findOne($ownRun->id)->reviewSeenAt);

            $result = $this->callRun('seen', $reviewer, ['runId' => (int)$run->id]);
            self::assertTrue($result['data']['success'], (string)($result['data']['error'] ?? ''));
            self::assertNotNull(WorkflowRunRecord::findOne($run->id)->reviewSeenAt);
            self::assertSame(0, $plugin->getWorkflowRunService()->notificationState($initiator)['count'], 'Seen by anyone means seen for everyone.');
        });
    }

    /** Two reviewers closing at once: the later request must not overwrite the close recorded after it loaded the run. */
    public function testMarkSeenKeepsTheFirstCloseWhenAnotherRequestRecordedItFirst(): void
    {
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, array $fixture): void {
            $editor = $this->editor($fixture, false, ['run']);
            $run = $this->readyRun($plugin, $workflow, $fixture, $editor);
            $first = '2026-01-01 00:00:00';
            $raced = false;
            // As soon as markSeen has loaded the run (reviewSeenAt still NULL), another request records its close.
            $handler = static function(\yii\base\Event $event) use ($run, $first, &$raced): void {
                if ($raced || (int)$event->sender->id !== (int)$run->id) return;
                $raced = true;
                WorkflowRunRecord::updateAll(['reviewSeenAt' => $first], ['id' => $run->id]);
            };
            \yii\base\Event::on(WorkflowRunRecord::class, \yii\db\BaseActiveRecord::EVENT_AFTER_FIND, $handler);
            try {
                $plugin->getWorkflowRunService()->markSeen((int)$run->id, $editor);
            } finally {
                \yii\base\Event::off(WorkflowRunRecord::class, \yii\db\BaseActiveRecord::EVENT_AFTER_FIND, $handler);
            }
            self::assertTrue($raced);
            self::assertSame($first, (string)WorkflowRunRecord::findOne($run->id)->reviewSeenAt);
        });
    }

    public function testSectionlessHandoffLinksStayOnEntries(): void
    {
        $this->scenario(function(AutofillPlugin $plugin, Workflow $workflow, array $fixture): void {
            foreach ([false, true] as $section) {
                $editor = $this->editor($fixture, $section, ['run', 'review']);
                $run = $this->readyRun($plugin, $workflow, $fixture, $editor);
                // A run on the same entry would supersede the first, so the next item is on a copy of the entry.
                $other = Craft::$app->getElements()->duplicateElement($fixture['entry']);
                $next = $this->readyRun($plugin, $workflow, ['entry' => $other] + $fixture, $editor);
                Craft::$app->getRequest()->setQueryParams(['autofillRun' => (int)$run->id]);
                try {
                    $html = html_entity_decode($this->sidebarHtml($editor, $fixture), ENT_QUOTES | ENT_HTML5);
                } finally {
                    Craft::$app->getRequest()->setQueryParams([]);
                }
                self::assertStringContainsString('Review next item', $html);
                if ($section) {
                    self::assertStringContainsString('Back to inbox', $html);
                    self::assertStringContainsString('autofill/inbox/' . (int)$next->id, $html);
                } else {
                    self::assertStringNotContainsString('Back to inbox', $html);
                    self::assertStringNotContainsString('autofill/inbox', $html);
                    self::assertStringContainsString('autofillRun=' . (int)$next->id, $html);
                }
                WorkflowRunRecord::updateAll(['reviewSeenAt' => '2026-01-01 00:00:00'], ['id' => [$run->id, $next->id]]);
            }
        });
    }

    public function testEveryMcpToolStillRequiresAccessAutofill(): void
    {
        $tools = 0;
        foreach ((new \ReflectionClass(\jtdev\craftautofill\mcp\AutofillTools::class))->getMethods(\ReflectionMethod::IS_PUBLIC) as $method) {
            if ($method->getAttributes(\Mcp\Capability\Attribute\McpTool::class) === []) continue;
            $tools++;
            $required = array_map(static fn($attribute) => $attribute->newInstance()->permission ?? $attribute->getArguments()[0] ?? null,
                $method->getAttributes(\craft\mcp\attributes\RequiresPermission::class));
            self::assertContains('accessPlugin-autofill', $required, $method->getName());
        }
        self::assertGreaterThan(10, $tools);
    }
}

final class EntryPermissionFixtureProvider implements AiProviderInterface
{
    public function __construct(private readonly string $fieldName) {}
    public function getProviderKey(): string { return 'openai'; }
    public function generate(AiGenerationRequest $request, Model $providerConfig): array
    {
        return ['output_text' => \craft\helpers\Json::encode(['suggestions' => [['fieldName' => $this->fieldName, 'value' => 'Fixture value']]])];
    }
}
