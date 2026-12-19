<?php

declare(strict_types=1);

namespace modules\autofilltestbench\console\controllers;

use Craft;
use craft\base\FieldInterface;
use craft\console\Controller;
use craft\elements\Category;
use craft\elements\Entry;
use craft\elements\Asset;
use craft\elements\Tag;
use craft\elements\User;
use craft\fieldlayoutelements\CustomField;
use craft\fieldlayoutelements\entries\EntryTitleField;
use craft\fields\Addresses;
use craft\fields\Checkboxes;
use craft\fields\Color;
use craft\fields\Country;
use craft\fields\Date;
use craft\fields\Dropdown;
use craft\fields\Email;
use craft\fields\Entries;
use craft\fields\Json;
use craft\fields\Lightswitch;
use craft\fields\Money;
use craft\fields\MultiSelect;
use craft\fields\Number;
use craft\fields\PlainText;
use craft\fields\RadioButtons;
use craft\fields\Table;
use craft\fields\Time;
use craft\helpers\StringHelper;
use craft\models\EntryType;
use craft\models\CategoryGroup;
use craft\models\CategoryGroup_SiteSettings;
use craft\models\FieldLayout;
use craft\models\FieldLayoutTab;
use craft\models\Section;
use craft\models\Section_SiteSettings;
use craft\models\TagGroup;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\fields\AutofillField;
use jtdev\craftautofill\models\Workflow;
use Tests\Support\AssetTestProject;
use Tests\Support\TestProject;
use RuntimeException;
use yii\console\ExitCode;

final class SeedController extends Controller
{
    public $defaultAction = 'index';

    public function actionIndex(): int
    {
        if (Craft::$app->getEntries()->getSectionByHandle('autofillSamples') !== null) {
            $this->stdout("Sample project already exists.\n");
            return ExitCode::OK;
        }

        Craft::$app->getPlugins()->switchEdition('autofill', AutofillPlugin::EDITION_PRO);
        $siteId = (int)Craft::$app->getSites()->getPrimarySite()->id;
        $relationSources = $this->createRelatedElementSamples($siteId);
        $fields = $this->createFields($relationSources);
        foreach ($fields as $field) {
            if (!Craft::$app->getFields()->saveField($field)) {
                throw new RuntimeException(sprintf(
                    'Could not save %s: %s',
                    $field->name,
                    implode(' ', $field->getErrorSummary(true)),
                ));
            }
        }

        $autofill = new AutofillField([
            'name' => 'Generate with Autofill',
            'handle' => 'generateWithAutofill',
            'globalPrompt' => 'Create realistic sample content for this test entry.',
        ]);
        if (!Craft::$app->getFields()->saveField($autofill)) {
            throw new RuntimeException('Could not save the sample Autofill field.');
        }

        $layout = new FieldLayout(['type' => Entry::class]);
        $tab = new FieldLayoutTab(['name' => 'Autofill fields']);
        $layout->setTabs([$tab]);
        $tab->setElements([
            new EntryTitleField(),
            ...array_map(static fn(FieldInterface $field) => new CustomField($field), [...$fields, $autofill]),
        ]);

        $entryType = new EntryType([
            'name' => 'Autofill Sample',
            'handle' => 'autofillSample',
            'uid' => StringHelper::UUID(),
        ]);
        $entryType->setFieldLayout($layout);
        foreach ($entryType->getFieldLayout()->getCustomFields() as $layoutField) {
            if ($layoutField instanceof AutofillField) {
                $layoutField->entryTypeUid = (string)$entryType->uid;
            }
        }
        $this->saveEntryType($entryType, false);

        $entryType = Craft::$app->getEntries()->getEntryTypeByUid((string)$entryType->uid);
        if (!$entryType instanceof EntryType) {
            throw new RuntimeException('Could not reload the sample entry type after its first save.');
        }

        $rows = [];
        $autofillInstance = null;
        foreach ($entryType->getFieldLayout()->getCustomFields() as $field) {
            if ($field instanceof AutofillField) {
                $autofillInstance = $field;
                continue;
            }
            $rows[] = [
                'targetFieldUid' => (string)($field->layoutElement->uid ?? $field->uid),
                'prompt' => 'Generate a useful value for ' . $field->name . '.',
                'requiresApproval' => true,
                'overrideCurrentValue' => true,
            ];
        }
        if (!$autofillInstance instanceof AutofillField) {
            throw new RuntimeException('Could not find the Autofill layout field after saving the sample entry type.');
        }
        $autofill->entryTypeUid = (string)$entryType->uid;
        $autofill->rows = $rows;
        if (!Craft::$app->getFields()->saveField($autofill)) {
            throw new RuntimeException('Could not save the configured sample Autofill field.');
        }
        $autofillInstance->entryTypeUid = (string)$entryType->uid;
        $autofillInstance->rows = $rows;
        $this->saveEntryType($entryType);
        AutofillPlugin::getInstance()->getWorkflowService()->migrateLegacyFields();

        $section = new Section([
            'name' => 'Autofill Samples',
            'handle' => 'autofillSamples',
            'type' => Section::TYPE_CHANNEL,
            'enableVersioning' => true,
        ]);
        $section->setEntryTypes([$entryType]);
        $section->setSiteSettings([new Section_SiteSettings([
            'siteId' => $siteId,
            'enabledByDefault' => true,
            'hasUrls' => true,
            'uriFormat' => 'autofill-samples/{slug}',
            'template' => 'autofill-samples/_entry',
        ])]);
        if (!Craft::$app->getEntries()->saveSection($section)) {
            throw new RuntimeException('Could not save the sample section: ' . implode(' ', $section->getErrorSummary(true)));
        }

        foreach (['Empty sample', 'Partially filled sample'] as $index => $title) {
            $entry = new Entry([
                'sectionId' => $section->id,
                'typeId' => $entryType->id,
                'siteId' => $siteId,
                'title' => $title,
                'slug' => StringHelper::toKebabCase($title),
            ]);
            if ($index === 1) {
                $entry->setFieldValue('plainTextSample', 'Existing content for override tests.');
            }
            if (!Craft::$app->getElements()->saveElement($entry)) {
                throw new RuntimeException('Could not save a sample entry: ' . implode(' ', $entry->getErrorSummary(true)));
            }
        }

        $this->stdout("Created the sample fields, Autofill configuration, and two entries.\n");
        return ExitCode::OK;
    }

