<?php

declare(strict_types=1);

namespace Tests\integration;

use Codeception\Test\Unit;
use Craft;
use craft\base\Element;
use craft\base\ElementInterface;
use craft\base\FieldInterface;
use craft\elements\Category;
use craft\elements\conditions\entries\EntryCondition;
use craft\elements\conditions\StatusConditionRule;
use craft\elements\conditions\TitleConditionRule;
use craft\elements\Entry;
use craft\elements\Tag;
use craft\elements\User;
use craft\fields\Categories;
use craft\fields\Entries;
use craft\fields\PlainText;
use craft\fields\Tags;
use craft\helpers\StringHelper;
use craft\models\CategoryGroup;
use craft\models\CategoryGroup_SiteSettings;
use craft\models\EntryType;
use craft\models\FieldLayout;
use craft\models\Section;
use craft\models\Section_SiteSettings;
use craft\models\TagGroup;
use craft\services\ProjectConfig;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\services\fields\adapters\AbstractRelatedElementsFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\CategoriesFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\EntriesFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\TagsFieldAdapter;
use RuntimeException;
use Tests\Support\TestProject;

/**
 * Regression for 2.5.2: editors who can edit an entry and run Autofill, but
 * have no "View entries" on the section a relation field points at (a "Tags"
 * Entries field over a tags channel), got no candidates and no matches.
 * Candidates follow the field's own sources and picker settings, not
 * Elements::canView() on each target.
 */
final class RelationCandidatePermissionsTest extends Unit
{
    protected function _before(): void
    {
        // Craft rolls the database back between tests but memoizes sections and entry types per
        // process, so reused IDs can return a rolled-back section with another UID.
        Craft::$app->getEntries()->reset();
    }
    public function testEntriesFieldOffersAndAppliesEntriesFromASectionTheEditorCannotView(): void
    {
        $tags = TestProject::create(new PlainText());
        $tags['entry']->title = 'Tag Alpha';
        self::save($tags['entry']);
        $beta = self::entryInSection($tags['entry'], 'Tag Beta');
        $alpha = $tags['entry'];

        $project = TestProject::create(new Entries([
            'sources' => ['section:' . self::sectionUid($alpha)],
            // Craft turns these on for Entries fields that existed before 5.7, as on the affected sites.
            'showUnpermittedSections' => true,
            'showUnpermittedEntries' => true,
        ]));
        $project['entry']->setFieldValue((string)$project['target']->handle, [(int)$beta->id]);
        self::save($project['entry']);
        $editor = $this->editor($project['entry']);
        self::assertFalse(Craft::$app->getElements()->canView($alpha, $editor));
        self::assertTrue(Craft::$app->getElements()->canSave($project['entry'], $editor));

        $this->assertCandidatesAndApply(
            new EntriesFieldAdapter(),
            $project,
            $editor,
            ['Tag Alpha', 'Tag Beta'],
            [(int)$alpha->id, (int)$beta->id],
        );
    }

    public function testCategoriesFieldOffersAndAppliesCategoriesTheEditorCannotView(): void
    {
        $group = self::categoryGroup();
        $first = self::category($group, 'Topic One');
        $second = self::category($group, 'Topic Two');

        $project = TestProject::create(new Categories(['source' => 'group:' . $group->uid]));
        $project['entry']->setFieldValue((string)$project['target']->handle, [(int)$second->id]);
        self::save($project['entry']);
        $editor = $this->editor($project['entry']);
        self::assertFalse(Craft::$app->getElements()->canView($first, $editor));

        $this->assertCandidatesAndApply(
            new CategoriesFieldAdapter(),
            $project,
            $editor,
            ['Topic One', 'Topic Two'],
            [(int)$first->id, (int)$second->id],
        );
    }

    public function testTagsFieldOffersAndAppliesTagsForAnEditor(): void
    {
        $group = new TagGroup(['name' => 'Native tags ' . self::suffix(), 'handle' => 'nativeTags' . self::suffix()]);
        self::assertTrue(Craft::$app->getTags()->saveTagGroup($group));
        $siteId = (int)Craft::$app->getSites()->getPrimarySite()->id;
        $first = new Tag(['groupId' => $group->id, 'siteId' => $siteId, 'title' => 'Native One']);
        $second = new Tag(['groupId' => $group->id, 'siteId' => $siteId, 'title' => 'Native Two']);
        self::save($first);
        self::save($second);

        $project = TestProject::create(new Tags(['source' => 'taggroup:' . $group->uid]));
        $project['entry']->setFieldValue((string)$project['target']->handle, [(int)$second->id]);
        self::save($project['entry']);

        $this->assertCandidatesAndApply(
            new TagsFieldAdapter(),
            $project,
            $this->editor($project['entry']),
            ['Native One', 'Native Two'],
            [(int)$first->id, (int)$second->id],
        );
    }

