<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\workflows;

use Craft;
use craft\base\Component;
use craft\base\ElementInterface;
use craft\elements\Asset;
use craft\elements\db\ElementQueryInterface;
use craft\elements\Entry;
use craft\elements\User;
use craft\fields\Assets;
use craft\helpers\Json;
use craft\helpers\Queue;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\jobs\RunWorkflowJob;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\records\WorkflowRunRecord;
use jtdev\craftautofill\services\fields\adapters\SeomaticFieldAdapter;
use RuntimeException;
use Throwable;

/** One durable lifecycle for Lite single runs and Pro batches/inbox. */
class WorkflowRunService extends Component
{
    /** Badge counts stop at this number and display as "10+". */
    public const NOTIFICATION_COUNT_CAP = 10;
    /** Queued runs older than this are treated as lost (for example, the queue was cleared). */
    public const STALE_QUEUED_SECONDS = 86400;

    /**
     * @param bool $deferQueue Leave the generation job unpushed so a caller holding a DB transaction can
     * push it after commit with queue(). Otherwise a non-DB queue could run the job before the row exists.
     * @param bool $editorRun An editor started this run from an entry or asset, so its job goes ahead of background work.
     */
    public function start(Workflow $workflow, ElementInterface $element, User $actor, string $prompt = '', ?string $batchUid = null, ?int $privateOwnerId = null, bool $deferQueue = false, ?int $automationId = null, bool $editorRun = false): WorkflowRunRecord
    {
        $this->failStaleRuns();
        $plugin = AutofillPlugin::getInstance();
        if (!$workflow->showUserPromptInput) $prompt = '';
        if ($workflow->visibility === 'private') {
            $privateOwnerId ??= $workflow->ownerId ?? (int)$actor->id;
            if (!$actor->admin && $privateOwnerId !== ($workflow->ownerId ?? (int)$actor->id)) throw new RuntimeException('The private review audience cannot be changed.');
        } else { $privateOwnerId = null; }
        $plugin->getWorkflowAccess()->assertCanRun($workflow, $element, $actor);
        $plugin->getWorkflowRuntimeService()->assertScope($workflow, $element);
        if ($batchUid !== null && (!$plugin->isProEdition() || !$plugin->getWorkflowAccess()->can($actor, 'bulk'))) {
            throw new RuntimeException('You do not have permission to run bulk Autofill.');
        }
        $lock = 'autofill:start:' . $workflow->id . ':' . $element->id . ':' . $element->siteId;
        if (!Craft::$app->getMutex()->acquire($lock, 5)) throw new RuntimeException('This content is starting another run. Try again.');
        try {
            // Return only runs visible to this actor. Private work never reveals another user's activity.
            $query = WorkflowRunRecord::find()->where([
                'workflowId' => $workflow->id, 'elementId' => $element->id, 'siteId' => $element->siteId,
                'status' => ['queued', 'running', 'ready'],
                'visibility' => $workflow->visibility,
                'privateOwnerId' => $privateOwnerId,
            ])->orderBy(['id' => SORT_DESC]);
            foreach ($query->all() as $existing) {
                if ($this->canView($existing, $actor)) return $existing;
            }
            $definition = $this->definitionForActor($workflow, $element, $actor);
            $run = new WorkflowRunRecord();
            $run->setAttributes([
                'workflowId' => $workflow->id, 'automationId' => $automationId, 'initiatorId' => $actor->id, 'visibility' => $workflow->visibility,
                'privateOwnerId' => $privateOwnerId,
                'elementId' => $element->id, 'elementType' => $element instanceof Asset ? 'asset' : 'entry',
                'siteId' => $element->siteId, 'batchUid' => $batchUid, 'status' => 'queued',
                'definitionJson' => Json::encode($definition->getAttributes()), 'userPrompt' => $prompt,
                'baselineJson' => Json::encode($this->baseline($definition, $element)),
            ], false);
            if (!$run->save()) throw new RuntimeException('The Autofill run could not be saved.');
            $run->wasCreated = true;
            if (!$deferQueue) $this->queue($run, $editorRun);
            return $run;
        } finally {
            Craft::$app->getMutex()->release($lock);
        }
    }

    /**
     * Records a bulk item that couldn't start (for example, missing permission) so it shows under Failed in the inbox
     * instead of disappearing. Repeated attempts for the same batch item are recorded once.
     */
    public function recordFailedStart(Workflow $workflow, ElementInterface $element, User $actor, string $batchUid, string $message, ?int $automationId = null, ?int $privateOwnerId = null): void
    {
        $exists = WorkflowRunRecord::find()->where([
            'batchUid' => $batchUid, 'elementId' => $element->id, 'siteId' => $element->siteId, 'status' => 'failed',
        ])->exists();
        if ($exists) return;
        $privateOwnerId = $workflow->visibility === 'private' ? ($privateOwnerId ?? $workflow->ownerId ?? (int)$actor->id) : null;
        $run = new WorkflowRunRecord();
        $run->setAttributes([
            'workflowId' => $workflow->id, 'automationId' => $automationId, 'initiatorId' => $actor->id, 'visibility' => $workflow->visibility,
            'privateOwnerId' => $privateOwnerId,
            'elementId' => $element->id, 'elementType' => $element instanceof Asset ? 'asset' : 'entry',
            'siteId' => $element->siteId, 'batchUid' => $batchUid, 'status' => 'failed',
            'definitionJson' => Json::encode($workflow->getAttributes()), 'userPrompt' => '',
            'errorMessage' => 'This item could not start: ' . $message,
        ], false);
        $this->saveRun($run);
    }

