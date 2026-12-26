<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\workflows;

use Craft;
use craft\base\Component;
use craft\base\ElementInterface;
use craft\base\FieldInterface;
use craft\elements\Asset;
use craft\elements\Entry;
use craft\elements\User;
use craft\fields\Addresses;
use craft\helpers\DateTimeHelper;
use craft\helpers\Json;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\fields\AutofillField;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\models\ai\AiGenerationRequest;
use jtdev\craftautofill\models\ai\AiGenerationResult;
use jtdev\craftautofill\models\ai\AiModelConfig;
use jtdev\craftautofill\services\assets\AssetInputService;
use jtdev\craftautofill\services\fields\FieldValuePresence;
use jtdev\craftautofill\services\fields\adapters\SeomaticFieldAdapter;
use jtdev\craftautofill\reviewkit\comparison\ComparisonBuilder;
use RuntimeException;
use Throwable;

/** The same scope, prompt and application rules serve every editor launcher. */
class WorkflowRuntimeService extends Component
{
    /** Greater than zero while Autofill is saving an applied result. */
    public static int $applying = 0;

    /** @return array{Workflow, Entry|Asset} */
    public function resolve(string $handle, int $elementId, ?int $siteId = null): array
    {
        $workflow = AutofillPlugin::getInstance()->getWorkflowService()->getByHandle($handle);
        if ($workflow === null) {
            throw new RuntimeException('This Autofill workflow is unavailable.');
        }
        $element = Craft::$app->getElements()->getElementById($elementId, null, $siteId);
        if (!$element instanceof Entry && !$element instanceof Asset) {
            throw new RuntimeException('Save the entry or asset before using Autofill.');
        }
        $this->assertScope($workflow, $element);
        $this->assertCanSave($element);
        $actor = Craft::$app->getUser()->getIdentity();
        if ($actor !== null) AutofillPlugin::getInstance()->getWorkflowAccess()->assertCanRun($workflow, $element, $actor);
        elseif (!Craft::$app->getRequest()->getIsConsoleRequest()) throw new RuntimeException('Sign in to run workflows.');
        return [$workflow, $element];
    }

    /** @return array{Workflow, Entry}|null The authorized definition and saved entry, when provided. */
    public function authorizeField(int $fieldId, ?int $elementId, ?int $siteId): ?array
    {
        $field = Craft::$app->getFields()->getFieldById($fieldId);
        if (!$field instanceof AutofillField) {
            throw new RuntimeException('The Autofill field is unavailable.');
        }
        if (!$elementId) {
            if (!Craft::$app->getRequest()->getIsConsoleRequest() && !Craft::$app->getUser()->getIsAdmin()) {
                throw new RuntimeException('You do not have permission to preview this workflow.');
            }
            return null;
        }
        $element = Craft::$app->getElements()->getElementById($elementId, Entry::class, $siteId);
        if (!$element instanceof Entry) {
            throw new RuntimeException('The selected entry is unavailable.');
        }
        $this->assertCanSave($element);
        $actor = Craft::$app->getUser()->getIdentity();
        $workflow = AutofillPlugin::getInstance()->getWorkflowService()->resolveForField($field)
            ?? throw new RuntimeException('This workflow is unavailable.');
        if ($field->workflowHandle !== '') {
            $this->assertScope($workflow, $element);
            if ($actor !== null) {
                AutofillPlugin::getInstance()->getWorkflowAccess()->assertCanRun($workflow, $element, $actor);
            }
        } elseif ($field->entryTypeUid !== (string)$element->getType()->uid) {
            throw new RuntimeException('This workflow does not support this entry type.');
        }
        return [$actor !== null ? $this->definitionForActor($workflow, $element, $actor) : $workflow, $element];
    }

    public function assertScope(Workflow $workflow, ElementInterface $element): void
    {
        $matches = $workflow->scope === 'entry'
            ? $element instanceof Entry && (string)$element->getType()->uid === $workflow->entryTypeUid
            : $element instanceof Asset && (string)$element->getVolume()->uid === $workflow->volumeUid;
        if (!$matches) {
            throw new RuntimeException('This workflow does not support this entry type or asset volume.');
        }
        if ($element->getIsRevision()) {
            throw new RuntimeException('Revisions cannot be changed by Autofill.');
        }
    }