    public function testBothUnpermittedSettingsOffOfferNothingFromSectionsTheEditorCannotView(): void
    {
        $tags = TestProject::create(new PlainText());
        $tags['entry']->title = 'Hidden Tag';
        self::save($tags['entry']);
        $project = TestProject::create(new Entries([
            'sources' => ['section:' . self::sectionUid($tags['entry'])],
            'showUnpermittedSections' => false,
            'showUnpermittedEntries' => false,
        ]));
        $editor = $this->editor($project['entry']);
        $adapter = new EntriesFieldAdapter();
        $field = $project['target'];

        $this->asUser($editor, function() use ($adapter, $field): void {
            foreach ([['mode' => 'all'], ['mode' => 'topN', 'topN' => 25]] as $related) {
                self::assertSame([], $adapter->buildPromptContract($field, ['related' => $related])['candidateTitles']);
            }
            self::assertFalse($adapter->validateSuggestion($field, ['selectedTitles' => ['Hidden Tag']]));
            // No section left must not mean "every entry on the site".
            self::assertFalse($adapter->validateSuggestion($field, ['selectedTitles' => ['Before Autofill']]));
        });
    }

    public function testSinglesSourceOffersOnlySingles(): void
    {
        $single = self::singleSection('Relation Single ' . self::suffix());
        $channel = TestProject::create(new PlainText());
        $channel['entry']->title = 'Channel Only ' . self::suffix();
        self::save($channel['entry']);
        $project = TestProject::create(new Entries([
            'sources' => ['singles'],
            'showUnpermittedSections' => true,
            'showUnpermittedEntries' => true,
        ]));
        $editor = $this->editor($project['entry']);
        $adapter = new EntriesFieldAdapter();
        $field = $project['target'];
        $singleTitle = (string)$single->title;
        $channelTitle = (string)$channel['entry']->title;

        $this->asUser($editor, function() use ($adapter, $field, $singleTitle, $channelTitle): void {
            $candidates = $adapter->buildPromptContract($field, ['related' => ['mode' => 'all']])['candidateTitles'];
            self::assertContains($singleTitle, $candidates);
            self::assertNotContains($channelTitle, $candidates);
            self::assertNotContains('Before Autofill', $candidates);
            self::assertTrue($adapter->validateSuggestion($field, ['selectedTitles' => [$singleTitle]]));
            self::assertFalse($adapter->validateSuggestion($field, ['selectedTitles' => [$channelTitle]]));
        });
    }

    public function testCustomSourcesUseTheirConditionAndUnresolvedSourcesOfferNothing(): void
    {
        $tags = TestProject::create(new PlainText());
        $tags['entry']->title = 'Custom Kept';
        self::save($tags['entry']);
        $dropped = self::entryInSection($tags['entry'], 'Custom Dropped');
        $customKey = 'custom:' . StringHelper::UUID();
        $path = ProjectConfig::PATH_ELEMENT_SOURCES . '.' . Entry::class;
        $projectConfig = Craft::$app->getProjectConfig();
        $previous = $projectConfig->get($path);
        $projectConfig->set($path, [[
            'type' => 'custom',
            'key' => $customKey,
            'label' => 'Only kept entries',
            'condition' => [
                'class' => EntryCondition::class,
                'elementType' => Entry::class,
                'conditionRules' => [['class' => TitleConditionRule::class, 'operator' => '=', 'value' => 'Custom Kept']],
            ],
        ]]);
        self::resetElementSources();

        try {
            $adapter = new EntriesFieldAdapter();
            $custom = TestProject::create(new Entries(['sources' => [$customKey], 'showUnpermittedSections' => true, 'showUnpermittedEntries' => true]));
            $editor = $this->editor($custom['entry']);
            $missing = TestProject::create(new Entries(['sources' => ['custom:' . StringHelper::UUID(), 'section:' . StringHelper::UUID()], 'showUnpermittedSections' => true, 'showUnpermittedEntries' => true]));
            $this->asUser($editor, function() use ($adapter, $custom, $missing, $dropped): void {
                $candidates = $adapter->buildPromptContract($custom['target'], ['related' => ['mode' => 'all']])['candidateTitles'];
                self::assertSame(['Custom Kept'], $candidates);
                self::assertFalse($adapter->validateSuggestion($custom['target'], ['selectedTitles' => [(string)$dropped->title]]));
                self::assertSame([], $adapter->buildPromptContract($missing['target'], ['related' => ['mode' => 'all']])['candidateTitles']);
                self::assertFalse($adapter->validateSuggestion($missing['target'], ['selectedTitles' => ['Before Autofill']]));
            });
        } finally {
            $previous === null ? $projectConfig->remove($path) : $projectConfig->set($path, $previous);
            self::resetElementSources();
        }
    }

