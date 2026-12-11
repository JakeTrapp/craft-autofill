<?php

declare(strict_types=1);

namespace Tests\integration;

use Codeception\Test\Unit;
use Craft;
use craft\db\Query;
use craft\db\Table;
use craft\elements\User;
use craft\fields\PlainText;
use craft\helpers\StringHelper;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\controllers\WorkflowRunController;
use jtdev\craftautofill\jobs\PrepareBulkRunsJob;
use jtdev\craftautofill\models\Automation;
use jtdev\craftautofill\models\Settings;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\records\WorkflowRunRecord;
use Tests\Support\TestProject;
use yii\queue\PushEvent;
use yii\queue\Queue;

/**
 * Editor runs are pushed ahead of background queue work; bulk, automation and agent runs keep Craft's default.
 * Each push is checked both on the push event and in Craft's queue table.
 */
final class QueuePriorityTest extends Unit
{
    /** Craft's default job priority, stored when a job is pushed without one. */
    private const CRAFT_DEFAULT = 1024;

    private User $admin;
    private ?int $previousPriority;
    /** @var list<array{job:string, priority:?int, stored:int}> */
    private array $pushes = [];
    private ?\Closure $listener = null;

    protected function _before(): void
    {
        $admin = User::find()->admin()->status(null)->one();
        self::assertInstanceOf(User::class, $admin);
        $this->admin = $admin;
        Craft::$app->getUser()->setIdentity($admin);
        $this->previousPriority = AutofillPlugin::getInstance()->getSettings()->queuePriority;
        $this->listener = function(PushEvent $event): void {
            $stored = (new Query())->select(['priority'])->from(Table::QUEUE)->where(['id' => $event->id])->scalar();
            $this->pushes[] = ['job' => (new \ReflectionClass($event->job))->getShortName(), 'priority' => $event->priority, 'stored' => (int)$stored];
        };
        Craft::$app->getQueue()->on(Queue::EVENT_AFTER_PUSH, $this->listener);
    }

    protected function _after(): void
    {
        Craft::$app->getQueue()->off(Queue::EVENT_AFTER_PUSH, $this->listener);
        AutofillPlugin::getInstance()->getSettings()->queuePriority = $this->previousPriority;
        unset($_SERVER['REQUEST_METHOD']);
    }

    public function testDefaultIsAheadOfBlitzRefreshJobs(): void
    {
        self::assertSame(5, Settings::DEFAULT_QUEUE_PRIORITY);
        self::assertSame(5, (new Settings())->getEditorQueuePriority());
        self::assertLessThan(10, Settings::DEFAULT_QUEUE_PRIORITY, 'Blitz pushes refresh cache jobs at priority 10.');
    }

    public function testEditorStartUsesTheDefaultPriority(): void
    {
        [$fixture, $workflow] = $this->project('priorityDefaultTarget');
        $this->service()->start($workflow, $fixture['entry'], $this->admin, editorRun: true);
        self::assertSame([['job' => 'RunWorkflowJob', 'priority' => 5, 'stored' => 5]], $this->pushes);
        $this->report('editor start, default');
    }

    public function testEditorStartUsesTheConfiguredOverride(): void
    {
        AutofillPlugin::getInstance()->getSettings()->queuePriority = 200;
        [$fixture, $workflow] = $this->project('priorityOverrideTarget');
        $this->service()->start($workflow, $fixture['entry'], $this->admin, editorRun: true);
        self::assertSame([['job' => 'RunWorkflowJob', 'priority' => 200, 'stored' => 200]], $this->pushes);
        $this->report('editor start, queuePriority=200');
    }

    public function testNullOverrideUsesCraftsDefault(): void
    {
        AutofillPlugin::getInstance()->getSettings()->queuePriority = null;
        [$fixture, $workflow] = $this->project('priorityNullTarget');
        $this->service()->start($workflow, $fixture['entry'], $this->admin, editorRun: true);
        self::assertSame([['job' => 'RunWorkflowJob', 'priority' => null, 'stored' => self::CRAFT_DEFAULT]], $this->pushes);
        $this->report('editor start, queuePriority=null');
    }

    public function testOutOfRangeOverrideIsClampedAtRunTime(): void
    {
        $settings = AutofillPlugin::getInstance()->getSettings();
        $settings->queuePriority = 5000;
        self::assertSame(Settings::MAX_QUEUE_PRIORITY, $settings->getEditorQueuePriority());
        $settings->queuePriority = -3;
        self::assertSame(Settings::MIN_QUEUE_PRIORITY, $settings->getEditorQueuePriority());
    }

    public function testEditorControllerStartAndRegenerateUseTheEditorPriority(): void
    {
        foreach ([[Settings::DEFAULT_QUEUE_PRIORITY, 5, 'default'], [300, 300, 'queuePriority=300']] as [$configured, $expected, $label]) {
            AutofillPlugin::getInstance()->getSettings()->queuePriority = $configured;
            $this->pushes = [];
            [$fixture, $workflow] = $this->project('priorityController' . StringHelper::randomString(6));

            $started = $this->postToController('start', [
                'workflowHandle' => $workflow->handle, 'elementId' => (int)$fixture['entry']->id, 'siteId' => (int)$fixture['siteId'],
            ]);
            self::assertTrue($started['success'] ?? false, json_encode($started));
            self::assertSame([['job' => 'RunWorkflowJob', 'priority' => $expected, 'stored' => $expected]], $this->pushes);
            $this->report("editor controller start, $label");

            $runId = (int)$started['run']['id'];
            WorkflowRunRecord::updateAll(['status' => 'failed', 'errorMessage' => 'Fixture failure'], ['id' => $runId]);
            $this->pushes = [];
            $regenerated = $this->postToController('regenerate', ['runId' => $runId]);
            self::assertTrue($regenerated['success'] ?? false, json_encode($regenerated));
            self::assertNotSame($runId, (int)$regenerated['run']['id']);
            self::assertSame([['job' => 'RunWorkflowJob', 'priority' => $expected, 'stored' => $expected]], $this->pushes);
            $this->report("editor controller regenerate, $label");
        }
    }