    /** Seconds a queue job waits before checking again on a run that another request is processing. */
    public const LOCKED_RECHECK_SECONDS = 15;

    /**
     * Pushes the generation job for a run that start() just created. Existing runs are left alone.
     * Editor runs use the `queuePriority` setting; bulk, automation and agent runs keep Craft's default priority.
     * Priority only orders waiting jobs: a job a worker has already started still finishes first.
     */
    public function queue(WorkflowRunRecord $run, bool $editorRun = false): void
    {
        if (!$run->wasCreated || $run->status !== 'queued') return;
        try {
            $priority = $editorRun ? AutofillPlugin::getInstance()->getSettings()->getEditorQueuePriority() : null;
            $this->pushJob((int)$run->id, $priority);
            $run->wasCreated = false;
        } catch (Throwable $error) {
            $run->status = 'failed';
            $run->errorMessage = 'The run could not be queued: ' . $error->getMessage();
            $this->saveRun($run);
            throw $error;
        }
    }

    /**
     * Called by the queue job when another request (normally the editor's inline request) holds the run's lock.
     * The job checks again later until the run finishes, so a request that dies mid-run is finished by the queue
     * instead of waiting for the stale-run sweep. process() resumes from saved suggestions, so a run whose model
     * response was already saved isn't requested again.
     *
     * @return bool Whether a follow-up job was pushed.
     */
    public function recheckLater(int $id, ?int $priority = null): bool
    {
        if (!AutofillPlugin::getInstance()->getSettings()->runEditorRunsImmediately) return false;
        $status = WorkflowRunRecord::find()->select('status')->where(['id' => $id])->scalar();
        if (!in_array($status, ['queued', 'running'], true)) return false;
        $this->pushJob($id, $priority, self::LOCKED_RECHECK_SECONDS);
        return true;
    }

    /**
     * Processes a single editor-started run in the current web request, so the editor gets results without waiting
     * behind other queue work. The queued job stays as the fallback. Only the run's initiator may do this, only for a
     * run that is still queued, and never for bulk or automation runs.
     */
    public function processInline(int $id, User $actor): WorkflowRunRecord
    {
        if (!AutofillPlugin::getInstance()->getSettings()->runEditorRunsImmediately) {
            throw new RuntimeException('Immediate runs are turned off. The Craft queue will process this run.');
        }
        $run = WorkflowRunRecord::findOne($id);
        if (!$run || (int)$run->initiatorId !== (int)$actor->id) throw new RuntimeException('Only the person who started this run can process it.');
        if ($run->batchUid !== null || $run->automationId !== null) throw new RuntimeException('Bulk and automation runs are processed by the Craft queue.');
        if ($run->status !== 'queued') return $run;
        $this->process($id);
        return WorkflowRunRecord::findOne($id) ?? $run;
    }

    /** One place to push generation jobs, so first runs and lock re-checks share the same queue settings. */
    private function pushJob(int $runId, ?int $priority = null, ?int $delay = null): void
    {
        // Craft's helper falls back to a plain push on queue drivers that don't support priority or delay.
        Queue::push(new RunWorkflowJob(['runId' => $runId, 'priority' => $priority]), $priority, $delay ?: null);
    }

    /**
     * Fails runs whose worker died or timed out, so they stop blocking new runs and workflow edits.
     * A running run that has not been touched for longer than the job time limit can no longer finish.
     */
    public function failStaleRuns(): int
    {
        if (!Craft::$app->getDb()->tableExists(WorkflowRunRecord::tableName())) return 0;
        $now = new \DateTimeImmutable();
        $runningCutoff = $now->modify('-' . (RunWorkflowJob::ttrSeconds() + 120) . ' seconds');
        $queuedCutoff = $now->modify('-' . self::STALE_QUEUED_SECONDS . ' seconds');
        $failed = 0;
        foreach ([
            ['running', $runningCutoff, 'Generation stopped before it finished. The request may have timed out or the queue worker was interrupted. Regenerate to try again.'],
            ['queued', $queuedCutoff, 'This run waited in the queue for over 24 hours and was never started. Regenerate to try again.'],
        ] as [$status, $cutoff, $message]) {
            $failed += Craft::$app->getDb()->createCommand()->update(WorkflowRunRecord::tableName(), [
                'status' => 'failed',
                'errorMessage' => $message,
                'dateUpdated' => \craft\helpers\Db::prepareDateForDb($now),
            ], ['and', ['status' => $status], ['<', 'dateUpdated', \craft\helpers\Db::prepareDateForDb($cutoff)]], [], false)->execute();
        }
        return $failed;
    }

    /** Lookup is based on the run, so archived/private definitions cannot strand public results. */
    public function current(int $workflowId, int $elementId, ?int $siteId, User $actor): ?WorkflowRunRecord
    {
        $this->failStaleRuns();
        $query = WorkflowRunRecord::find()->where([
            'workflowId' => $workflowId, 'elementId' => $elementId, 'status' => ['queued', 'running', 'ready', 'failed'],
        ]);
        if ($siteId !== null) $query->andWhere(['siteId' => $siteId]);
        foreach ($query->orderBy(['id' => SORT_DESC])->each() as $run) {
            if ($this->canView($run, $actor)) return $run;
        }
        return null;
    }

    public function pendingForElement(int $elementId, int $siteId, User $actor): array
    {
        $result = [];
        foreach (WorkflowRunRecord::find()->where(['elementId' => $elementId, 'siteId' => $siteId, 'status' => ['queued', 'running', 'ready', 'failed']])->orderBy(['id' => SORT_DESC])->each() as $run) {
            if ($this->canView($run, $actor)) $result[] = $run;
        }
        return $result;
    }