    public function assertCanSave(ElementInterface $element): void
    {
        if (Craft::$app->getRequest()->getIsConsoleRequest()) {
            return;
        }
        $user = Craft::$app->getUser()->getIdentity();
        if ($user === null || !Craft::$app->getElements()->canSave($element, $user)) {
            throw new RuntimeException('You do not have permission to change this content.');
        }
    }

    public function preview(Workflow $definition, ElementInterface $element, string $userPrompt, ?User $actor = null): string
    {
        $actor ??= Craft::$app->getUser()->getIdentity();
        if ($actor !== null) $definition = $this->definitionForActor($definition, $element, $actor);
        return $this->withActor($actor, fn(): string => AutofillPlugin::getInstance()->getAiService()->promptBuilder->buildForElementPrompt($userPrompt, $definition, $element), $element);
    }

    public function generate(
        Workflow $definition,
        ElementInterface $element,
        string $userPrompt,
        ?User $actor = null,
        ?callable $beforeRepair = null,
    ): array {
        return $this->withActor($actor, fn(): array => $this->generateForActor($definition, $element, $userPrompt, $actor, $beforeRepair), $element);
    }

    private function generateForActor(
        Workflow $definition,
        ElementInterface $element,
        string $userPrompt,
        ?User $actor,
        ?callable $beforeRepair,
    ): array {
        $plugin = AutofillPlugin::getInstance();
        $model = $this->modelForDefinition($definition);
        if ($actor !== null) $definition = $this->definitionForActor($definition, $element, $actor);
        $prompt = $this->preview($definition, $element, $userPrompt, $actor);
        $inputs = (new AssetInputService())->collect($definition, $element, true, $actor);
        $request = $plugin->getAiService()->promptBuilder->buildGenerationRequest('', $prompt, $model, [
            'workflowHandle' => $definition->handle,
            'elementId' => (int)$element->id,
            'elementType' => $element instanceof Asset ? 'asset' : 'entry',
        ]);
        $sourceFieldId = null;
        foreach (Craft::$app->getFields()->getAllFields() as $sourceField) {
            if ($sourceField instanceof AutofillField && $sourceField->workflowHandle === $definition->handle) {
                $sourceFieldId = (int)$sourceField->id;
                break;
            }
        }
        $request->fileInputs = $inputs['files'];
        $logContext = [
            'fieldId' => $sourceFieldId,
            'entryId' => $element instanceof Entry ? (int)$element->id : null,
            'siteId' => $element->siteId,
            'userId' => $actor?->id ?? (Craft::$app->getRequest()->getIsConsoleRequest() ? null : Craft::$app->getUser()->getId()),
            'provider' => $model->provider,
            'modelConfigUid' => $model->uid,
            'modelId' => $model->modelId,
        ];
        $suggestions = $this->generateLogged($request, $model, $prompt, $logContext, $definition, $element);

        $targetCounts = array_count_values(array_column($suggestions, 'targetFieldUid'));
        $failed = [];
        foreach ($suggestions as $index => $suggestion) {
            $uid = $suggestion['targetFieldUid'];
            if ($uid === '' || $targetCounts[$uid] !== 1 || $suggestion['validationErrors'] === []) {
                continue;
            }
            $failed[$uid] = $index;
        }
        if ($failed === []) {
            return $suggestions;
        }

        if ($beforeRepair !== null) {
            $beforeRepair($suggestions);
        }

        try {
            $feedback = [];
            foreach ($failed as $uid => $index) {
                $suggestion = $suggestions[$index];
                $feedback[] = [
                    'fieldName' => $uid,
                    'fieldLabel' => $suggestion['displayFieldName'],
                    'rejectedValue' => $suggestion['rawValue'],
                    'normalizedValue' => $suggestion['value'],
                    'validationErrors' => $suggestion['validationErrors'],
                ];
            }
            $repairPrompt = "Correct only the failed suggestions listed below using the same source context and the corresponding field contracts above. "
                . "Return the same JSON format with at most one suggestion per listed field. Use the supplied fieldName exactly. Omit a field if you cannot produce a valid value.\n"
                . Json::encode($feedback);
            $repairRequest = clone $request;
            $repairRequest->messages[array_key_last($repairRequest->messages)]['content'] .= "\n\n" . $repairPrompt;
            $repairRequest->context['validationRepair'] = array_keys($failed);

            $repairs = $this->generateLogged($repairRequest, $model, $prompt . "\n\n" . $repairPrompt, $logContext, $definition, $element);
            $repairCounts = array_count_values(array_column($repairs, 'targetFieldUid'));
            foreach ($repairs as $repair) {
                $uid = $repair['targetFieldUid'];
                if (isset($failed[$uid]) && $repairCounts[$uid] === 1 && $repair['validationErrors'] === []) {
                    $suggestions[$failed[$uid]] = $repair;
                }
            }
        } catch (Throwable) {
            Craft::warning('Autofill could not repair invalid suggestions. The original suggestions were kept.', __METHOD__);
        }
        return $suggestions;
    }

