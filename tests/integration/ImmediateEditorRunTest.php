<?php

declare(strict_types=1);

namespace Tests\integration;

use Closure;
use Codeception\Test\Unit;
use Craft;
use craft\base\Model;
use craft\elements\User;
use craft\fields\PlainText;
use craft\helpers\Json;
use craft\helpers\StringHelper;
use craft\queue\BaseJob;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\jobs\RunWorkflowJob;
use jtdev\craftautofill\models\Automation;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\models\ai\AiGenerationRequest;
use jtdev\craftautofill\records\WorkflowRunRecord;
use jtdev\craftautofill\services\ai\AiProviderInterface;
use jtdev\craftautofill\services\ai\providers\openai\OpenAiProvider;
use jtdev\craftautofill\services\workflows\WorkflowRunService;
use RuntimeException;
use Tests\Support\TestProject;

/**
 * Editor-started runs processed in the editor's request (runEditorRunsImmediately), with the queued job as the fallback.
 * Uses a fixture provider; no AI requests are sent.
 */
final class ImmediateEditorRunTest extends Unit
{
    private bool $settingBefore = true;

    protected function _before(): void
    {
        $this->settingBefore = AutofillPlugin::getInstance()->getSettings()->runEditorRunsImmediately;
    }

    protected function _after(): void
    {
        AutofillPlugin::getInstance()->getSettings()->runEditorRunsImmediately = $this->settingBefore;
    }

    private function scenario(Closure $check): void
    {
        $fixture = TestProject::create(new PlainText(['name' => 'Immediate target', 'handle' => 'immediateTarget']));
        $plugin = AutofillPlugin::getInstance();
        $actor = User::find()->admin()->one();
        $before = $plugin->getSettings()->modelConfigs;
        $provider = new ImmediateFixtureProvider();
        $plugin->getSettings()->modelConfigs = [['uid' => 'immediate-model', 'provider' => 'openai', 'modelId' => 'fixture', 'apiKeyEnv' => '$OPENAI_API_KEY', 'enabled' => true]];
        $plugin->getAiService()->registerProvider($provider);
        $workflow = new Workflow([
            'handle' => 'immediate-' . strtolower(StringHelper::randomString(6)), 'name' => 'Immediate workflow', 'ownerId' => (int)$actor->id,
            'entryTypeUid' => (string)$fixture['entry']->getType()->uid, 'modelConfigUid' => 'immediate-model',
            'rows' => [['targetFieldUid' => $fixture['targetUid'], 'requiresApproval' => true, 'includeCurrentFieldValue' => false, 'prompt' => 'Generate a value.']],
        ]);
        self::assertTrue($plugin->getWorkflowService()->saveWorkflow($workflow));
        try { $check($plugin->getWorkflowRunService(), $workflow, $fixture, $actor, $provider); }
        finally {
            $plugin->getSettings()->modelConfigs = $before;
            $plugin->getAiService()->registerProvider(new OpenAiProvider());
        }
    }

    /** @return array<int, array{id:int,delay:int,priority:int}> Queue rows holding a RunWorkflowJob for this run. */
    private function jobsFor(int $runId): array
    {
        $rows = [];
        foreach ((new \craft\db\Query())->from('{{%queue}}')->all() as $row) {
            $job = @unserialize(is_resource($row['job']) ? stream_get_contents($row['job']) : (string)$row['job']);
            if ($job instanceof RunWorkflowJob && $job->runId === $runId) {
                $rows[] = ['id' => (int)$row['id'], 'delay' => (int)$row['delay'], 'priority' => (int)$row['priority']];
            }
        }
        return $rows;
    }

    private function work(int $runId): void
    {
        // What a queue worker does when it reserves the run's job.
        (new RunWorkflowJob(['runId' => $runId]))->execute(Craft::$app->getQueue());
    }

    private function holdLock(int $runId, Closure $whileHeld): void
    {
        $mutex = Craft::$app->getMutex();
        self::assertTrue($mutex->acquire('autofill:process:' . $runId, 0));
        try { $whileHeld(); } finally { $mutex->release('autofill:process:' . $runId); }
    }