    /** Seed a deterministic CP login and entry for Playwright tests in the local browser DB. */
    public function actionBrowser(): int
    {
        $username = 'autofill-browser-admin';
        $password = 'autofill-browser-test-password';
        $user = User::find()->username($username)->one();
        if (!$user instanceof User) {
            $user = new User();
            $user->username = $username;
            $user->email = 'autofill-browser-admin@example.test';
        }
        $user->admin = true;
        $user->enabled = true;
        $user->newPassword = $password;
        if (!Craft::$app->getElements()->saveElement($user, false, false, false)) {
            throw new RuntimeException('Could not save the browser test administrator: ' . implode(' ', $user->getErrorSummary(true)));
        }
        Craft::$app->getUsers()->activateUser($user);

        $entrySuffix = substr(str_replace('-', '', StringHelper::UUID()), 0, 8);
        $project = TestProject::create(new PlainText([
            'name' => 'Browser generated summary',
            'handle' => 'browserGeneratedSummary' . $entrySuffix,
        ]));
        $browserEntryType = $project['entry']->getType();
        $browserOutputFields = [
            new Lightswitch(['name' => 'Browser enabled', 'handle' => 'browserEnabled' . $entrySuffix]),
            new Dropdown([
                'name' => 'Browser status',
                'handle' => 'browserStatus' . $entrySuffix,
                'options' => [
                    ['label' => 'Ready', 'value' => 'ready'],
                    ['label' => 'Queued', 'value' => 'queued'],
                ],
            ]),
            new Json(['name' => 'Browser JSON', 'handle' => 'browserJson' . $entrySuffix]),
            new Table([
                'name' => 'Browser table',
                'handle' => 'browserTable' . $entrySuffix,
                'columns' => [
                    'col1' => ['heading' => 'Label', 'handle' => 'label', 'type' => 'singleline'],
                    'col2' => ['heading' => 'Amount', 'handle' => 'amount', 'type' => 'number'],
                ],
            ]),
        ];
        if (Craft::$app->getPlugins()->isPluginEnabled('ckeditor')) {
            $browserOutputFields[] = new \craft\ckeditor\Field([
                'name' => 'Browser rich text',
                'handle' => 'browserRichText' . $entrySuffix,
            ]);
        }
        foreach ($browserOutputFields as $browserOutputField) {
            if (!Craft::$app->getFields()->saveField($browserOutputField)) {
                throw new RuntimeException('Could not save browser output field: ' . implode(' ', $browserOutputField->getErrorSummary(true)));
            }
        }
        $browserLayout = $browserEntryType->getFieldLayout();
        $browserTabs = $browserLayout->getTabs();
        $browserTab = $browserTabs[0];
        $browserTab->setElements([
            ...$browserTab->getElements(),
            ...array_map(static fn(FieldInterface $field): CustomField => new CustomField($field), $browserOutputFields),
        ]);
        $browserEntryType->setFieldLayout($browserLayout);
        $this->saveEntryType($browserEntryType);
        AutofillPlugin::getInstance()->getWorkflowService()->migrateLegacyFields();

        $entry = $project['entry'];
        $section = Craft::$app->getEntries()->getSectionById((int)$entry->sectionId);
        $entryWorkflow = AutofillPlugin::getInstance()->getWorkflowService()->getByHandle($project['autofill']->workflowHandle);
        if ($entryWorkflow !== null) {
            $entryWorkflow->showOnSidebar = true;
            AutofillPlugin::getInstance()->getWorkflowService()->saveWorkflow($entryWorkflow);
        }
        $image = imagecreatetruecolor(2, 2);
        $pixel = imagecolorallocate($image, 40, 110, 180);
        imagefill($image, 0, 0, $pixel);
        ob_start();
        imagepng($image);
        $browserImage = (string)ob_get_clean();
        imagedestroy($image);
        $assetFixture = AssetTestProject::createVolumeWithAssets([
            'browser-test.png' => $browserImage,
            'browser-bulk.png' => $browserImage,
            'browser-archive.png' => $browserImage,
        ], public: true);
        [$asset, $bulkAsset, $archiveAsset] = $assetFixture['assets'];
        $assetCaption = $assetFixture['volume']->getFieldLayout()->getCustomFields()[0];
        $assetCaptionUid = (string)($assetCaption->layoutElement->uid ?? $assetCaption->uid);
        $assetSuffix = substr(str_replace('-', '', (string)$assetFixture['volume']->uid), 0, 8);
        $assetWorkflow = new Workflow([
            'handle' => 'browserAssetWorkflow' . $assetSuffix,
            'name' => 'Browser asset workflow',
            'description' => 'Generate accessible alt text and captions.',
            'scope' => 'asset',
            'volumeUid' => (string)$assetFixture['volume']->uid,
            'rows' => [[
                'targetFieldUid' => '__native__:alt',
                'prompt' => 'Write accessible alt text for the image.',
                'requiresApproval' => true,
                'overrideCurrentValue' => true,
            ], [
                'targetFieldUid' => $assetCaptionUid,
                'prompt' => 'Write a short caption for the image.',
                'requiresApproval' => true,
                'overrideCurrentValue' => true,
            ]],
            'contextRows' => [[
                'fieldUid' => '__asset__:file',
                'prompt' => 'Inspect the current image.',
                'enabled' => true,
                'assets' => ['metadata' => ['filename'], 'includeFile' => true, 'maxFiles' => 1],
            ]],
        ]);
        $workflowService = AutofillPlugin::getInstance()->getWorkflowService();
        if (!$workflowService->saveWorkflow($assetWorkflow)) {
            throw new RuntimeException('Could not save the browser asset workflow: ' . implode(' ', $assetWorkflow->getFirstErrors()));
        }
        $assetAutofillField = new AutofillField([
            'name' => 'Generate asset copy',
            'handle' => 'generateAssetCopy' . $assetSuffix,
            'workflowHandle' => $assetWorkflow->handle,
        ]);
        if (!Craft::$app->getFields()->saveField($assetAutofillField)) {
            throw new RuntimeException('Could not save the browser asset Autofill field: ' . implode(' ', $assetAutofillField->getErrorSummary(true)));
        }
        $assetLayout = $assetFixture['volume']->getFieldLayout();
        $assetTab = $assetLayout->getTabs()[0];
        $assetTab->setElements([...$assetTab->getElements(), new CustomField($assetAutofillField)]);
        $assetFixture['volume']->setFieldLayout($assetLayout);
        if (!Craft::$app->getVolumes()->saveVolume($assetFixture['volume'])) {
            throw new RuntimeException('Could not attach the browser Autofill field to the asset volume.');
        }

        $editorUsername = 'autofill-browser-editor';
        $editorPassword = 'autofill-browser-editor-password';
        $editor = User::find()->username($editorUsername)->one();
        if (!$editor instanceof User) {
            $editor = new User();
            $editor->username = $editorUsername;
            $editor->email = 'autofill-browser-editor@example.test';
        }
        $editor->admin = false;
        $editor->enabled = true;
        $editor->newPassword = $editorPassword;
        if (!Craft::$app->getElements()->saveElement($editor, false, false, false)) {
            throw new RuntimeException('Could not save the browser test editor: ' . implode(' ', $editor->getErrorSummary(true)));
        }
        Craft::$app->getUsers()->activateUser($editor);
        if ($section !== null) {
            Craft::$app->getUserPermissions()->saveUserPermissions((int)$editor->id, [
                'accessCp',
                'viewEntries:' . $section->uid,
                'saveEntries:' . $section->uid,
            ]);
        }

        $manager = User::find()->username('autofill-browser-manager')->one() ?? new User(['username' => 'autofill-browser-manager', 'email' => 'autofill-browser-manager@example.test']);
        $manager->admin = false;
        $manager->enabled = true;
        $manager->newPassword = 'autofill-browser-manager-password';
        if (!Craft::$app->getElements()->saveElement($manager, false, false, false)) throw new RuntimeException('Could not save the workflow manager fixture.');
        Craft::$app->getUsers()->activateUser($manager);
        $managerPermissions = ['accessCp', 'accessPlugin-autofill'];
        foreach (['view', 'viewOthers', 'create', 'edit', 'editOthers', 'run', 'bulk', 'review', 'reviewOthers'] as $permission) $managerPermissions[] = 'autofill-' . $permission;
        foreach (['viewEntries', 'saveEntries', 'viewPeerEntries', 'savePeerEntries'] as $permission) $managerPermissions[] = $permission . ':' . $section->uid;
        Craft::$app->getUserPermissions()->saveUserPermissions((int)$manager->id, $managerPermissions);
        $protected = new Workflow([
            'handle' => 'browser-protected-automatic-' . $assetSuffix, 'name' => 'Protected automatic outputs',
            'ownerId' => (int)$manager->id, 'entryTypeUid' => (string)$entry->getType()->uid,
            'rows' => [
                ['targetFieldUid' => $project['targetUid'], 'prompt' => 'Protected automatic instructions', 'requiresApproval' => false],
                ['targetFieldUid' => '__native__:title', 'prompt' => 'Editable review instructions', 'requiresApproval' => true],
            ],
        ]);
        if (!$workflowService->saveWorkflow($protected)) throw new RuntimeException('Could not save the protected workflow fixture.');
        $reviewScenarios = $this->seedReviewScenarios((int)$user->id);
        $fieldTypeScenarios = $this->seedFieldTypeScenarios((int)$user->id);

        $this->stdout(json_encode([
            'username' => $username,
            'password' => $password,
            'managerUsername' => $manager->username,
            'managerPassword' => 'autofill-browser-manager-password',
            'protectedWorkflowHandle' => $protected->handle,
            'editorUsername' => $editorUsername,
            'editorPassword' => $editorPassword,
            'entryId' => (int)$entry->id,
            'siteId' => (int)$entry->siteId,
            'sectionId' => (int)$entry->sectionId,
            'entryTypeId' => (int)$entry->typeId,
            'entryTypeUid' => (string)$entry->getType()->uid,
            'autofillFieldId' => (int)$project['autofill']->id,
            'sectionHandle' => (string)$section?->handle,
            'workflowHandle' => (string)$project['autofill']->workflowHandle,
            'sidebarWorkflowHandle' => (string)$project['autofill']->workflowHandle,
            'targetFieldHandle' => (string)$project['target']->handle,
            'outputFields' => array_map(static fn(FieldInterface $field): array => [
                'name' => (string)$field->name,
                'handle' => (string)$field->handle,
            ], $browserOutputFields),
            'editorPath' => sprintf('/admin/entries/%s/%d-%d', (string)$section?->handle, (int)$entry->id, (int)$entry->siteId),
            'assetId' => (int)$asset->id,
            'bulkAsset' => ['id' => (int)$bulkAsset->id, 'path' => $bulkAsset->getCpEditUrl()],
            'archiveAsset' => ['id' => (int)$archiveAsset->id, 'path' => $archiveAsset->getCpEditUrl()],
            'volumeUid' => (string)$assetFixture['volume']->uid,
            'assetWorkflowHandle' => $assetWorkflow->handle,
            'assetAutofillFieldId' => (int)$assetAutofillField->id,
            'assetCaptionFieldHandle' => (string)$assetCaption->handle,
            'assetEditorPath' => (string)$asset->getCpEditUrl(),
            'reviewScenarios' => $reviewScenarios,
            'fieldTypeScenarios' => $fieldTypeScenarios,
        ], JSON_THROW_ON_ERROR) . "\n");
        return ExitCode::OK;
    }