    public function actionableCount(User $actor): int
    {
        return $this->notificationState($actor)['count'];
    }

    public function nextForReview(WorkflowRunRecord $run, User $actor): ?WorkflowRunRecord
    {
        $query = WorkflowRunRecord::find()->where(['status' => 'ready', 'reviewSeenAt' => null])
            ->andWhere(['not', ['id' => $run->id]])->orderBy(['id' => SORT_ASC]);
        if ($run->batchUid) $query->orderBy([new \yii\db\Expression('CASE WHEN [[batchUid]] = :batch THEN 0 ELSE 1 END', [':batch' => $run->batchUid]), 'id' => SORT_ASC]);
        foreach ($query->each() as $candidate) {
            if ($this->isActionable($candidate, $actor)) return $candidate;
        }
        return null;
    }

    /**
     * Counts stop at NOTIFICATION_COUNT_CAP so a large batch doesn't make every CP page check every run.
     * reviewUrl reopens the newest actionable run on its entry or asset, for editors without the Autofill section.
     * @return array{count:int,capped:bool,label:string,latestId:int,reviewUrl:?string}
     */
    public function notificationState(User $actor): array
    {
        $empty = ['count' => 0, 'capped' => false, 'label' => '', 'latestId' => 0, 'reviewUrl' => null];
        if (!Craft::$app->getDb()->tableExists(WorkflowRunRecord::tableName())) return $empty;
        $access = AutofillPlugin::getInstance()->getWorkflowAccess();
        // Only people who can review a run (own runs: Run or Review) can act on it, so skip the scan for everyone else.
        if (!$access->can($actor, 'review') && !$access->can($actor, 'run')) return $empty;
        $count = 0;
        $latestId = 0;
        $latest = null;
        // Runs whose review was opened and closed stay reviewable on their entry, but no longer notify.
        $query = WorkflowRunRecord::find()->where(['status' => 'ready', 'reviewSeenAt' => null])->orderBy(['id' => SORT_DESC]);
        if (!$actor->admin) {
            $audience = ['or', ['initiatorId' => $actor->id], ['privateOwnerId' => $actor->id]];
            if ($access->can($actor, 'reviewOthers')) $audience[] = ['visibility' => 'public'];
            $query->andWhere($audience);
        }
        /** @var WorkflowRunRecord $run */
        foreach ($query->each(25) as $run) {
            if (!$this->isActionable($run, $actor)) continue;
            if ((int)$run->id > $latestId) $latest = $run;
            $latestId = max($latestId, (int)$run->id);
            if (++$count >= self::NOTIFICATION_COUNT_CAP) break;
        }
        $capped = $count >= self::NOTIFICATION_COUNT_CAP;
        $label = $count === 0 ? '' : ($capped ? self::NOTIFICATION_COUNT_CAP . '+' : (string)$count);
        $reviewUrl = $latest !== null ? $this->entryReviewUrl($latest) : null;
        return compact('count', 'capped', 'label', 'latestId', 'reviewUrl');
    }

    /**
     * Where this person reviews a run: the inbox for Autofill section users, otherwise the run's entry or asset,
     * which opens the review automatically.
     */
    public function reviewUrl(WorkflowRunRecord $run, User $actor): ?string
    {
        return AutofillPlugin::getInstance()->getWorkflowAccess()->canAccessSection($actor)
            ? \craft\helpers\UrlHelper::cpUrl('autofill/inbox/' . $run->id)
            : $this->entryReviewUrl($run);
    }

    private function entryReviewUrl(WorkflowRunRecord $run): ?string
    {
        try {
            $editUrl = $this->element($run)->getCpEditUrl();
            return $editUrl ? \craft\helpers\UrlHelper::urlWithParams($editUrl, ['autofillRun' => (int)$run->id]) : null;
        } catch (Throwable) {
            return null;
        }
    }

    public function isActionable(WorkflowRunRecord $run, User $actor): bool
    {
        if ($run->status !== 'ready' || !$this->canView($run, $actor)) return false;
        $access = AutofillPlugin::getInstance()->getWorkflowAccess();
        $element = $this->element($run);
        if (!$this->canReview($run, $actor, $element)) return false;
        $workflow = new Workflow(Json::decode($run->definitionJson));
        foreach ($run->suggestionsJson ? Json::decode($run->suggestionsJson) : [] as $suggestion) {
            if (($suggestion['state'] ?? '') === 'pending' && $access->canUseField($workflow, (string)($suggestion['targetFieldUid'] ?? ''), $actor, $element, true)) return true;
        }
        return false;
    }