    private function editor(array $fixture): User
    {
        $suffix = substr(str_replace('-', '', StringHelper::UUID()), 0, 10);
        $user = new User(['username' => 'immediate-' . $suffix, 'email' => 'immediate-' . $suffix . '@example.test', 'enabled' => true]);
        $user->newPassword = 'local-test-password';
        self::assertTrue(Craft::$app->getElements()->saveElement($user, false, false, false));
        Craft::$app->getUsers()->activateUser($user);
        $section = $fixture['entry']->getSection();
        $permissions = ['accessCp', 'accessPlugin-autofill', ...array_keys(\jtdev\craftautofill\services\permissions\WorkflowAccess::permissionDefinitions())];
        foreach (['viewEntries', 'saveEntries', 'viewPeerEntries', 'savePeerEntries'] as $prefix) $permissions[] = "$prefix:$section->uid";
        self::assertTrue(Craft::$app->getUserPermissions()->saveUserPermissions((int)$user->id, $permissions));
        return Craft::$app->getUsers()->getUserById((int)$user->id);
    }

    public function testSettingDefaultsToOn(): void
    {
        self::assertTrue((new \jtdev\craftautofill\models\Settings())->runEditorRunsImmediately);
    }

    public function testInlineProcessingCompletesTheRunAndTheLaterQueueJobDoesNothing(): void
    {
        $this->scenario(function(WorkflowRunService $service, $workflow, $fixture, $actor, $provider) {
            $run = $service->start($workflow, $fixture['entry'], $actor);
            self::assertSame('queued', $run->status);
            self::assertCount(1, $this->jobsFor((int)$run->id), 'The job is still queued as the fallback.');

            $processed = $service->processInline((int)$run->id, $actor);
            self::assertSame('ready', $processed->status, (string)$processed->errorMessage);
            self::assertSame(1, $provider->calls);
            $suggestions = $processed->suggestionsJson;

            $this->work((int)$run->id);
            $after = WorkflowRunRecord::findOne($run->id);
            self::assertSame('ready', $after->status);
            self::assertSame($suggestions, $after->suggestionsJson);
            self::assertSame(1, $provider->calls, 'The queued job must not request the model again.');
            self::assertCount(1, $this->jobsFor((int)$run->id), 'A finished run is not re-queued.');

            // A second inline request for the finished run is also a no-op.
            self::assertSame('ready', $service->processInline((int)$run->id, $actor)->status);
            self::assertSame(1, $provider->calls);
        });
    }

    public function testQueueJobRequeuesInsteadOfDroppingWhileTheLockIsHeld(): void
    {
        $this->scenario(function(WorkflowRunService $service, $workflow, $fixture, $actor, $provider) {
            $run = $service->start($workflow, $fixture['entry'], $actor);
            $first = $this->jobsFor((int)$run->id);
            self::assertCount(1, $first);
            $this->holdLock((int)$run->id, function() use ($run) {
                $this->work((int)$run->id);
            });
            self::assertSame(0, $provider->calls);
            self::assertSame('queued', WorkflowRunRecord::findOne($run->id)->status);
            $jobs = $this->jobsFor((int)$run->id);
            self::assertCount(2, $jobs, 'A follow-up job is pushed.');
            self::assertSame(WorkflowRunService::LOCKED_RECHECK_SECONDS, $jobs[1]['delay']);
            self::assertSame($first[0]['priority'], $jobs[1]['priority'], 'The follow-up keeps the same priority.');

            // The follow-up job finishes the run once the lock is free.
            $this->work((int)$run->id);
            self::assertSame('ready', WorkflowRunRecord::findOne($run->id)->status);
            self::assertSame(1, $provider->calls);
            self::assertCount(2, $this->jobsFor((int)$run->id));
        });
    }

    public function testQueueFinishesARunWhoseInlineRequestDiedBeforeTheModelAnswered(): void
    {
        $this->scenario(function(WorkflowRunService $service, $workflow, $fixture, $actor, $provider) {
            $run = $service->start($workflow, $fixture['entry'], $actor);
            // The inline request took the lock and marked the run running, then PHP hit max_execution_time.
            $this->holdLock((int)$run->id, function() use ($run) {
                $record = WorkflowRunRecord::findOne($run->id);
                $record->status = 'running';
                self::assertTrue($record->save(false));
                $this->work((int)$run->id);
                self::assertCount(2, $this->jobsFor((int)$run->id));
                // The worker re-checks again while the request is still running.
                $this->work((int)$run->id);
                self::assertCount(3, $this->jobsFor((int)$run->id));
            });
            // The request died, releasing the lock. The next re-check finishes the run.
            $this->work((int)$run->id);
            $after = WorkflowRunRecord::findOne($run->id);
            self::assertSame('ready', $after->status, (string)$after->errorMessage);
            self::assertSame(1, $provider->calls);
        });
    }