    private function generateLogged(
        AiGenerationRequest $request,
        AiModelConfig $model,
        string $prompt,
        array $logContext,
        Workflow $definition,
        ElementInterface $element,
    ): array {
        $plugin = AutofillPlugin::getInstance();
        $started = microtime(true);
        $logId = $plugin->getAiRequestLogService()->begin([
            ...$logContext,
            'requestPrompt' => $prompt,
            'requestPayloadJson' => json_encode($request->safeLogPayload(), JSON_THROW_ON_ERROR),
        ]);
        try {
            $response = $plugin->getAiService()->generateFromRequestDetailed($request, $model);
            $result = $response['result'];
            $raw = $response['rawResponse'];
            $text = (string)($raw['output_text'] ?? json_encode($result->suggestions, JSON_THROW_ON_ERROR));
            if (!$result->success) {
                throw new RuntimeException($result->error ?? 'AI response was invalid.');
            }
            $normalized = $this->normalizeResult($text, $definition, $element, fromModel: true);
            $suggestions = $normalized->suggestions;
            $responsePayload = ['suggestions' => $suggestions];
            if ($normalized->droppedRelatedTitles !== []) {
                $responsePayload['droppedRelatedTitles'] = $normalized->droppedRelatedTitles;
            }
            $hasInvalid = (bool)array_filter($suggestions, static fn(array $item): bool => $item['validationErrors'] !== []);
            $plugin->getAiRequestLogService()->complete($logId, [
                'success' => !$hasInvalid,
                'errorMessage' => $hasInvalid ? 'One or more suggestions need correction. Valid suggestions remain usable.' : null,
                'responsePayloadJson' => json_encode($responsePayload, JSON_THROW_ON_ERROR),
                'responseRawText' => $text,
                'latencyMs' => (int)((microtime(true) - $started) * 1000),
                'inputTokens' => $raw['usage']['input_tokens'] ?? null,
                'outputTokens' => $raw['usage']['output_tokens'] ?? null,
                'totalTokens' => $raw['usage']['total_tokens'] ?? null,
                'providerResponseId' => $raw['id'] ?? null,
            ]);
            return $suggestions;
        } catch (Throwable $e) {
            $plugin->getAiRequestLogService()->complete($logId, [
                'success' => false, 'errorMessage' => $e->getMessage(),
                'responseRawText' => $text ?? null,
                'latencyMs' => (int)((microtime(true) - $started) * 1000),
            ]);
            throw $e;
        }
    }

    public function modelForDefinition(Workflow $definition): AiModelConfig
    {
        foreach (AutofillPlugin::getInstance()->getSettings()->modelConfigs as $row) {
            if (!($row['enabled'] ?? false)) {
                continue;
            }
            if ($definition->modelConfigUid !== '' && ($row['uid'] ?? '') !== $definition->modelConfigUid) {
                continue;
            }
            return AutofillPlugin::getInstance()->getAiService()->createModelConfig($row);
        }
        throw new RuntimeException('The selected AI model configuration is missing or disabled.');
    }