    public function testSelectionConditionExcludesOtherwiseValidEntries(): void
    {
        $tags = TestProject::create(new PlainText());
        $tags['entry']->title = 'Condition Kept';
        self::save($tags['entry']);
        $excluded = self::entryInSection($tags['entry'], 'Condition Excluded');
        $project = TestProject::create(new Entries([
            'sources' => ['section:' . self::sectionUid($tags['entry'])],
            'showUnpermittedSections' => true,
            'showUnpermittedEntries' => true,
            'selectionCondition' => [
                'class' => EntryCondition::class,
                'elementType' => Entry::class,
                'conditionRules' => [['class' => TitleConditionRule::class, 'operator' => '!=', 'value' => 'Condition Excluded']],
            ],
        ]));
        $editor = $this->editor($project['entry']);
        $adapter = new EntriesFieldAdapter();
        $field = $project['target'];
        self::assertNotNull($field->getSelectionCondition(), 'The selection condition did not survive saving the field.');

        $this->asUser($editor, function() use ($adapter, $field, $excluded, $project): void {
            foreach ([['mode' => 'all'], ['mode' => 'topN', 'topN' => 25]] as $related) {
                self::assertNotContains('Condition Excluded', $adapter->buildPromptContract($field, ['related' => $related])['candidateTitles']);
            }
            self::assertSame(['Condition Kept'], $adapter->buildPromptContract($field, ['related' => ['mode' => 'all']])['candidateTitles']);
            self::assertFalse($adapter->validateSuggestion($field, ['selectedTitles' => ['Condition Excluded']]));
            try {
                $adapter->applySuggestionToEntry($field, $project['entry'], ['selectedTitles' => ['Condition Excluded']]);
                self::fail('An entry excluded by the selection condition was applied.');
            } catch (RuntimeException) {
            }
            $applied = $adapter->applySuggestionToEntry($field, $project['entry'], ['selectedTitles' => ['Condition Kept']]);
            self::assertCount(1, $applied);
            self::assertNotSame((int)$excluded->id, (int)$applied[0]);
        });
    }

    public function testSectionsOffEntriesOnStillHidesSectionsTheEditorCannotViewInConsoleRequests(): void
    {
        $hidden = TestProject::create(new PlainText());
        $hidden['entry']->title = 'Console Hidden';
        self::save($hidden['entry']);
        $project = TestProject::create(new Entries([
            'sources' => '*',
            'showUnpermittedSections' => false,
            'showUnpermittedEntries' => true,
        ]));
        $editor = $this->editor($project['entry']);
        self::assertFalse(Craft::$app->getElements()->canView($hidden['entry'], $editor));
        $adapter = new EntriesFieldAdapter();
        $field = $project['target'];

        $check = function() use ($adapter, $field): void {
            $candidates = $adapter->buildPromptContract($field, ['related' => ['mode' => 'all']])['candidateTitles'];
            self::assertNotContains('Console Hidden', $candidates);
            self::assertContains('Before Autofill', $candidates, 'Entries in the editor\'s own section stay available.');
            self::assertFalse($adapter->validateSuggestion($field, ['selectedTitles' => ['Console Hidden']]));
        };
        $this->asUser($editor, $check);

        // Queue workers run as console requests, where Craft's getEditableSections() returns every section.
        $request = Craft::$app->get('request');
        Craft::$app->set('request', new \craft\console\Request());
        Element::forgetSources();
        try {
            self::assertTrue(Craft::$app->getRequest()->getIsConsoleRequest());
            $this->asUser($editor, $check);
        } finally {
            Craft::$app->set('request', $request);
            Element::forgetSources();
        }
    }