    public function testQueueResumesFromSavedSuggestionsWithoutASecondModelRequest(): void
    {
        $this->scenario(function(WorkflowRunService $service, $workflow, $fixture, $actor, $provider) {
            $run = $service->start($workflow, $fixture['entry'], $actor);
            // The inline request saved the model's suggestions (as before a repair), then died.
            $this->holdLock((int)$run->id, function() use ($run, $fixture) {
                $record = WorkflowRunRecord::findOne($run->id);
                $record->status = 'running';
                $record->suggestionsJson = Json::encode([[
                    'targetFieldUid' => $fixture['targetUid'], 'fieldHandle' => 'immediateTarget', 'fieldName' => 'immediateTarget',
                    'value' => 'Saved before the request died', 'requiresApproval' => true, 'validationErrors' => [],
                ]]);
                self::assertTrue($record->save(false));
                $this->work((int)$run->id);
            });
            $this->work((int)$run->id);
            $after = WorkflowRunRecord::findOne($run->id);
            self::assertSame('ready', $after->status, (string)$after->errorMessage);
            self::assertSame(0, $provider->calls, 'Saved suggestions are reused.');
            self::assertSame('Saved before the request died', Json::decode($after->suggestionsJson)[0]['value']);
        });
    }

    public function testOnlyTheInitiatorMayProcessARunInline(): void
    {
        $this->scenario(function(WorkflowRunService $service, $workflow, $fixture, $actor, $provider) {
            $workflow->visibility = 'public';
            self::assertTrue(AutofillPlugin::getInstance()->getWorkflowService()->saveWorkflow($workflow));
            $editor = $this->editor($fixture);
            $run = $service->start($workflow, $fixture['entry'], $editor);
            self::assertSame((int)$editor->id, (int)$run->initiatorId);
            foreach ([$actor, $this->editor($fixture)] as $other) {
                try {
                    $service->processInline((int)$run->id, $other);
                    self::fail('A user other than the initiator processed the run.');
                } catch (RuntimeException $error) {
                    self::assertStringContainsString('Only the person who started this run', $error->getMessage());
                }
            }
            try {
                $service->processInline(999999999, $editor);
                self::fail('A missing run was processed.');
            } catch (RuntimeException) {}
            self::assertSame(0, $provider->calls);
            self::assertSame('queued', WorkflowRunRecord::findOne($run->id)->status);

            self::assertSame('ready', $service->processInline((int)$run->id, $editor)->status);
            self::assertSame(1, $provider->calls);
        });
    }

    public function testBulkAndAutomationRunsAreRefusedAndStillProcessedByTheQueue(): void
    {
        $this->scenario(function(WorkflowRunService $service, $workflow, $fixture, $actor, $provider) {
            $bulk = $service->start($workflow, $fixture['entry'], $actor, '', StringHelper::UUID());
            $automation = new Automation(['name' => 'Immediate automation', 'workflowId' => (int)$workflow->id, 'siteIds' => [$fixture['siteId']]]);
            self::assertTrue(AutofillPlugin::getInstance()->getAutomationService()->save($automation, $actor), implode(' ', $automation->getFirstErrors()));
            $automated = $service->start($workflow, $this->secondEntry($fixture), $actor, '', StringHelper::UUID(), automationId: (int)$automation->id);
            foreach ([$bulk, $automated] as $run) {
                self::assertSame('queued', $run->status);
                try {
                    $service->processInline((int)$run->id, $actor);
                    self::fail('A bulk or automation run was processed inline.');
                } catch (RuntimeException $error) {
                    self::assertStringContainsString('processed by the Craft queue', $error->getMessage());
                }
                self::assertSame('queued', WorkflowRunRecord::findOne($run->id)->status);
            }
            self::assertSame(0, $provider->calls);
            foreach ([$bulk, $automated] as $run) {
                self::assertCount(1, $this->jobsFor((int)$run->id));
                $this->work((int)$run->id);
                self::assertSame('ready', WorkflowRunRecord::findOne($run->id)->status);
            }
            self::assertSame(2, $provider->calls);
        });
    }

    public function testSettingOffKeepsTheQueueOnlyPath(): void
    {
        $this->scenario(function(WorkflowRunService $service, $workflow, $fixture, $actor, $provider) {
            AutofillPlugin::getInstance()->getSettings()->runEditorRunsImmediately = false;
            $run = $service->start($workflow, $fixture['entry'], $actor);
            self::assertCount(1, $this->jobsFor((int)$run->id));
            try {
                $service->processInline((int)$run->id, $actor);
                self::fail('The run was processed inline with the setting off.');
            } catch (RuntimeException $error) {
                self::assertStringContainsString('turned off', $error->getMessage());
            }
            self::assertSame(0, $provider->calls);
            // As before this change: a job that finds the lock held exits without re-queueing.
            $this->holdLock((int)$run->id, function() use ($run) {
                $this->work((int)$run->id);
            });
            self::assertCount(1, $this->jobsFor((int)$run->id));
            self::assertSame('queued', WorkflowRunRecord::findOne($run->id)->status);
            $this->work((int)$run->id);
            self::assertSame('ready', WorkflowRunRecord::findOne($run->id)->status);
            self::assertSame(1, $provider->calls);
        });
    }