    public function testBulkRunsKeepCraftsDefaultPriority(): void
    {
        foreach ([[Settings::DEFAULT_QUEUE_PRIORITY, 'default'], [300, 'queuePriority=300']] as [$configured, $label]) {
            AutofillPlugin::getInstance()->getSettings()->queuePriority = $configured;
            $this->pushes = [];
            [$fixture, $workflow] = $this->project('priorityBulk' . StringHelper::randomString(6));
            $job = new PrepareBulkRunsJob([
                'workflowId' => (int)$workflow->id, 'elementIds' => [(int)$fixture['entry']->id], 'siteId' => (int)$fixture['siteId'],
                'actorId' => (int)$this->admin->id, 'batchUid' => StringHelper::UUID(),
            ]);
            // The control panel bulk action pushes this job the same way.
            Craft::$app->getQueue()->push($job);
            $job->execute(Craft::$app->getQueue());
            self::assertSame([
                ['job' => 'PrepareBulkRunsJob', 'priority' => null, 'stored' => self::CRAFT_DEFAULT],
                ['job' => 'RunWorkflowJob', 'priority' => null, 'stored' => self::CRAFT_DEFAULT],
            ], $this->pushes);
            $this->report("bulk, $label");
        }
    }

    public function testAutomationRunsKeepCraftsDefaultPriority(): void
    {
        foreach ([[Settings::DEFAULT_QUEUE_PRIORITY, 'default'], [300, 'queuePriority=300']] as [$configured, $label]) {
            AutofillPlugin::getInstance()->getSettings()->queuePriority = $configured;
            $this->pushes = [];
            [$fixture, $workflow] = $this->project('priorityAutomation' . StringHelper::randomString(6));
            $automations = AutofillPlugin::getInstance()->getAutomationService();
            $automation = new Automation(['name' => 'Priority automation', 'workflowId' => (int)$workflow->id, 'siteIds' => [$fixture['siteId']]]);
            self::assertTrue($automations->save($automation, $this->admin), implode(' ', $automation->getFirstErrors()));
            $automations->queueRun((int)$automation->id, $this->admin);
            self::assertSame(['started' => 1, 'skipped' => 0, 'failed' => 0], $automations->run((int)$automation->id, 'manual'));
            self::assertSame([
                ['job' => 'RunAutomationJob', 'priority' => null, 'stored' => self::CRAFT_DEFAULT],
                ['job' => 'RunWorkflowJob', 'priority' => null, 'stored' => self::CRAFT_DEFAULT],
            ], $this->pushes);
            $this->report("automation, $label");
        }
    }

    public function testRunsNotStartedFromTheEditorKeepCraftsDefaultPriority(): void
    {
        [$fixture, $workflow] = $this->project('priorityAgentTarget');
        $this->service()->start($workflow, $fixture['entry'], $this->admin);
        self::assertSame([['job' => 'RunWorkflowJob', 'priority' => null, 'stored' => self::CRAFT_DEFAULT]], $this->pushes);
        $this->report('start() without editorRun (agent/API), default');
    }

    private function postToController(string $action, array $body): array
    {
        $request = Craft::$app->getRequest();
        $request->setIsCpRequest(true);
        $_SERVER['REQUEST_METHOD'] = 'POST';
        $request->setAcceptableContentTypes(['application/json' => ['q' => 1]]);
        $request->setBodyParams($body);
        $controller = new WorkflowRunController('workflow-run', AutofillPlugin::getInstance());
        $response = $action === 'start' ? $controller->actionStart() : $controller->actionRegenerate();
        return is_array($response->data) ? $response->data : [];
    }

    private function report(string $label): void
    {
        foreach ($this->pushes as $push) {
            fwrite(STDERR, sprintf("[queue-priority] %-48s %-20s pushed=%-5s stored=%d\n", $label, $push['job'], var_export($push['priority'], true), $push['stored']));
        }
    }

    private function service(): \jtdev\craftautofill\services\workflows\WorkflowRunService
    {
        return AutofillPlugin::getInstance()->getWorkflowRunService();
    }

    /** @return array{0:array,1:Workflow} */
    private function project(string $handle): array
    {
        $fixture = TestProject::create(new PlainText(['name' => 'Priority target', 'handle' => $handle]));
        $workflow = new Workflow([
            'handle' => 'priority-' . strtolower(StringHelper::randomString(8)),
            'name' => 'Priority workflow',
            'ownerId' => (int)$this->admin->id,
            'scope' => 'entry',
            'entryTypeUid' => (string)$fixture['entry']->getType()->uid,
            'contextRows' => [['fieldUid' => '__native__:title', 'enabled' => true]],
            'rows' => [['targetFieldUid' => $fixture['targetUid'], 'requiresApproval' => true, 'prompt' => 'Write a value.']],
        ]);
        self::assertTrue(AutofillPlugin::getInstance()->getWorkflowService()->saveWorkflow($workflow), implode(' ', $workflow->getFirstErrors()));
        $this->pushes = [];
        return [$fixture, $workflow];
    }
}