    public function testStatusSelectionConditionIsNotOverwritten(): void
    {
        $tags = TestProject::create(new PlainText());
        $tags['entry']->title = 'Status Live';
        self::save($tags['entry']);
        $disabled = self::entryInSection($tags['entry'], 'Status Disabled');
        $disabled->enabled = false;
        self::save($disabled);
        $project = TestProject::create(new Entries([
            'sources' => ['section:' . self::sectionUid($tags['entry'])],
            'showUnpermittedSections' => true,
            'showUnpermittedEntries' => true,
            'selectionCondition' => [
                'class' => EntryCondition::class,
                'elementType' => Entry::class,
                'conditionRules' => [['class' => StatusConditionRule::class, 'operator' => 'in', 'values' => [Entry::STATUS_LIVE]]],
            ],
        ]));
        $editor = $this->editor($project['entry']);
        $adapter = new EntriesFieldAdapter();
        $field = $project['target'];

        $this->asUser($editor, function() use ($adapter, $field): void {
            self::assertSame(['Status Live'], $adapter->buildPromptContract($field, ['related' => ['mode' => 'all']])['candidateTitles']);
            self::assertFalse($adapter->validateSuggestion($field, ['selectedTitles' => ['Status Disabled']]));
        });
    }

    public function testDraftIsNotOfferedItsOwnPublishedEntryWithoutSelfRelations(): void
    {
        $project = TestProject::create(new Entries(['showUnpermittedSections' => true, 'showUnpermittedEntries' => true]));
        $other = self::entryInSection($project['entry'], 'Self Neighbour');
        $global = Craft::$app->getFields()->getFieldByHandle((string)$project['target']->handle);
        self::assertInstanceOf(Entries::class, $global);
        $global->sources = ['section:' . self::sectionUid($project['entry'])];
        $global->allowSelfRelations = false;
        self::assertTrue(Craft::$app->getFields()->saveField($global));
        $field = Craft::$app->getFields()->getFieldByHandle((string)$project['target']->handle);
        $editor = $this->editor($project['entry']);
        $draft = Craft::$app->getDrafts()->createDraft($project['entry'], (int)$editor->id);
        self::assertNotSame((int)$project['entry']->id, (int)$draft->id);
        self::assertSame((int)$project['entry']->id, (int)$draft->getCanonicalId());
        $adapter = new EntriesFieldAdapter();

        $this->asUser($editor, function() use ($adapter, $field, $draft, $other): void {
            AbstractRelatedElementsFieldAdapter::withReferenceElement($draft, function() use ($adapter, $field, $other): void {
                $candidates = $adapter->buildPromptContract($field, ['related' => ['mode' => 'all']])['candidateTitles'];
                self::assertNotContains('Before Autofill', $candidates);
                self::assertContains((string)$other->title, $candidates);
                self::assertFalse($adapter->validateSuggestion($field, ['selectedTitles' => ['Before Autofill']]));
            });
        });
    }

    public function testSeveralSourcesAreCombinedAndOtherSectionsStayOut(): void
    {
        $first = TestProject::create(new PlainText());
        $first['entry']->title = 'Multi First';
        self::save($first['entry']);
        $second = TestProject::create(new PlainText());
        $second['entry']->title = 'Multi Second';
        self::save($second['entry']);
        $outside = TestProject::create(new PlainText());
        $outside['entry']->title = 'Multi Outside';
        self::save($outside['entry']);
        $project = TestProject::create(new Entries([
            'sources' => ['section:' . self::sectionUid($first['entry']), 'section:' . self::sectionUid($second['entry'])],
            'showUnpermittedSections' => true,
            'showUnpermittedEntries' => true,
        ]));
        $editor = $this->editor($project['entry']);
        $adapter = new EntriesFieldAdapter();
        $field = $project['target'];

        $this->asUser($editor, function() use ($adapter, $field): void {
            $candidates = $adapter->buildPromptContract($field, ['related' => ['mode' => 'all']])['candidateTitles'];
            self::assertEqualsCanonicalizing(['Multi First', 'Multi Second'], $candidates);
            self::assertTrue($adapter->validateSuggestion($field, ['selectedTitles' => ['Multi First', 'Multi Second']]));
            self::assertFalse($adapter->validateSuggestion($field, ['selectedTitles' => ['Multi Outside']]));
        });
    }