    public function testEditorConfigOnlyIncludesTheProcessActionWhenTheSettingIsOn(): void
    {
        $this->scenario(function(WorkflowRunService $service, $workflow, $fixture, $actor) {
            $field = $fixture['autofill'];
            $field->workflowHandle = $workflow->handle;
            Craft::$app->getUser()->setIdentity($actor);
            $render = fn() => $field->getInputHtml(null, $fixture['entry']);
            self::assertStringContainsString('workflow-run\/process', $this->configJson($render()));
            AutofillPlugin::getInstance()->getSettings()->runEditorRunsImmediately = false;
            $config = $this->configJson($render());
            self::assertStringContainsString('"processRunActionUrl":null', $config);
        });
    }

    /** Timing evidence: with a busy single-worker queue, the inline run finishes without waiting for queued jobs. */
    public function testInlineRunDoesNotWaitBehindABusyQueue(): void
    {
        $this->scenario(function(WorkflowRunService $service, $workflow, $fixture, $actor, $provider) {
            $provider->delayMicroseconds = 300000;
            $queue = Craft::$app->getQueue();
            $busy = static function() use ($queue): void {
                for ($i = 0; $i < 5; $i++) $queue->push(new ImmediateSlowJob(['seconds' => 1]));
            };

            // Queue only: the editor run waits behind five one-second jobs.
            $busy();
            $queued = $service->start($workflow, $fixture['entry'], $actor);
            $started = microtime(true);
            $queue->run(false);
            $queueSeconds = microtime(true) - $started;
            self::assertSame('ready', WorkflowRunRecord::findOne($queued->id)->status);
            $service->cancel((int)$queued->id, $actor);

            // Immediate: the same busy queue, but the editor's request processes the run.
            $busy();
            $immediate = $service->start($workflow, $fixture['entry'], $actor);
            $started = microtime(true);
            $service->processInline((int)$immediate->id, $actor);
            $inlineSeconds = microtime(true) - $started;
            self::assertSame('ready', WorkflowRunRecord::findOne($immediate->id)->status);
            self::assertGreaterThanOrEqual(5, (int)$queue->getTotalJobs(), 'The slow jobs are still waiting.');
            $queue->run(false);
            self::assertSame(2, $provider->calls, 'The fallback job did not repeat the request.');

            fwrite(STDERR, sprintf("\n[timing] busy queue (5 x 1s jobs ahead, 0.3s fixture model): queue-only run ready after %.2fs; immediate run ready after %.2fs\n", $queueSeconds, $inlineSeconds));
            self::assertLessThan(1.5, $inlineSeconds);
            self::assertGreaterThan(5.0, $queueSeconds);
        });
    }

    private function secondEntry(array $fixture): \craft\elements\Entry
    {
        $source = $fixture['entry'];
        $entry = new \craft\elements\Entry([
            'sectionId' => $source->sectionId, 'typeId' => $source->typeId, 'siteId' => $fixture['siteId'],
            'title' => 'Second immediate entry', 'slug' => 'second-immediate-' . strtolower(StringHelper::randomString(5)),
        ]);
        self::assertTrue(Craft::$app->getElements()->saveElement($entry));
        return $entry;
    }

    private function configJson(string $html): string
    {
        self::assertSame(1, preg_match('/data-autofill-config="([^"]*)"/', $html, $match), 'The editor config is rendered.');
        return html_entity_decode($match[1], ENT_QUOTES);
    }
}

final class ImmediateFixtureProvider implements AiProviderInterface
{
    public int $calls = 0;
    public int $delayMicroseconds = 0;
    public function getProviderKey(): string { return 'openai'; }
    public function generate(AiGenerationRequest $request, Model $providerConfig): array
    {
        $this->calls++;
        if ($this->delayMicroseconds > 0) usleep($this->delayMicroseconds);
        return ['output_text' => '{"suggestions":[{"fieldName":"immediateTarget","value":"Immediate fixture value"}]}'];
    }
}

final class ImmediateSlowJob extends BaseJob
{
    public int $seconds = 1;
    public function execute($queue): void { sleep($this->seconds); }
    protected function defaultDescription(): ?string { return 'Slow unrelated job'; }
}