    /** Retain old outcomes; regeneration creates a separate, attributable run. */
    public function regenerate(int $id, User $actor): WorkflowRunRecord
    {
        $lock = 'autofill:process:' . $id;
        if (!Craft::$app->getMutex()->acquire($lock, 0)) throw new RuntimeException('This run is processing. Wait before regenerating.');
        $transaction = Craft::$app->getDb()->beginTransaction();
        try {
            $run = WorkflowRunRecord::findOne($id);
            if (!$run || !$this->canManage($run, $actor)) throw new RuntimeException('You cannot regenerate this run.');
            if (!in_array($run->status, ['ready', 'failed'], true)) throw new RuntimeException('Only pending or failed results can be regenerated.');
            $workflow = AutofillPlugin::getInstance()->getWorkflowService()->getById((int)$run->workflowId);
            if (!$workflow || $workflow->archived) throw new RuntimeException('This workflow is archived or unavailable.');
            AutofillPlugin::getInstance()->getWorkflowAccess()->assertCanRun($workflow, $this->element($run), $actor);
            $run->status = 'superseded';
            $this->saveRun($run);
            // Respect the old privacy boundary even if the definition was published subsequently.
            $workflow = clone $workflow;
            if ($run->visibility === 'private') $workflow->visibility = 'private';
            $privateOwnerId = $run->visibility === 'private' ? ($run->privateOwnerId ?? Json::decode($run->definitionJson)['ownerId'] ?? $run->initiatorId) : null;
            $replacement = $this->start($workflow, $this->element($run), $actor, (string)$run->userPrompt, null, $privateOwnerId !== null ? (int)$privateOwnerId : null, deferQueue: true);
            $transaction->commit();
        } catch (Throwable $error) {
            $transaction->rollBack();
            Craft::$app->getMutex()->release($lock);
            throw $error;
        }
        try {
            // Push only after commit: a Redis/SQS worker could otherwise run before the new row is visible.
            $this->queue($replacement, editorRun: true);
            return $replacement;
        } finally {
            Craft::$app->getMutex()->release($lock);
        }
    }

    public function cancel(int $id, User $actor): WorkflowRunRecord
    {
        $lock = 'autofill:process:' . $id;
        if (!Craft::$app->getMutex()->acquire($lock, 0)) throw new RuntimeException('This run is processing. Wait before cancelling.');
        try {
            $run = WorkflowRunRecord::findOne($id);
            if (!$run || !$this->canManage($run, $actor)) throw new RuntimeException('You cannot cancel this run.');
            if (!in_array($run->status, ['queued', 'running', 'ready', 'failed'], true)) throw new RuntimeException('This run has already finished.');
            $run->status = 'cancelled';
            $this->saveRun($run);
            return $run;
        } finally {
            Craft::$app->getMutex()->release($lock);
        }
    }

    private function canManage(WorkflowRunRecord $run, User $actor): bool
    {
        $access = AutofillPlugin::getInstance()->getWorkflowAccess();
        return $this->canView($run, $actor) && ($actor->admin ||
            (Craft::$app->getElements()->canSave($this->element($run), $actor) && (((int)$run->initiatorId === (int)$actor->id || $this->isPrivateOwner($run, $actor)) ? $access->can($actor, 'run') : ($access->can($actor, 'review') && $access->can($actor, 'reviewOthers')))));
    }

    /** @return bool False only when another request holds the run's lock; true when this call handled it. */
    public function process(int $id): bool
    {
        $lock = 'autofill:process:' . $id;
        if (!Craft::$app->getMutex()->acquire($lock, 0)) return false;
        try {
            $run = WorkflowRunRecord::findOne($id);
            if (!$run || !in_array($run->status, ['queued', 'running'], true)) return true;
            $run->status = 'running';
            $this->saveRun($run);
            try {
                $plugin = AutofillPlugin::getInstance();
                $actor = Craft::$app->getUsers()->getUserById((int)$run->initiatorId);
                if (!$actor || $actor->getStatus() !== User::STATUS_ACTIVE) throw new RuntimeException('The initiating user is no longer active.');
                $workflow = new Workflow(Json::decode($run->definitionJson));
                $current = $plugin->getWorkflowService()->getById((int)$run->workflowId);
                if (!$current || $current->archived) throw new RuntimeException('This workflow is no longer available for generation.');
                $element = $this->element($run);
                $plugin->getWorkflowAccess()->assertCanRun($current, $element, $actor);
                $definition = $this->definitionForActor($workflow, $element, $actor);
                $runtime = $plugin->getWorkflowRuntimeService();
                // Persist generated results before any content changes, so retries never repeat model requests unnecessarily.
                $suggestions = $run->suggestionsJson ? Json::decode($run->suggestionsJson) : $runtime->generate(
                    $plugin->getWorkflowService()->asField($definition), $element, (string)$run->userPrompt, $actor,
                    beforeRepair: function(array $original) use ($run): void {
                        // An interrupted repair can resume with the original suggestions.
                        $run->suggestionsJson = Json::encode($original);
                        $this->saveRun($run);
                    },
                );
                foreach ($suggestions as &$suggestion) $suggestion['state'] ??= 'pending';
                unset($suggestion);
                $run->suggestionsJson = Json::encode($suggestions);
                $this->saveRun($run);
                $element = $this->element($run);
                if ($this->markUnchanged($suggestions, $workflow, $element, $actor)) {
                    $run->suggestionsJson = Json::encode($suggestions);
                    $this->saveRun($run);
                }
                foreach ($suggestions as $index => &$suggestion) {
                    if (($suggestion['state'] ?? '') !== 'pending' || ($suggestion['requiresApproval'] ?? true) || !empty($suggestion['validationErrors'])) continue;
                    $actor = $this->refreshActor((int)$run->initiatorId);
                    $element = $this->element($run);
                    $plugin->getWorkflowAccess()->assertCanRun($current, $element, $actor);
                    $stale = $this->staleness($run, $workflow, $element);
                    $uid = (string)($suggestion['targetFieldUid'] ?? '');
                    if ($stale['context'] || in_array($uid, $stale['outputs'], true)) continue;
                    if (!$plugin->getWorkflowAccess()->canUseField($workflow, $uid, $actor, $element, true)) continue;
                    $transaction = Craft::$app->getDb()->beginTransaction();
                    try {
                        $runtime->apply($plugin->getWorkflowService()->asField($workflow), $element, $suggestion, $actor);
                        $suggestion['state'] = 'applied';
                        $suggestion['applicationMode'] = 'automatic';
                        $suggestion['decidedBy'] = (int)$actor->id;
                        $suggestion['appliedFingerprint'] = $this->baseline($workflow, $this->element($run))['outputs'][$uid] ?? null;
                        $run->suggestionsJson = Json::encode($suggestions);
                        $this->saveRun($run);
                        $transaction->commit();
                    } catch (Throwable $error) {
                        $transaction->rollBack();
                        $suggestion['state'] = 'pending';
                        $suggestion['applicationError'] = $error->getMessage();
                    }
                    $run->suggestionsJson = Json::encode($suggestions);
                    $this->saveRun($run);
                }
                unset($suggestion);
                $run->suggestionsJson = Json::encode($suggestions);
                $run->status = $this->hasPending($suggestions) ? 'ready' : 'completed';
                $run->generationCompletedAt = \craft\helpers\Db::prepareDateForDb(new \DateTime());
                $this->saveRun($run);
            } catch (Throwable $error) {
                $run->status = 'failed';
                $run->errorMessage = $error->getMessage();
                $this->saveRun($run);
                Craft::error('Autofill run ' . $id . ': ' . $error->getMessage(), __METHOD__);
            }
            return true;
        } finally {
            Craft::$app->getMutex()->release($lock);
        }
    }