    public function testSingleSourceKeepsShowUnpermittedEntriesOff(): void
    {
        $target = TestProject::create(new PlainText());
        $targetUid = self::sectionUid($target['entry']);
        $project = TestProject::create(new Entries([
            'sources' => ['section:' . $targetUid],
            'showUnpermittedSections' => true,
            'showUnpermittedEntries' => false,
        ]));
        // Own entries only: no "view/save other authors' entries" in the target section.
        $editor = $this->editor($project['entry'], ["viewEntries:$targetUid", "saveEntries:$targetUid"]);
        $own = self::entryInSection($target['entry'], 'Authored By Editor');
        $own->setAuthorIds([(int)$editor->id]);
        // Fixture authors don't need permission to write here.
        self::assertTrue(Craft::$app->getElements()->saveElement($own, false));
        $target['entry']->title = 'Authored By Someone Else';
        $target['entry']->setAuthorIds([(int)self::otherUser()->id]);
        // Fixture authors don't need permission to write here.
        self::assertTrue(Craft::$app->getElements()->saveElement($target['entry'], false));
        $adapter = new EntriesFieldAdapter();
        $field = $project['target'];

        $this->asUser($editor, function() use ($adapter, $field): void {
            self::assertSame(['Authored By Editor'], $adapter->buildPromptContract($field, ['related' => ['mode' => 'all']])['candidateTitles']);
            self::assertFalse($adapter->validateSuggestion($field, ['selectedTitles' => ['Authored By Someone Else']]));
        });
    }

    public function testCustomSourceConditionDoesNotOverrideTheFieldCondition(): void
    {
        $target = TestProject::create(new PlainText());
        $target['entry']->title = 'Conflict Live';
        self::save($target['entry']);
        $disabled = self::entryInSection($target['entry'], 'Conflict Disabled');
        $disabled->enabled = false;
        self::save($disabled);
        $status = static fn(string $value): array => [
            'class' => EntryCondition::class,
            'elementType' => Entry::class,
            'conditionRules' => [['class' => StatusConditionRule::class, 'operator' => 'in', 'values' => [$value]]],
        ];
        $customKey = 'custom:' . StringHelper::UUID();
        $path = ProjectConfig::PATH_ELEMENT_SOURCES . '.' . Entry::class;
        $projectConfig = Craft::$app->getProjectConfig();
        $previous = $projectConfig->get($path);
        $projectConfig->set($path, [['type' => 'custom', 'key' => $customKey, 'label' => 'Disabled only', 'condition' => $status(Entry::STATUS_DISABLED)]]);
        self::resetElementSources();

        try {
            $project = TestProject::create(new Entries([
                'sources' => [$customKey],
                'showUnpermittedSections' => true,
                'showUnpermittedEntries' => true,
                'selectionCondition' => $status(Entry::STATUS_LIVE),
            ]));
            $editor = $this->editor($project['entry']);
            $adapter = new EntriesFieldAdapter();
            $field = $project['target'];
            $this->asUser($editor, function() use ($adapter, $field): void {
                self::assertSame([], $adapter->buildPromptContract($field, ['related' => ['mode' => 'all']])['candidateTitles']);
                self::assertFalse($adapter->validateSuggestion($field, ['selectedTitles' => ['Conflict Disabled']]));
                self::assertFalse($adapter->validateSuggestion($field, ['selectedTitles' => ['Conflict Live']]));
            });
        } finally {
            $previous === null ? $projectConfig->remove($path) : $projectConfig->set($path, $previous);
            self::resetElementSources();
        }
    }