    private function withActor(?User $actor, callable $operation, ?ElementInterface $element = null): mixed
    {
        if ($element !== null) {
            return \jtdev\craftautofill\services\fields\adapters\AbstractRelatedElementsFieldAdapter::withReferenceElement(
                $element,
                fn(): mixed => $this->withActor($actor, $operation),
            );
        }
        $session = Craft::$app->getUser();
        $previous = $session->getIdentity();
        if ($actor === null || $actor === $previous) return $operation();
        $session->setIdentity($actor);
        try { return $operation(); }
        finally { $session->setIdentity($previous); }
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
        $access = AutofillPlugin::getInstance()->getWorkflowAccess();
        $assets = new AssetInputService();
        $definition->rows = array_values(array_filter($definition->rows, static fn(array $row): bool =>
            ($row['enabled'] ?? true) && $access->canUseField($workflow, (string)($row['targetFieldUid'] ?? ''), $actor, $element, true)));
        if ($definition->rows === []) throw new RuntimeException('No output fields are available to you.');
        $layoutFields = [];
        foreach ($element->getFieldLayout()?->getCustomFields() ?? [] as $field) $layoutFields[(string)($field->layoutElement->uid ?? $field->uid)] = $field;
        $definition->contextRows = array_values(array_filter($definition->contextRows, function(array $row) use ($workflow, $definition, $element, $actor, $access, $assets, $layoutFields): bool {
            if (!($row['enabled'] ?? true)) return false;
            $uid = (string)($row['fieldUid'] ?? '');
            if (!$access->canUseField($workflow, $uid, $actor, $element, context: true)) return false;
            if (isset($layoutFields[$uid]) && !$this->canViewLinkedValue($element, $layoutFields[$uid], $actor)) return false;
            // Asset context is checked on its own, so one unavailable asset field only drops that field.
            $probe = clone $definition;
            $probe->rows = [];
            $probe->contextRows = [$row];
            try {
                $assets->collect($probe, $element, false, $actor);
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
        $assets->collect($definition, $element, false, $actor);
        return $definition;
    }

    /**
     * Relations already on the entry are visible to the editor in the field itself, so they are usable
     * context without Elements::canView() on each target. Asset file contents are checked by
     * AssetInputService::collect(). Link targets keep the check (see RelatedElementAccess).
     */
    private function canViewLinkedValue(ElementInterface $element, FieldInterface $field, User $actor): bool
    {
        $value = $element->getFieldValue((string)$field->handle);
        if (!$value instanceof \craft\fields\data\LinkData) return true;
        $related = $value->getElement();
        return !$related || Craft::$app->getElements()->canView($related, $actor);
    }

    public function normalize(string $raw, Workflow $definition, ElementInterface $element): array
    {
        return $this->normalizeResult($raw, $definition, $element)->suggestions;
    }

    private function normalizeResult(
        string $raw,
        Workflow $definition,
        ElementInterface $element,
        bool $fromModel = false,
    ): AiGenerationResult
    {
        $actor = Craft::$app->getUser()->getIdentity();
        if ($actor !== null) $definition = $this->definitionForActor($definition, $element, $actor);
        $result = AutofillPlugin::getInstance()->getAiService()->responseNormalizer->normalizeForElement($raw, $definition, $element, $fromModel);
        if (!$result->success) {
            throw new RuntimeException($result->error ?? 'The response could not be read.');
        }
        return $result;
    }

    public function normalizePreview(string $raw, Workflow $definition, ElementInterface $element): array
    {
        $suggestions = $this->normalize($raw, $definition, $element);
        foreach ($suggestions as &$suggestion) {
            if ($this->matchesSavedValue($element, $suggestion)) $suggestion['state'] = 'unchanged';
        }
        unset($suggestion);
        return $suggestions;
    }

    public function apply(Workflow $definition, ElementInterface $element, array $suggestion, ?User $actor = null): array
    {
        return $this->withActor($actor, fn(): array => $this->applyForActor($definition, $element, $suggestion, $actor), $element);
    }

    /**
     * Builds the review dialog’s side-by-side comparison of the saved value and the suggestion. Every suggestion gets
     * one, so the reviewer can always see what would change. The suggestion is applied to a copy of the element in
     * memory; nothing is saved.
     *
     * @return array<string, mixed>|null Null only when the suggestion has no value.
     */
    public function comparison(ElementInterface $element, array $suggestion, ?User $actor = null): ?array
    {
        if (!array_key_exists('value', $suggestion)) {
            return null;
        }

        $uid = (string)($suggestion['targetFieldUid'] ?? '');
        $value = $suggestion['value'];
        $invalid = !empty($suggestion['validationErrors']);
        $builder = new ComparisonBuilder();

        try {
            if (str_starts_with($uid, '__native__:')) {
                $handle = substr($uid, strlen('__native__:'));
                $current = $element->getAttributes([$handle])[$handle] ?? null;
                $proposed = $invalid ? $value : $this->nativeValueForSuggestion($element, $handle, $value);
                return in_array($handle, ['title', 'slug', 'alt'], true) ? $builder->text($current, $proposed) : $builder->value($current, $proposed);
            }

            $field = null;
            foreach ($element->getFieldLayout()?->getCustomFields() ?? [] as $candidate) {
                if ((string)($candidate->layoutElement->uid ?? $candidate->uid) === $uid) {
                    $field = $candidate;
                    break;
                }
            }
            if ($field === null) {
                return $builder->auto(null, $value) + ['currentUnavailable' => true];
            }

            return $this->withActor($actor, function() use ($builder, $element, $field, $value, $invalid): array {
                $adapter = AutofillPlugin::getInstance()->getFieldAdapterService()->getAdapterForField($field);

                // SEOmatic: compare each suggested SEO value with the saved one.
                if ($adapter instanceof SeomaticFieldAdapter) {
                    return $builder->group(array_map(static fn(array $row): array => [
                        'label' => $row['label'],
                        'comparison' => $builder->text($row['current'], $row['suggested']),
                    ], $adapter->comparisonValues($field, $element, $value)));
                }

                // Addresses: one line per address. Normalizing address edits can create nested drafts, so the
                // suggestion isn't applied to a copy.
                if ($field instanceof Addresses) {
                    $saved = $element->getFieldValue($field->handle);
                    $current = $saved instanceof \craft\elements\db\ElementQueryInterface ? (clone $saved)->status(null)->all() : [];
                    $rows = $adapter !== null ? $adapter->normalizeSuggestion($field, $value) : $value;
                    return $builder->addresses($current, is_array($rows) ? $rows : []);
                }

                // Invalid suggestions can’t be applied, so show the raw value against the saved one.
                if ($invalid || $adapter === null) {
                    return $builder->auto($field->serializeValue($element->getFieldValue($field->handle), $element), $value);
                }

                $candidate = clone $element;
                $candidate->setFieldValue($field->handle, $element->getFieldValue($field->handle));
                $adapter->applySuggestionToEntry($field, $candidate, $value);
                return $builder->field($field, $element, $candidate);
            });
        } catch (Throwable $exception) {
            Craft::warning("Autofill could not compare a suggestion: {$exception->getMessage()}", __METHOD__);
            return $builder->auto(null, $value) + ['currentUnavailable' => true];
        }
    }

    public function matchesSavedValue(ElementInterface $element, array $suggestion, ?User $actor = null): bool
    {
        if (!empty($suggestion['validationErrors']) || !array_key_exists('value', $suggestion)) {
            return false;
        }

        $uid = (string)($suggestion['targetFieldUid'] ?? '');
        try {
            if (str_starts_with($uid, '__native__:')) {
                $handle = substr($uid, strlen('__native__:'));
                $proposed = $this->nativeValueForSuggestion($element, $handle, $suggestion['value']);
                $current = $element->getAttributes([$handle])[$handle] ?? null;
                if ($proposed instanceof \DateTimeInterface && $current instanceof \DateTimeInterface) {
                    return $proposed->getTimestamp() === $current->getTimestamp();
                }
                return $proposed === $current;
            }

            foreach ($element->getFieldLayout()?->getCustomFields() ?? [] as $field) {
                if ((string)($field->layoutElement->uid ?? $field->uid) === $uid) {
                    return $this->withActor($actor, fn(): bool => $this->matchesCustomField($element, $field, $suggestion['value']), $element);
                }
            }
        } catch (Throwable) {
            // An uncertain comparison must leave the suggestion available for review.
        }
        return false;
    }

    private function matchesCustomField(ElementInterface $element, FieldInterface $field, mixed $value): bool
    {
        $adapter = AutofillPlugin::getInstance()->getFieldAdapterService()->getAdapterForField($field);
        if ($adapter === null) return false;

        $current = $element->getFieldValue($field->handle);
        $before = $field->serializeValue($current, $element);
        // Adapters prepare an assignment in memory. Use an isolated element so
        // the comparison takes the same path as apply without saving content.
        $candidate = clone $element;
        $candidate->setFieldValue($field->handle, $current);
        $assignment = $adapter->applySuggestionToEntry($field, $candidate, $value);
        if ($field instanceof Addresses) {
            // Normalizing address edits on a draft can create nested drafts.
            // Only compare patches that retain the same existing IDs and order.
            if (!is_array($before) || !is_array($assignment) || array_keys($before) !== array_keys($assignment)) return false;
            foreach ($assignment as $id => $patch) {
                if (!is_int($id)) return false;
                foreach ($patch as $key => $item) {
                    if (($before[$id][$key] ?? null) !== $item) return false;
                }
            }
            return true;
        }
        $after = $field->serializeValue($candidate->getFieldValue($field->handle), $candidate);

        return $this->comparableValue($before) === $this->comparableValue($after);
    }

    private function comparableValue(mixed $value): string
    {
        return Json::encode($this->sortObjectKeys(Json::decode(Json::encode($value), false)));
    }

    private function sortObjectKeys(mixed $value): mixed
    {
        if ($value instanceof \stdClass) {
            $properties = get_object_vars($value);
            ksort($properties, SORT_STRING);
            return (object)array_map($this->sortObjectKeys(...), $properties);
        }
        return is_array($value) ? array_map($this->sortObjectKeys(...), $value) : $value;
    }

    private function nativeValueForSuggestion(ElementInterface $element, string $handle, mixed $value): mixed
    {
        $allowed = $element instanceof Asset ? ['title', 'alt'] : ['title', 'slug', 'enabled', 'postDate', 'expiryDate'];
        if (!in_array($handle, $allowed, true)) {
            throw new RuntimeException('This native property cannot be changed by this workflow.');
        }
        if (in_array($handle, ['postDate', 'expiryDate'], true)) {
            $date = $value === null || $value === '' ? null : DateTimeHelper::toDateTime($value);
            if ($date === false) throw new RuntimeException('The suggestion is not a valid date.');
            return $date;
        }
        if ($handle === 'enabled') return filter_var($value, FILTER_VALIDATE_BOOLEAN);
        if (!is_scalar($value) && $value !== null) throw new RuntimeException('The suggestion must be text.');
        return $value === null ? null : trim((string)$value);
    }

    private function applyForActor(Workflow $definition, ElementInterface $element, array $suggestion, ?User $actor = null): array
    {
        if ($actor !== null) {
            if (!Craft::$app->getElements()->canView($element, $actor) || !Craft::$app->getElements()->canSave($element, $actor)) {
                throw new RuntimeException('You do not have permission to change this content.');
            }
            if (!AutofillPlugin::getInstance()->getWorkflowAccess()->canUseField($definition, (string)($suggestion['targetFieldUid'] ?? ''), $actor, $element, true)) {
                throw new RuntimeException('You cannot edit this output field.');
            }
        } else {
            $this->assertCanSave($element);
            $actor = Craft::$app->getUser()->getIdentity();
            if ($actor !== null) {
                $access = AutofillPlugin::getInstance()->getWorkflowAccess();
                if (!$access->can($actor, 'review')) throw new RuntimeException('You do not have permission to apply suggestions.');
                $workflow = AutofillPlugin::getInstance()->getWorkflowService()->getByHandle($definition->handle);
                if ($workflow !== null && !$access->isSharedWith($workflow, $actor)) throw new RuntimeException('This workflow is unavailable.');
                if (!$access->canUseField($workflow ?? $definition, (string)($suggestion['targetFieldUid'] ?? ''), $actor, $element, true)) throw new RuntimeException('You cannot edit this output field.');
            }
        }
        if (!$element instanceof Entry && !$element instanceof Asset) {
            throw new RuntimeException('Unsupported content type.');
        }
        $uid = (string)($suggestion['targetFieldUid'] ?? '');
        $row = null;
        foreach ($definition->rows as $candidate) {
            if (($candidate['targetFieldUid'] ?? '') === $uid && ($candidate['enabled'] ?? true)) {
                $row = $candidate;
                break;
            }
        }
        if ($row === null || !array_key_exists('value', $suggestion)) {
            throw new RuntimeException('The suggestion must have a value and target a configured output field.');
        }
        $value = \jtdev\craftautofill\services\ai\SuggestionValueGuard::checked($definition, $element, $uid, $suggestion);
        if (str_starts_with($uid, '__native__:')) {
            $handle = substr($uid, strlen('__native__:'));
            $value = $this->nativeValueForSuggestion($element, $handle, $value);
            $current = $element->getAttributes([$handle])[$handle] ?? null;
            if (!($row['overrideCurrentValue'] ?? true) && !FieldValuePresence::isEmpty($current, $element)) {
                throw new RuntimeException('This workflow preserves the existing field value.');
            }
            $element->setAttributes([$handle => $value], false);
            $changedAttribute = $handle;
        } else {
            $field = AutofillPlugin::getInstance()->getEntryTypeFieldResolverService()->resolveForWorkflow($definition, $uid);
            if ($field === null) {
                throw new RuntimeException('The configured output field is no longer available.');
            }
            $isInLayout = false;
            foreach ($element->getFieldLayout()?->getCustomFields() ?? [] as $layoutField) {
                if (($layoutField->layoutElement->uid ?? $layoutField->uid) === $uid) { $isInLayout = true; }
            }
            if (!$isInLayout) {
                throw new RuntimeException('The output field is not part of this content layout.');
            }
            $layoutElement = $field->layoutElement;
            if (!Craft::$app->getRequest()->getIsConsoleRequest() && $layoutElement !== null &&
                (!$layoutElement->showInForm($element) || (method_exists($layoutElement, 'editable') && !$layoutElement->editable($element)))) {
                throw new RuntimeException('You cannot edit this output field.');
            }
            $handle = $field->handle;
            $current = $element->getFieldValue($handle);
            if (!($row['overrideCurrentValue'] ?? true) && !FieldValuePresence::isEmpty($current, $element, $field)) {
                throw new RuntimeException('This workflow preserves the existing field value.');
            }
            $adapter = AutofillPlugin::getInstance()->getFieldAdapterService()->getAdapterForField($field);
            if ($adapter === null) {
                throw new RuntimeException('The configured field type is unsupported.');
            }
            $value = $adapter->applySuggestionToEntry($field, $element, $value);
            $changedAttribute = 'field:' . $handle;
        }
        $this->saveChangedAttribute($element, $changedAttribute);
        return ['elementId' => (int)$element->id, 'targetFieldUid' => $uid, 'savedValue' => $value];
    }

    /**
     * Validates only the attribute Autofill changed, then saves. Unrelated problems an editor hasn't fixed yet
     * (like another empty required field on a draft) don't block applying, but invalid generated values do.
     */
    private function saveChangedAttribute(ElementInterface $element, string $attribute): void
    {
        $previousScenario = $element->getScenario();
        // Required-field rules only apply to live content, matching how Craft saves drafts and disabled content.
        $isLive = !$element->getIsDraft() && $element->enabled && $element->getEnabledForSite();
        $element->setScenario($isLive ? \craft\base\Element::SCENARIO_LIVE : \craft\base\Element::SCENARIO_DEFAULT);
        try {
            if (!$element->validate([$attribute])) {
                throw new RuntimeException(implode(' ', $element->getErrorSummary(true)) ?: 'The suggestion is not a valid value for this field.');
            }
        } finally {
            $element->setScenario($previousScenario);
        }
        // Validation already ran for the changed attribute. Update the search index so applied text is searchable.
        // Automations ignore saves made while applying results, so a run can't trigger another run.
        self::$applying++;
        try {
            $saved = Craft::$app->getElements()->saveElement($element, false, false, true);
        } finally {
            self::$applying--;
        }
        if (!$saved) {
            throw new RuntimeException(implode(' ', $element->getErrorSummary(true)) ?: 'The suggestion could not be saved.');
        }
    }
}
