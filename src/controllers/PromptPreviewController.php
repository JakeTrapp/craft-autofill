<?php

declare(strict_types=1);

namespace jtdev\craftautofill\controllers;

use Craft;
use craft\web\Controller;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\helpers\ErrorMessage;
use jtdev\craftautofill\fields\AutofillField;
use jtdev\craftautofill\models\Workflow;
use RuntimeException;
use Throwable;
use yii\web\Response;

class PromptPreviewController extends Controller
{
    public function actionBuildPrompt(): Response
    {
        $this->requireCpRequest();
        $this->requirePostRequest();
        $this->requireAcceptsJson();
        $this->requirePermission('accessPlugin-autofill');

        try {
            $body = Craft::$app->getRequest()->getBodyParams();
            $fieldId = (int)($body['fieldId'] ?? 0);
            $entryIdRaw = $body['entryId'] ?? null;
            $siteIdRaw = $body['siteId'] ?? null;
            $entryId = is_numeric($entryIdRaw) && (int)$entryIdRaw > 0 ? (int)$entryIdRaw : null;
            $siteId = is_numeric($siteIdRaw) && (int)$siteIdRaw > 0 ? (int)$siteIdRaw : null;

            if ($fieldId <= 0) {
                return $this->asJson([
                    'success' => false,
                    'error' => 'Autofill field ID was invalid.',
                ]);
            }

            $plugin = AutofillPlugin::getInstance();
            $userPrompt = (string)($body['userPrompt'] ?? '');
            $authorized = $plugin->getWorkflowRuntimeService()->authorizeField($fieldId, $entryId, $siteId);
            $prompt = $authorized !== null
                ? $plugin->getWorkflowRuntimeService()->preview($authorized[0], $authorized[1], $userPrompt)
                : $plugin->getAiService()->buildAutofillPromptPreview($userPrompt, $fieldId, $entryId, $siteId);

            return $this->asJson([
                'success' => true,
                'prompt' => $prompt,
            ]);
        } catch (Throwable $exception) {
            Craft::error($exception->getMessage(), __METHOD__);

            return $this->asJson([
                'success' => false,
                'error' => ErrorMessage::forUser($exception, 'Could not build prompt preview.'),
            ]);
        }
    }

    public function actionGenerateSuggestions(): Response
    {
        $this->requireCpRequest();
        $this->requirePostRequest();
        $this->requireAcceptsJson();
        $this->requirePermission('accessPlugin-autofill');
        try {
            $body = Craft::$app->getRequest()->getBodyParams();
            $plugin = AutofillPlugin::getInstance();
            $workflow = $this->savedWorkflow((int)($body['fieldId'] ?? 0));
            $element = Craft::$app->getElements()->getElementById((int)($body['entryId'] ?? 0), \craft\elements\Entry::class, isset($body['siteId']) ? (int)$body['siteId'] : null);
            if (!$element) throw new RuntimeException('Save the content before starting Autofill.');
            $run = $plugin->getWorkflowRunService()->start($workflow, $element, Craft::$app->getUser()->getIdentity(), (string)($body['userPrompt'] ?? ''), editorRun: true);
            return $this->asJson(['success' => true, 'run' => $plugin->getWorkflowRunService()->payload($run, Craft::$app->getUser()->getIdentity())]);
        } catch (Throwable $error) {
            return $this->asJson(['success' => false, 'error' => ErrorMessage::forUser($error)]);
        }
    }

    private function savedWorkflow(int $fieldId): Workflow
    {
        $field = Craft::$app->getFields()->getFieldById($fieldId);
        if (!$field instanceof AutofillField) {
            throw new RuntimeException(sprintf('Autofill field %d could not be found.', $fieldId));
        }
        if ($field->workflowHandle === '') {
            throw new RuntimeException('Select a saved workflow before starting Autofill.');
        }
        return AutofillPlugin::getInstance()->getWorkflowService()->getByHandle($field->workflowHandle)
            ?? throw new RuntimeException('This Autofill workflow is unavailable.');
    }
}