    /**
     * @param array<string,mixed> $project
     * @param string[] $titles
     * @param int[] $ids
     */
    private function assertCandidatesAndApply(AbstractRelatedElementsFieldAdapter $adapter, array $project, User $editor, array $titles, array $ids): void
    {
        /** @var FieldInterface $field */
        $field = $project['target'];
        $entry = TestProject::reloadEntry($project['entry']);

        $this->asUser($editor, function() use ($adapter, $field, $titles, $ids, $entry): void {
            $all = $adapter->buildPromptContract($field, ['related' => ['mode' => 'all']]);
            self::assertEqualsCanonicalizing($titles, $all['candidateTitles']);
            // Top-N's fast path ranks targets already related through this field (the second title here).
            $topN = $adapter->buildPromptContract($field, ['related' => ['mode' => 'topN', 'topN' => 25]]);
            self::assertContains($titles[1], $topN['candidateTitles']);
            $suggestion = ['selectedTitles' => $titles];
            self::assertSame([], $adapter->suggestionValidationErrors($field, $suggestion));
            self::assertNull($adapter->pruneUnavailableTitles($field, $suggestion));
            // The current relation is readable as context for the editor's run.
            self::assertNotSame('', $adapter->getContextValue($field, $entry->getFieldValue((string)$field->handle)));
            $applied = $adapter->applySuggestionToEntry($field, $entry, $suggestion);
            self::assertEqualsCanonicalizing($ids, $applied);
        });

        // Same path an editor's run takes: prompt built and suggestion applied as the initiating user.
        $plugin = AutofillPlugin::getInstance();
        $workflow = new Workflow([
            'handle' => 'relation-candidates-' . substr(str_replace('-', '', StringHelper::UUID()), 0, 8),
            'name' => 'Relation candidates',
            'visibility' => 'public',
            'entryTypeUid' => (string)$entry->getType()->uid,
            'rows' => [[
                'targetFieldUid' => $project['targetUid'],
                'prompt' => 'Choose related items.',
                'requiresApproval' => true,
                'includeCurrentFieldValue' => true,
                'related' => ['mode' => 'all'],
            ]],
        ]);
        self::assertTrue($plugin->getWorkflowService()->saveWorkflow($workflow), implode(' ', $workflow->getErrorSummary(true)));
        $definition = $plugin->getWorkflowService()->asField($workflow);
        $before = Craft::$app->getUser()->getIdentity();
        $prompt = $plugin->getWorkflowRuntimeService()->preview($definition, $entry, '', $editor);
        foreach ($titles as $title) {
            self::assertStringContainsString($title, $prompt);
        }
        $plugin->getWorkflowRuntimeService()->apply($definition, $entry, ['targetFieldUid' => $project['targetUid'], 'value' => ['selectedTitles' => $titles]], $editor);
        self::assertSame($before, Craft::$app->getUser()->getIdentity());
        $saved = TestProject::reloadEntry($project['entry'])->getFieldValue((string)$field->handle)->ids();
        self::assertEqualsCanonicalizing($ids, array_map('intval', $saved));
    }

    /** A non-admin who can view and save the entry's section and run Autofill, with nothing else. */
    private function editor(Entry $entry, array $extraPermissions = []): User
    {
        // Craft memoizes sections and element sources for the process; after earlier tests roll back,
        // sections this test created can be missing. A web request starts fresh.
        Craft::$app->getEntries()->reset();
        Element::forgetSources();
        self::resetElementSources();
        $suffix = substr(str_replace('-', '', StringHelper::UUID()), 0, 10);
        $user = new User(['username' => 'relation-perm-' . $suffix, 'email' => 'relation-perm-' . $suffix . '@example.test', 'enabled' => true]);
        $user->newPassword = 'local-test-password';
        self::assertTrue(Craft::$app->getElements()->saveElement($user, false, false, false));
        Craft::$app->getUsers()->activateUser($user);
        $sectionUid = self::sectionUid($entry);
        $permissions = ['accessCp', 'autofill-run', 'autofill-review', ...$extraPermissions];
        foreach (['viewEntries', 'saveEntries', 'viewPeerEntries', 'savePeerEntries'] as $prefix) {
            $permissions[] = "$prefix:$sectionUid";
        }
        // Craft caches the list of known permissions; sections created by this test would be dropped as orphans.
        (fn() => [$this->_allPermissions = null, $this->_allPermissionNames = null])->call(Craft::$app->getUserPermissions());
        self::assertTrue(Craft::$app->getUserPermissions()->saveUserPermissions((int)$user->id, $permissions));
        $user = Craft::$app->getUsers()->getUserById((int)$user->id);
        self::assertFalse($user->admin);
        self::assertTrue($user->can('autofill-run'));
        return $user;
    }

    private function asUser(User $user, callable $check): void
    {
        $session = Craft::$app->getUser();
        $before = $session->getIdentity();
        $session->setIdentity($user);
        try {
            $check();
        } finally {
            $session->setIdentity($before);
        }
    }

    private static function sectionUid(Entry $entry): string
    {
        Craft::$app->getEntries()->reset();
        $uid = (new \craft\db\Query())->select('uid')->from(\craft\db\Table::SECTIONS)->where(['id' => $entry->sectionId])->scalar();
        if (!is_string($uid) || $uid === '') {
            throw new RuntimeException('Could not read the section UID.');
        }
        return $uid;
    }