    private function isPrivateOwner(WorkflowRunRecord $run, User $actor): bool
    {
        if ($run->visibility !== 'private') return false;
        $ownerId = $run->privateOwnerId ?? Json::decode($run->definitionJson)['ownerId'] ?? $run->initiatorId;
        return $ownerId !== null && (int)$ownerId === (int)$actor->id;
    }

    public function canView(WorkflowRunRecord $run, User $actor): bool
    {
        $access = AutofillPlugin::getInstance()->getWorkflowAccess();
        if (!$actor->admin) {
            $own = (int)$run->initiatorId === (int)$actor->id || $this->isPrivateOwner($run, $actor);
            // Own runs: anyone who can run, review or view workflows. Others' shared runs: reviewers of
            // others' results. Run and review permissions work without access to the Autofill section.
            $canViewRun = $own
                ? $access->can($actor, 'run') || $access->can($actor, 'review') || $access->can($actor, 'view')
                : $run->visibility === 'public' && $access->can($actor, 'reviewOthers')
                    && ($access->can($actor, 'review') || $access->can($actor, 'viewOthers'));
            if (!$canViewRun) return false;
        }
        try {
            return Craft::$app->getElements()->canView($this->element($run), $actor);
        } catch (Throwable) {
            return false;
        }
    }

    public function editorPayload(WorkflowRunRecord $run, User $actor): array
    {
        // A pending result may already match because the editor saved it
        // independently. Reconcile when opening it, under the same lock as decisions.
        $lock = 'autofill:process:' . $run->id;
        if ($run->status !== 'ready' || !$this->canView($run, $actor) || !Craft::$app->getMutex()->acquire($lock, 5)) {
            return $this->payload($run, $actor);
        }
        try {
            $run = WorkflowRunRecord::findOne($run->id) ?? $run;
            if ($run->status === 'ready' && $this->canView($run, $actor)) {
                $element = $this->element($run);
                if ($this->canReview($run, $actor, $element)) {
                    $workflow = new Workflow(Json::decode($run->definitionJson));
                    $suggestions = Json::decode($run->suggestionsJson);
                    if ($this->markUnchanged($suggestions, $workflow, $element, $actor)) {
                        $run->suggestionsJson = Json::encode($suggestions);
                        if (!$this->hasPending($suggestions)) $run->status = 'completed';
                        $this->saveRun($run);
                    }
                }
            }
            return $this->payload($run, $actor);
        } finally {
            Craft::$app->getMutex()->release($lock);
        }
    }