    /**
     * A "Review scenarios" entry for looking at the review dialog by hand: a short text edit, an empty field filled,
     * long text with a few edits, a lightswitch, tags added and removed, and a dropdown. Its workflow's rows ask
     * for approval, and the fixture provider answers them from review-scenarios.json, so a run needs no AI.
     *
     * @return array{editorPath: string, workflowHandle: string}
     */
    private function seedReviewScenarios(int $ownerId): array
    {
        $suffix = substr(str_replace('-', '', StringHelper::UUID()), 0, 8);
        $siteId = (int)Craft::$app->getSites()->getPrimarySite()->id;
        $tagGroup = new TagGroup(['name' => 'Review scenario tags', 'handle' => 'reviewScenarioTags' . $suffix]);
        $tagGroup->setFieldLayout(new FieldLayout(['type' => Tag::class]));
        if (!Craft::$app->getTags()->saveTagGroup($tagGroup)) {
            throw new RuntimeException('Could not save the review scenario tag group.');
        }
        $tags = [];
        foreach (['Hiking', 'Winter', 'Lakes', 'Family'] as $title) {
            $tag = new Tag(['groupId' => $tagGroup->id, 'siteId' => $siteId, 'title' => $title]);
            if (!Craft::$app->getElements()->saveElement($tag)) {
                throw new RuntimeException("Could not save the review scenario tag $title.");
            }
            $tags[$title] = (int)$tag->id;
        }

        $fields = [
            'headline' => new PlainText(['name' => 'Scenario headline', 'handle' => 'scenarioHeadline' . $suffix]),
            'subtitle' => new PlainText(['name' => 'Scenario subtitle', 'handle' => 'scenarioSubtitle' . $suffix]),
            // Long plain text, since the testbench doesn't enable CKEditor. Review Kit's own browser test covers rich text.
            'body' => new PlainText(['name' => 'Scenario body', 'handle' => 'scenarioBody' . $suffix, 'multiline' => true, 'initialRows' => 8]),
            'featured' => new Lightswitch(['name' => 'Scenario featured', 'handle' => 'scenarioFeatured' . $suffix]),
            'tags' => new \craft\fields\Tags(['name' => 'Scenario tags', 'handle' => 'scenarioTags' . $suffix, 'source' => 'taggroup:' . $tagGroup->uid]),
            'difficulty' => new Dropdown(['name' => 'Scenario difficulty', 'handle' => 'scenarioDifficulty' . $suffix, 'options' => [
                ['label' => 'Easy', 'value' => 'easy', 'default' => true],
                ['label' => 'Moderate', 'value' => 'moderate', 'default' => false],
                ['label' => 'Hard', 'value' => 'hard', 'default' => false],
            ]]),
        ];
        foreach ($fields as $field) {
            if (!Craft::$app->getFields()->saveField($field)) {
                throw new RuntimeException('Could not save review scenario field: ' . implode(' ', $field->getErrorSummary(true)));
            }
        }
        $layout = new FieldLayout(['type' => Entry::class]);
        $tab = new FieldLayoutTab(['name' => 'Content']);
        $layout->setTabs([$tab]);
        $tab->setElements([new EntryTitleField(), ...array_map(static fn(FieldInterface $field): CustomField => new CustomField($field), array_values($fields))]);
        $entryType = new EntryType(['name' => 'Review scenarios', 'handle' => 'reviewScenarios' . $suffix]);
        $entryType->setFieldLayout($layout);
        $this->saveEntryType($entryType);
        $section = new Section([
            'name' => 'Review scenarios',
            'handle' => 'reviewScenarios' . $suffix,
            'type' => Section::TYPE_CHANNEL,
            'enableVersioning' => false,
        ]);
        $section->setEntryTypes([$entryType]);
        $section->setSiteSettings([new Section_SiteSettings(['siteId' => $siteId, 'enabledByDefault' => true, 'hasUrls' => false])]);
        if (!Craft::$app->getEntries()->saveSection($section)) {
            throw new RuntimeException('Could not save the review scenarios section: ' . implode(' ', $section->getErrorSummary(true)));
        }

        $paragraph = static fn(int $n): string => "Section $n follows the river path past the old mill, where walkers stop to read the weathered sign about the flood of 1952 and the families who rebuilt the bridge stone by stone.";
        $entry = new Entry(['sectionId' => $section->id, 'typeId' => $entryType->id, 'siteId' => $siteId, 'title' => 'Review scenarios', 'enabled' => true]);
        $entry->setFieldValues([
            $fields['headline']->handle => 'Ridge Trail loop',
            $fields['subtitle']->handle => '',
            $fields['body']->handle => implode("\n\n", array_map($paragraph, range(1, 12))),
            $fields['featured']->handle => false,
            $fields['tags']->handle => [$tags['Hiking'], $tags['Winter']],
            $fields['difficulty']->handle => 'easy',
        ]);
        if (!Craft::$app->getElements()->saveElement($entry)) {
            throw new RuntimeException('Could not save the review scenarios entry: ' . implode(' ', $entry->getErrorSummary(true)));
        }

        $savedType = Craft::$app->getEntries()->getEntryTypeById((int)$entryType->id);
        $rows = [];
        foreach ($savedType?->getFieldLayout()->getCustomFields() ?? [] as $field) {
            $rows[] = [
                'targetFieldUid' => (string)($field->layoutElement->uid ?? $field->uid),
                'prompt' => 'AUTOFILL_REVIEW_SCENARIOS',
                'requiresApproval' => true,
                'overrideCurrentValue' => true,
            ];
        }
        $workflow = new Workflow([
            'handle' => 'review-scenarios-' . strtolower($suffix),
            'name' => 'Review scenarios',
            'description' => 'Hand-written suggestions for checking the review dialog.',
            'ownerId' => $ownerId,
            'entryTypeUid' => (string)$entryType->uid,
            'rows' => $rows,
        ]);
        $workflow->showOnSidebar = true;
        if (!AutofillPlugin::getInstance()->getWorkflowService()->saveWorkflow($workflow)) {
            throw new RuntimeException('Could not save the review scenarios workflow: ' . implode(' ', $workflow->getFirstErrors()));
        }

        return [
            'editorPath' => sprintf('/admin/entries/%s/%d-%d', (string)$section->handle, (int)$entry->id, $siteId),
            'workflowHandle' => (string)$workflow->handle,
        ];
    }