    private static function otherUser(): User
    {
        $suffix = self::suffix();
        $user = new User(['username' => 'relation-author-' . $suffix, 'email' => 'relation-author-' . $suffix . '@example.test', 'enabled' => true]);
        if (!Craft::$app->getElements()->saveElement($user, false, false, false)) {
            throw new RuntimeException('Could not save the other author.');
        }
        return $user;
    }

    private static function suffix(): string
    {
        return substr(str_replace('-', '', StringHelper::UUID()), 0, 8);
    }

    private static function resetElementSources(): void
    {
        (fn() => $this->sources = [])->call(Craft::$app->getElementSources());
    }

    private static function singleSection(string $name): Entry
    {
        Craft::$app->getEntries()->reset();
        $suffix = self::suffix();
        $entryType = new EntryType(['name' => $name, 'handle' => 'relationSingleType' . $suffix, 'hasTitleField' => false, 'titleFormat' => $name]);
        if (!Craft::$app->getEntries()->saveEntryType($entryType)) {
            throw new RuntimeException('Could not save the single entry type: ' . implode(' ', $entryType->getErrorSummary(true)));
        }
        $section = new Section(['name' => $name, 'handle' => 'relationSingle' . $suffix, 'type' => Section::TYPE_SINGLE]);
        $section->setEntryTypes([$entryType]);
        $section->setSiteSettings([new Section_SiteSettings([
            'siteId' => (int)Craft::$app->getSites()->getPrimarySite()->id,
            'enabledByDefault' => true,
            'hasUrls' => true,
            'uriFormat' => 'relation-single-' . $suffix,
        ])]);
        if (!Craft::$app->getEntries()->saveSection($section)) {
            throw new RuntimeException('Could not save the single section: ' . implode(' ', $section->getErrorSummary(true)));
        }
        $entry = Entry::find()->sectionId($section->id)->status(null)->one();
        if (!$entry instanceof Entry) {
            throw new RuntimeException('Craft did not create the single entry.');
        }
        // Craft turns the title field off for singles; the title comes from the entry type's format.
        self::save($entry);
        Craft::$app->getEntries()->reset();
        $entry = Entry::find()->id($entry->id)->status(null)->one();
        if (!$entry instanceof Entry || (string)$entry->title !== $name) {
            throw new RuntimeException('Could not title the single entry.');
        }
        return $entry;
    }

    private static function categoryGroup(): CategoryGroup
    {
        $suffix = substr(str_replace('-', '', StringHelper::UUID()), 0, 8);
        $group = new CategoryGroup(['name' => 'Topics ' . $suffix, 'handle' => 'topics' . $suffix]);
        $group->setFieldLayout(new FieldLayout(['type' => Category::class]));
        $siteId = (int)Craft::$app->getSites()->getPrimarySite()->id;
        $group->setSiteSettings([new CategoryGroup_SiteSettings(['siteId' => $siteId, 'hasUrls' => true, 'uriFormat' => '{slug}'])]);
        if (!Craft::$app->getCategories()->saveGroup($group)) {
            throw new RuntimeException('Could not save the topics category group.');
        }
        return $group;
    }

    private static function category(CategoryGroup $group, string $title): Category
    {
        $category = new Category([
            'groupId' => $group->id,
            'siteId' => Craft::$app->getSites()->getPrimarySite()->id,
            'title' => $title,
            'slug' => strtolower(str_replace(' ', '-', $title)) . '-' . substr(str_replace('-', '', StringHelper::UUID()), 0, 6),
        ]);
        self::save($category);
        return $category;
    }

    private static function entryInSection(Entry $template, string $title): Entry
    {
        $entry = new Entry([
            'sectionId' => $template->sectionId,
            'typeId' => $template->typeId,
            'siteId' => $template->siteId,
            'title' => $title,
            'slug' => strtolower(str_replace(' ', '-', $title)) . '-' . substr(str_replace('-', '', StringHelper::UUID()), 0, 6),
            'enabled' => true,
        ]);
        self::save($entry);
        return $entry;
    }

    private static function save(ElementInterface $element): void
    {
        if (!Craft::$app->getElements()->saveElement($element)) {
            throw new RuntimeException('Could not save relation permission test element: ' . implode(' ', $element->getErrorSummary(true)));
        }
    }
}