    public function payload(WorkflowRunRecord $run, User $actor): array
    {
        if (!$this->canView($run, $actor)) throw new RuntimeException('This Autofill run is unavailable.');
        $workflow = new Workflow(Json::decode($run->definitionJson));
        $element = $this->element($run);
        $plugin = AutofillPlugin::getInstance();
        $access = $plugin->getWorkflowAccess();
        $definition = $plugin->getWorkflowService()->asField($workflow);
        $rows = array_column($definition->rows, null, 'targetFieldUid');
        $suggestions = [];
        foreach ($run->suggestionsJson ? Json::decode($run->suggestionsJson) : [] as $index => $suggestion) {
            $uid = (string)($suggestion['targetFieldUid'] ?? '');
            if (!$access->canUseField($workflow, $uid, $actor, $element)) continue;
            if (($suggestion['state'] ?? '') === 'pending' && ($suggestion['reviewEditor']['type'] ?? '') === 'seomaticBasic') {
                $field = $plugin->getEntryTypeFieldResolverService()->resolveForAutofillField($definition, $uid);
                $adapter = $field === null ? null : $plugin->getFieldAdapterService()->getAdapterForField($field);
                if ($adapter instanceof SeomaticFieldAdapter) {
                    $sections = $adapter->buildPromptContract($field, $rows[$uid] ?? [])['sections'];
                    $suggestion['reviewEditor']['visibleFields'] = $sections;
                    $suggestion['value'] = $adapter->normalizeSuggestion($field, $suggestion['value'] ?? null, $sections);
                    if ($suggestion['value'] === [] && empty($suggestion['validationErrors'])) {
                        $suggestion['validationErrors'] = ['The suggestion has no values for enabled SEOmatic fields.'];
                    }
                }
            }
            $suggestion['index'] = $index;
            $suggestion['canApply'] = $access->canUseField($workflow, $uid, $actor, $element, true);
            if ($run->status === 'ready' && ($suggestion['state'] ?? '') === 'pending') {
                $suggestion['comparison'] = $plugin->getWorkflowRuntimeService()->comparison($element, $suggestion, $actor);
            }
            $suggestions[] = $suggestion;
        }
        $stale = $this->staleness($run, $workflow, $element);
        $visibleUids = array_column($suggestions, 'targetFieldUid');
        $currentWorkflow = AutofillPlugin::getInstance()->getWorkflowService()->getById((int)$run->workflowId);
        $canRegenerate = $currentWorkflow !== null && !$currentWorkflow->archived && $access->isSharedWith($currentWorkflow, $actor) && $access->can($actor, 'run');

        $stale['outputs'] = array_values(array_intersect($stale['outputs'], $visibleUids));
        return [
            'id' => (int)$run->id, 'status' => $run->status, 'visibility' => $run->visibility,
            'automationId' => $run->automationId !== null ? (int)$run->automationId : null,
            'elementId' => (int)$run->elementId, 'siteId' => (int)$run->siteId, 'elementType' => $run->elementType,
            'elementTitle' => $element->title, 'editUrl' => $element->getCpEditUrl(), 'workflowName' => $workflow->name,
            'suggestions' => $suggestions, 'error' => $run->errorMessage,
            'stale' => $stale,
            'canCancel' => $this->canManage($run, $actor) && in_array($run->status, ['queued', 'running', 'ready', 'failed'], true),
            'canRegenerate' => $canRegenerate && $this->canManage($run, $actor) && in_array($run->status, ['ready', 'failed'], true),
            'canReview' => $this->canReview($run, $actor, $element),
        ];
    }

    /**
     * Marks a ready run as seen once someone who can review it has opened and closed its review. The run keeps its
     * pending fields and stays reviewable on the entry or asset, but leaves the inbox, the badge and notifications.
     * Only the first close is recorded.
     */
    public function markSeen(int $runId, User $actor): WorkflowRunRecord
    {
        $run = WorkflowRunRecord::findOne($runId);
        if (!$run || !$this->canView($run, $actor)) throw new RuntimeException('This Autofill run is unavailable.');
        if (!$this->payload($run, $actor)['canReview']) throw new RuntimeException('You do not have permission to review these results.');
        if ($run->status === 'ready' && $run->reviewSeenAt === null) {
            // Compare and set in SQL: another reviewer may have closed it since we loaded the run.
            WorkflowRunRecord::updateAll(
                ['reviewSeenAt' => \craft\helpers\Db::prepareDateForDb(new \DateTimeImmutable())],
                ['id' => $run->id, 'status' => 'ready', 'reviewSeenAt' => null],
            );
            $run->refresh();
        }
        return $run;
    }

    public function decide(int $runId, int $index, User $actor, bool $accept, array $correction = []): array
    {
        $lock = 'autofill:process:' . $runId;
        if (!Craft::$app->getMutex()->acquire($lock, 5)) throw new RuntimeException('This run is being updated. Try again.');
        $transaction = Craft::$app->getDb()->beginTransaction();
        try {
            $run = WorkflowRunRecord::findOne($runId);
            if (!$run || !$this->canView($run, $actor)) throw new RuntimeException('This Autofill run is unavailable.');
            $payload = $this->payload($run, $actor);
            if (!$payload['canReview']) throw new RuntimeException('You do not have permission to review these results.');
            if ($run->status !== 'ready') throw new RuntimeException('This run is not awaiting review.');
            $suggestions = Json::decode($run->suggestionsJson);
            $suggestion = $suggestions[$index] ?? null;
            if (!$suggestion || ($suggestion['state'] ?? '') !== 'pending') throw new RuntimeException('This suggestion has already been decided.');
            $workflow = new Workflow(Json::decode($run->definitionJson));
            $element = $this->element($run);
            if (!AutofillPlugin::getInstance()->getWorkflowAccess()->canUseField($workflow, (string)$suggestion['targetFieldUid'], $actor, $element, true)) {
                throw new RuntimeException('You cannot edit this output field.');
            }
            if ($accept) {
                if (!empty($suggestion['validationErrors']) && in_array($suggestion['reviewEditor']['type'] ?? '', ['tablePreview', 'iconPreview', 'linkPreview'], true)) {
                    throw new RuntimeException('This invalid result is read-only. Reject it or regenerate.');
                }
                // Target identity and policy come from saved generation, never from browser-supplied data.
                if (array_key_exists('value', $correction)) $suggestion['value'] = $correction['value'];
                AutofillPlugin::getInstance()->getWorkflowRuntimeService()->apply(
                    AutofillPlugin::getInstance()->getWorkflowService()->asField($workflow), $element, $suggestion, $actor,
                );
                $suggestion['appliedFingerprint'] = $this->baseline($workflow, $this->element($run))['outputs'][(string)$suggestion['targetFieldUid']] ?? null;
            }
            $suggestion['state'] = $accept ? 'applied' : 'rejected';
            $suggestion['applicationMode'] = $accept ? 'reviewed' : null;
            $suggestion['decidedBy'] = (int)$actor->id;
            $suggestions[$index] = $suggestion;
            $run->suggestionsJson = Json::encode($suggestions);
            $run->status = $this->hasPending($suggestions) ? 'ready' : 'completed';
            $this->saveRun($run);
            $payload = $this->payload($run, $actor);
            $transaction->commit();
            return $payload;
        } catch (Throwable $error) {
            $transaction->rollBack();
            throw $error;
        } finally {
            Craft::$app->getMutex()->release($lock);
        }
    }