    /**
     * An "Every field type" entry for looking at the review dialog by hand: one field of every type Autofill fills,
     * plus the native Title, Slug, Post Date, Expiration Date and Enabled. Suggestions come from review-scenarios.json.
     * CKEditor and SEOmatic fields are added only when those plugins are installed (the preview installs both).
     *
     * @return array{editorPath: string, workflowHandle: string}
     */
    private function seedFieldTypeScenarios(int $ownerId): array
    {
        $suffix = substr(str_replace('-', '', StringHelper::UUID()), 0, 8);
        $siteId = (int)Craft::$app->getSites()->getPrimarySite()->id;
        $plugins = Craft::$app->getPlugins();

        // Related things to pick from: trails (entries), regions (categories) and photos (assets).
        $trailType = new EntryType(['name' => 'Trail', 'handle' => 'scenarioTrail' . $suffix]);
        $trailType->setFieldLayout(new FieldLayout(['type' => Entry::class]));
        $this->saveEntryType($trailType);
        $trailSection = new Section(['name' => 'Scenario trails', 'handle' => 'scenarioTrails' . $suffix, 'type' => Section::TYPE_CHANNEL, 'enableVersioning' => false]);
        $trailSection->setEntryTypes([$trailType]);
        $trailSection->setSiteSettings([new Section_SiteSettings(['siteId' => $siteId, 'enabledByDefault' => true, 'hasUrls' => false])]);
        if (!Craft::$app->getEntries()->saveSection($trailSection)) {
            throw new RuntimeException('Could not save the scenario trails section.');
        }
        $trails = [];
        foreach (['Ridge Trail', 'Lakeshore Loop', 'Old Mill Path', 'North Saddle Spur'] as $title) {
            $trail = new Entry(['sectionId' => $trailSection->id, 'typeId' => $trailType->id, 'siteId' => $siteId, 'title' => $title, 'enabled' => true]);
            if (!Craft::$app->getElements()->saveElement($trail)) {
                throw new RuntimeException("Could not save the scenario trail $title.");
            }
            $trails[$title] = (int)$trail->id;
        }
        $regionGroup = new CategoryGroup(['name' => 'Scenario regions', 'handle' => 'scenarioRegions' . $suffix]);
        $regionGroup->setFieldLayout(new FieldLayout(['type' => Category::class]));
        $regionGroup->setSiteSettings([new CategoryGroup_SiteSettings(['siteId' => $siteId, 'hasUrls' => false])]);
        if (!Craft::$app->getCategories()->saveGroup($regionGroup)) {
            throw new RuntimeException('Could not save the scenario region group.');
        }
        $regions = [];
        foreach (['North Woods', 'Lake District', 'River Valley'] as $title) {
            $region = new Category(['groupId' => $regionGroup->id, 'siteId' => $siteId, 'title' => $title]);
            if (!Craft::$app->getElements()->saveElement($region)) {
                throw new RuntimeException("Could not save the scenario region $title.");
            }
            $regions[$title] = (int)$region->id;
        }
        $photos = [];
        foreach (['trailhead' => [60, 120, 70], 'lake' => [50, 110, 180], 'bridge' => [150, 110, 70]] as $name => [$r, $g, $b]) {
            $image = imagecreatetruecolor(240, 160);
            imagefill($image, 0, 0, imagecolorallocate($image, $r, $g, $b));
            ob_start();
            imagepng($image);
            $photos["$name.png"] = (string)ob_get_clean();
            imagedestroy($image);
        }
        $photoFixture = AssetTestProject::createVolumeWithAssets($photos, public: true);
        $photoIds = array_map(static fn(Asset $asset): int => (int)$asset->id, $photoFixture['assets']);

        $options = static fn(array $labels): array => array_map(
            static fn(string $value, string $label): array => ['label' => $label, 'value' => $value, 'default' => false],
            array_keys($labels),
            array_values($labels),
        );
        $definitions = [
            'story' => ['craft\\ckeditor\\Field', 'Trail story (CKEditor)', []],
            'summary' => ['craft\\ckeditor\\Field', 'Trail summary (CKEditor, empty)', []],
            'notes' => [PlainText::class, 'Trail notes (plain text)', []],
            'distance' => [Number::class, 'Distance in miles (number)', ['decimals' => 1]],
            'opens' => [Date::class, 'Opens on (date)', ['showTime' => false]],
            'start' => [Time::class, 'Guided walk starts (time)', []],
            'amenities' => [Checkboxes::class, 'Amenities (checkboxes)', ['options' => $options(['parking' => 'Parking', 'restrooms' => 'Restrooms', 'water' => 'Drinking water', 'dogs' => 'Dogs allowed'])]],
            'surface' => [RadioButtons::class, 'Surface (radio buttons)', ['options' => $options(['paved' => 'Paved', 'gravel' => 'Gravel', 'dirt' => 'Dirt'])]],
            'seasons' => [MultiSelect::class, 'Best seasons (multi-select)', ['options' => $options(['spring' => 'Spring', 'summer' => 'Summer', 'fall' => 'Fall', 'winter' => 'Winter'])]],
            'layout' => ['craft\\fields\\ButtonGroup', 'Card layout (button group)', ['options' => $options(['list' => 'List', 'grid' => 'Grid', 'map' => 'Map'])]],
            'color' => [Color::class, 'Map color (color)', ['allowCustomColors' => true]],
            'country' => [Country::class, 'Country (country)', []],
            'email' => [Email::class, 'Ranger email (email)', []],
            'fee' => [Money::class, 'Parking fee (money)', ['currency' => 'USD']],
            'shade' => ['craft\\fields\\Range', 'Shade percent (range)', ['min' => 0, 'max' => 100, 'step' => 5]],
            'icon' => ['craft\\fields\\Icon', 'Map icon (icon)', []],
            'link' => ['craft\\fields\\Link', 'Trail map link (link)', ['types' => ['url']]],
            'json' => [Json::class, 'Trail data (JSON)', []],
            'table' => [Table::class, 'Trail stops (table)', ['columns' => [
                'col1' => ['heading' => 'Stop', 'handle' => 'stop', 'type' => 'singleline'],
                'col2' => ['heading' => 'Mile', 'handle' => 'mile', 'type' => 'number'],
            ]]],
            'addresses' => [Addresses::class, 'Trailhead address (addresses)', []],
            'related' => [Entries::class, 'Related trails (entries)', ['sources' => ['section:' . $trailSection->uid]]],
            'regions' => ['craft\\fields\\Categories', 'Regions (categories)', ['source' => 'group:' . $regionGroup->uid]],
            'photos' => ['craft\\fields\\Assets', 'Photos (assets)', ['sources' => ['volume:' . $photoFixture['volume']->uid]]],
            'seo' => ['nystudio107\\seomatic\\fields\\SeoSettings', 'SEO (SEOmatic)', []],
        ];
        $needsPlugin = ['craft\\ckeditor\\Field' => 'ckeditor', 'nystudio107\\seomatic\\fields\\SeoSettings' => 'seomatic'];
        $fields = [];
        foreach ($definitions as $key => [$class, $name, $settings]) {
            if (!class_exists($class) || (isset($needsPlugin[$class]) && !$plugins->isPluginEnabled($needsPlugin[$class]))) {
                continue;
            }
            $fields[$key] = new $class(['name' => $name, 'handle' => 'ft' . ucfirst($key) . $suffix, ...$settings]);
            if (!Craft::$app->getFields()->saveField($fields[$key])) {
                throw new RuntimeException("Could not save field-type scenario $name: " . implode(' ', $fields[$key]->getErrorSummary(true)));
            }
        }
        $layout = new FieldLayout(['type' => Entry::class]);
        $tab = new FieldLayoutTab(['name' => 'Content']);
        $layout->setTabs([$tab]);
        $tab->setElements([new EntryTitleField(), ...array_map(static fn(FieldInterface $field): CustomField => new CustomField($field), array_values($fields))]);
        $entryType = new EntryType(['name' => 'Every field type', 'handle' => 'everyFieldType' . $suffix]);
        $entryType->setFieldLayout($layout);
        $this->saveEntryType($entryType);
        $section = new Section(['name' => 'Every field type', 'handle' => 'everyFieldType' . $suffix, 'type' => Section::TYPE_CHANNEL, 'enableVersioning' => false]);
        $section->setEntryTypes([$entryType]);
        $section->setSiteSettings([new Section_SiteSettings(['siteId' => $siteId, 'enabledByDefault' => true, 'hasUrls' => true, 'uriFormat' => 'trails/{slug}'])]);
        if (!Craft::$app->getEntries()->saveSection($section)) {
            throw new RuntimeException('Could not save the every-field-type section: ' . implode(' ', $section->getErrorSummary(true)));
        }

        $paragraph = static fn(int $n): string => "<p>Stage $n climbs through birch and pine to a rocky shelf, where the view opens over the lake and the old fire tower comes into sight.</p>";
        $values = [
            'story' => '<h2>About the trail</h2>' . implode('', array_map($paragraph, range(1, 8))),
            'summary' => '',
            'notes' => 'Muddy after rain.',
            'distance' => 3.2,
            'opens' => new \DateTime('2027-05-01'),
            'start' => '09:00',
            'amenities' => ['parking', 'restrooms'],
            'surface' => 'gravel',
            'seasons' => ['spring', 'summer'],
            'layout' => 'list',
            'color' => '#3a7d44',
            'country' => 'US',
            'email' => 'ranger@example.test',
            'shade' => 40,
            'icon' => 'tree',
            'link' => ['type' => 'url', 'value' => 'https://example.test/maps/ridge-old'],
            'json' => ['difficulty' => 'easy', 'loop' => true],
            'table' => [['col1' => 'Trailhead', 'col2' => 0], ['col1' => 'Old mill', 'col2' => 1.2]],
            'related' => [$trails['Ridge Trail'], $trails['Old Mill Path']],
            'regions' => [$regions['North Woods']],
            'photos' => [$photoIds[0]],
        ];
        $entry = new Entry(['sectionId' => $section->id, 'typeId' => $entryType->id, 'siteId' => $siteId, 'title' => 'Every field type', 'slug' => 'every-field-type', 'enabled' => true, 'postDate' => new \DateTime('2026-12-18 13:00')]);
        foreach ($values as $key => $value) {
            if (isset($fields[$key])) {
                $entry->setFieldValue($fields[$key]->handle, $value);
            }
        }
        if (!Craft::$app->getElements()->saveElement($entry)) {
            throw new RuntimeException('Could not save the every-field-type entry: ' . implode(' ', $entry->getErrorSummary(true)));
        }

        $savedType = Craft::$app->getEntries()->getEntryTypeById((int)$entryType->id);
        $rows = [];
        foreach (['title', 'slug', 'postDate', 'expiryDate', 'enabled'] as $native) {
            $rows[] = ['targetFieldUid' => '__native__:' . $native, 'prompt' => 'AUTOFILL_REVIEW_SCENARIOS', 'requiresApproval' => true, 'overrideCurrentValue' => true];
        }
        foreach ($savedType?->getFieldLayout()->getCustomFields() ?? [] as $field) {
            $rows[] = ['targetFieldUid' => (string)($field->layoutElement->uid ?? $field->uid), 'prompt' => 'AUTOFILL_REVIEW_SCENARIOS', 'requiresApproval' => true, 'overrideCurrentValue' => true];
        }
        $workflow = new Workflow([
            'handle' => 'every-field-type-' . strtolower($suffix),
            'name' => 'Every field type',
            'description' => 'Hand-written suggestions for every field type, for checking the review dialog.',
            'ownerId' => $ownerId,
            'entryTypeUid' => (string)$entryType->uid,
            'rows' => $rows,
        ]);
        $workflow->showOnSidebar = true;
        if (!AutofillPlugin::getInstance()->getWorkflowService()->saveWorkflow($workflow)) {
            throw new RuntimeException('Could not save the every-field-type workflow: ' . implode(' ', $workflow->getFirstErrors()));
        }

        return [
            'editorPath' => sprintf('/admin/entries/%s/%d-%d', (string)$section->handle, (int)$entry->id, $siteId),
            'workflowHandle' => (string)$workflow->handle,
            'fields' => array_values(array_map(static fn(FieldInterface $field): string => (string)$field->name, $fields)),
        ];
    }