    private function saveRun(WorkflowRunRecord $run): void
    {
        if (!$run->save(false)) throw new RuntimeException('The Autofill run state could not be saved. No result should be applied without recording its outcome.');
    }

    private function refreshActor(int $id): User
    {
        $permissions = Craft::$app->getUserPermissions();
        if (method_exists($permissions, 'reset')) $permissions->reset();
        else Craft::$app->set('userPermissions', new \craft\services\UserPermissions());
        $actor = Craft::$app->getUsers()->getUserById($id);
        if (!$actor || $actor->getStatus() !== User::STATUS_ACTIVE) throw new RuntimeException('The initiating user is no longer active.');
        return $actor;
    }

    private function element(WorkflowRunRecord $run): ElementInterface
    {
        $element = Craft::$app->getElements()->getElementById((int)$run->elementId,
            $run->elementType === 'asset' ? Asset::class : Entry::class, (int)$run->siteId);
        if (!$element || $element->getIsRevision()) throw new RuntimeException('The original content is no longer available.');
        return $element;
    }

    /**
     * The part of a workflow this actor may run on this content. Context fields are optional: one the actor
     * can't read (user or tab user condition, linked item or asset they can't view) is left out and the run
     * goes ahead without it. Content conditions don't hide context; see WorkflowAccess::canUseField().
     * Output fields keep Craft's full visibility and edit checks.
     */
    public function definitionForActor(Workflow $workflow, ElementInterface $element, User $actor): Workflow
    {
        $definition = clone $workflow;
        $plugin = AutofillPlugin::getInstance();
        $access = $plugin->getWorkflowAccess();
        $assets = new \jtdev\craftautofill\services\assets\AssetInputService();
        $definition->rows = array_values(array_filter($definition->rows, static fn(array $row): bool =>
            ($row['enabled'] ?? true) && $access->canUseField($workflow, (string)($row['targetFieldUid'] ?? ''), $actor, $element, true)));
        if ($definition->rows === []) throw new RuntimeException('No output fields are available to you.');
        $layoutFields = [];
        foreach ($element->getFieldLayout()?->getCustomFields() ?? [] as $field) $layoutFields[(string)($field->layoutElement->uid ?? $field->uid)] = $field;
        $definition->contextRows = array_values(array_filter($definition->contextRows, function(array $row) use ($workflow, $definition, $element, $actor, $access, $assets, $layoutFields, $plugin): bool {
            if (!($row['enabled'] ?? true)) return false;
            $uid = (string)($row['fieldUid'] ?? '');
            if (!$access->canUseField($workflow, $uid, $actor, $element, context: true)) return false;
            if (isset($layoutFields[$uid]) && !$this->canViewLinkedValue($element, $layoutFields[$uid], $actor)) return false;
            // Asset context is checked on its own, so one unavailable asset field only drops that field.
            $probe = clone $definition;
            $probe->rows = [];
            $probe->contextRows = [$row];
            try {
                $assets->collect($plugin->getWorkflowService()->asField($probe), $element, false, $actor);
            } catch (RuntimeException) {
                return false;
            }
            return true;
        }));
        foreach ($definition->rows as $row) {
            if (!(($row['includeCurrentFieldValue'] ?? true) || ($row['related']['forceUseCurrentValues'] ?? false))) continue;
            $field = $layoutFields[(string)$row['targetFieldUid']] ?? null;
            if ($field !== null && !$this->canViewLinkedValue($element, $field, $actor)) throw new RuntimeException('A linked context item is unavailable to you.');
        }
        $assets->collect($plugin->getWorkflowService()->asField($definition), $element, false, $actor);
        return $definition;
    }

    /**
     * Relations already on the entry are visible to the editor in the field itself, so they are usable
     * context without Elements::canView() on each target. Asset file contents are checked by
     * AssetInputService::collect(). Link targets keep the check (see RelatedElementAccess).
     */
    private function canViewLinkedValue(ElementInterface $element, \craft\base\FieldInterface $field, User $actor): bool
    {
        $value = $element->getFieldValue((string)$field->handle);
        if (!$value instanceof \craft\fields\data\LinkData) return true;
        $related = $value->getElement();
        return !$related || Craft::$app->getElements()->canView($related, $actor);
    }

    private function hasPending(array $suggestions): bool
    {
        return (bool)array_filter($suggestions, static fn(array $item): bool => ($item['state'] ?? '') === 'pending');
    }

    private function canReview(WorkflowRunRecord $run, User $actor, ElementInterface $element): bool
    {
        $access = AutofillPlugin::getInstance()->getWorkflowAccess();
        $own = (int)$run->initiatorId === (int)$actor->id || $this->isPrivateOwner($run, $actor);
        return Craft::$app->getElements()->canSave($element, $actor) && ($own
            ? ($access->can($actor, 'run') || $access->can($actor, 'review'))
            : ($access->can($actor, 'review') && $access->can($actor, 'reviewOthers')));
    }

    private function markUnchanged(array &$suggestions, Workflow $workflow, ElementInterface $element, User $actor): bool
    {
        $plugin = AutofillPlugin::getInstance();
        $changed = false;
        foreach ($suggestions as &$suggestion) {
            if (($suggestion['state'] ?? '') !== 'pending' || !empty($suggestion['validationErrors'])) continue;
            if (!$plugin->getWorkflowAccess()->canUseField($workflow, (string)($suggestion['targetFieldUid'] ?? ''), $actor, $element, true)) continue;
            if ($plugin->getWorkflowRuntimeService()->matchesSavedValue($element, $suggestion, $actor)) {
                $suggestion['state'] = 'unchanged';
                $changed = true;
            }
        }
        unset($suggestion);
        return $changed;
    }

    /**
     * Fingerprint of the workflow's context fields only. Output fields are left out, so applying
     * a result doesn't look like a content change that should trigger the automation again.
     */
    public function contextFingerprint(Workflow $workflow, ElementInterface $element): string
    {
        $parts = [];
        foreach ($workflow->contextRows as $row) {
            if ($row['enabled'] ?? true) $parts[(string)$row['fieldUid']] = $this->fingerprint($element, (string)$row['fieldUid'], $row['assets'] ?? []);
        }
        ksort($parts);
        return hash('sha256', Json::encode($parts));
    }

    /** @param string[] $uids Layout element UIDs, `__native__:<attribute>` or `__asset__:file`. */
    public function fieldsFingerprint(ElementInterface $element, array $uids): string
    {
        $parts = [];
        foreach ($uids as $uid) $parts[$uid] = $this->fingerprint($element, $uid, $uid === '__asset__:file' ? ['includeFile' => true] : []);
        ksort($parts);
        return hash('sha256', Json::encode($parts));
    }

    private function baseline(Workflow $workflow, ElementInterface $element): array
    {
        $result = ['context' => [], 'outputs' => []];
        foreach ($workflow->contextRows as $row) {
            if ($row['enabled'] ?? true) $result['context'][(string)$row['fieldUid']] = $this->fingerprint($element, (string)$row['fieldUid'], $row['assets'] ?? []);
        }
        foreach ($workflow->rows as $row) {
            if (!($row['enabled'] ?? true)) continue;
            $uid = (string)$row['targetFieldUid'];
            $result['outputs'][$uid] = $this->fingerprint($element, $uid, $row['assets'] ?? [], output: true);
            if ($row['includeCurrentFieldValue'] ?? true) $result['context'][$uid] = $result['outputs'][$uid];
        }
        return $result;
    }

    private function fingerprint(ElementInterface $element, string $uid, array $assetOptions = [], bool $output = false): string
    {
        if ($uid === '__asset__:file') {
            $value = $this->assetFingerprint($element, $assetOptions);
        } elseif (str_starts_with($uid, '__native__:')) {
            $value = $element->{substr($uid, 11)};
        } else {
            $value = null;
            foreach ($element->getFieldLayout()?->getCustomFields() ?? [] as $field) {
                if ((string)($field->layoutElement->uid ?? $field->uid) !== $uid) continue;
                $fieldValue = $element->getFieldValue($field->handle);
                $value = $field->serializeValue($fieldValue, $element);
                if ($field instanceof Assets) {
                    $limit = max(1, min(20, (int)($assetOptions['maxFiles'] ?? 3)));
                    $assets = $fieldValue instanceof ElementQueryInterface
                        ? (clone $fieldValue)->limit($limit)->all()
                        : $fieldValue->take($limit);
                    $inputs = [];
                    foreach ($assets as $asset) {
                        $inputs[] = $this->assetFingerprint($asset, $assetOptions);
                    }
                    // The input limit does not constrain which relations an output can replace.
                    $value = $output ? ['selection' => $value, 'inputs' => $inputs] : $inputs;
                }
                break;
            }
        }
        return hash('sha256', Json::encode($value));
    }

    private function assetFingerprint(Asset $asset, array $options): array
    {
        $values = ['assetId' => (int)$asset->id];
        foreach ($options['metadata'] ?? ['title', 'filename'] as $key) {
            $field = $asset->getFieldLayout()?->getFieldByHandle($key);
            $values[$key] = match ($key) {
                'title' => $asset->title, 'filename' => $asset->getFilename(), 'alt', 'altText' => $asset->alt,
                'size' => $asset->size, 'dateCreated' => $asset->dateCreated?->format(DATE_ATOM),
                default => $field ? $field->serializeValue($asset->getFieldValue($key), $asset) : null,
            };
        }
        if ($options['includeFile'] ?? false) {
            $values['file'] = [$asset->getFilename(), $asset->size, $asset->dateModified?->format(DATE_ATOM)];
        }
        return $values;
    }

    private function staleness(WorkflowRunRecord $run, Workflow $workflow, ElementInterface $element): array
    {
        $before = $run->baselineJson ? Json::decode($run->baselineJson) : [];
        $now = $this->baseline($workflow, $element);
        $changed = ['context' => false, 'outputs' => []];
        // Compare against our own saved value after application. Later human
        // edits must still make dependent suggestions stale.
        $applied = [];
        foreach ($run->suggestionsJson ? Json::decode($run->suggestionsJson) : [] as $item) {
            if (($item['state'] ?? '') === 'applied' && isset($item['appliedFingerprint'])) {
                $applied[(string)$item['targetFieldUid']] = $item['appliedFingerprint'];
            }
        }
        foreach ($before['context'] ?? [] as $uid => $hash) {
            if (($now['context'][$uid] ?? null) !== ($applied[$uid] ?? $hash)) $changed['context'] = true;
        }
        foreach ($before['outputs'] ?? [] as $uid => $hash) {
            if (($now['outputs'][$uid] ?? null) !== ($applied[$uid] ?? $hash)) $changed['outputs'][] = $uid;
        }
        return $changed;
    }
}