    /**
     * @param array{category: string, tag: string} $relationSources
     * @return FieldInterface[]
     */
    private function createFields(array $relationSources): array
    {
        $options = [
            ['label' => 'Alpha', 'value' => 'alpha', 'default' => true],
            ['label' => 'Beta', 'value' => 'beta', 'default' => false],
        ];
        $definitions = [
            [PlainText::class, 'Plain Text Sample', 'plainTextSample', []],
            [Lightswitch::class, 'Lightswitch Sample', 'lightswitchSample', []],
            [Number::class, 'Number Sample', 'numberSample', []],
            [Date::class, 'Date Sample', 'dateSample', []],
            [Time::class, 'Time Sample', 'timeSample', []],
            [Dropdown::class, 'Dropdown Sample', 'dropdownSample', ['options' => $options]],
            [Checkboxes::class, 'Checkboxes Sample', 'checkboxesSample', ['options' => $options]],
            [MultiSelect::class, 'Multi-select Sample', 'multiSelectSample', ['options' => $options]],
            [RadioButtons::class, 'Radio Buttons Sample', 'radioButtonsSample', ['options' => $options]],
            [Color::class, 'Color Sample', 'colorSample', ['allowCustomColors' => true]],
            [Country::class, 'Country Sample', 'countrySample', []],
            [Json::class, 'JSON Sample', 'jsonSample', []],
            [Money::class, 'Money Sample', 'moneySample', ['currency' => 'USD']],
            [Table::class, 'Table Sample', 'tableSample', ['columns' => [
                'col1' => ['heading' => 'Label', 'handle' => 'label', 'type' => 'singleline'],
                'col2' => ['heading' => 'Amount', 'handle' => 'amount', 'type' => 'number'],
            ]]],
            [Email::class, 'Email Sample', 'emailSample', []],
            [Addresses::class, 'Addresses Sample', 'addressesSample', []],
            [Entries::class, 'Entries Sample', 'entriesSample', []],
            ['craft\\fields\\ButtonGroup', 'Button Group Sample', 'buttonGroupSample', ['options' => $options]],
            ['craft\\fields\\Icon', 'Icon Sample', 'iconSample', []],
            ['craft\\fields\\Link', 'Link Sample', 'linkSample', ['types' => ['url']]],
            ['craft\\fields\\Range', 'Range Sample', 'rangeSample', ['min' => 0, 'max' => 100, 'step' => 1]],
            ['craft\\fields\\Categories', 'Categories Sample', 'categoriesSample', ['source' => $relationSources['category']]],
            ['craft\\fields\\Tags', 'Tags Sample', 'tagsSample', ['source' => $relationSources['tag']]],
            ['craft\\ckeditor\\Field', 'CKEditor Sample', 'ckeditorSample', []],
            ['nystudio107\\seomatic\\fields\\SeoSettings', 'SEOmatic Sample', 'seomaticSample', []],
        ];

        $fields = [];
        foreach ($definitions as [$class, $name, $handle, $settings]) {
            if (!class_exists($class)) {
                continue;
            }
            $fields[] = new $class(['name' => $name, 'handle' => $handle, ...$settings]);
        }
        return $fields;
    }

    private function saveEntryType(EntryType $entryType, bool $runValidation = true): void
    {
        if (!Craft::$app->getEntries()->saveEntryType($entryType, $runValidation)) {
            throw new RuntimeException('Could not save the sample entry type: ' . implode(' ', $entryType->getErrorSummary(true)));
        }
    }

    /** @return array{category: string, tag: string} */
    private function createRelatedElementSamples(int $siteId): array
    {
        $categoryGroup = new CategoryGroup([
            'name' => 'Autofill Categories',
            'handle' => 'autofillCategories',
        ]);
        $categoryGroup->setFieldLayout(new FieldLayout(['type' => Category::class]));
        $categoryGroup->setSiteSettings([new CategoryGroup_SiteSettings([
            'siteId' => $siteId,
            'hasUrls' => false,
        ])]);
        if (!Craft::$app->getCategories()->saveGroup($categoryGroup)) {
            throw new RuntimeException('Could not save the sample category group.');
        }

        $category = new Category([
            'groupId' => $categoryGroup->id,
            'siteId' => $siteId,
            'title' => 'Sample Category',
            'slug' => 'sample-category',
        ]);
        if (!Craft::$app->getElements()->saveElement($category)) {
            throw new RuntimeException('Could not save the sample category.');
        }

        $tagGroup = new TagGroup([
            'name' => 'Autofill Tags',
            'handle' => 'autofillTags',
        ]);
        $tagGroup->setFieldLayout(new FieldLayout(['type' => Tag::class]));
        if (!Craft::$app->getTags()->saveTagGroup($tagGroup)) {
            throw new RuntimeException('Could not save the sample tag group.');
        }

        $tag = new Tag([
            'groupId' => $tagGroup->id,
            'siteId' => $siteId,
            'title' => 'Sample Tag',
        ]);
        if (!Craft::$app->getElements()->saveElement($tag)) {
            throw new RuntimeException('Could not save the sample tag.');
        }

        return [
            'category' => 'group:' . $categoryGroup->uid,
            'tag' => 'taggroup:' . $tagGroup->uid,
        ];
    }
}
