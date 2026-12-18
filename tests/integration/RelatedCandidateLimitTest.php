<?php

declare(strict_types=1);

namespace Tests\integration;

use Codeception\Test\Unit;
use Craft;
use craft\db\Table;
use craft\elements\Tag;
use craft\fields\Tags;
use craft\helpers\Db;
use craft\helpers\StringHelper;
use craft\models\TagGroup;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\services\ai\PromptBuilder;
use jtdev\craftautofill\services\fields\adapters\AbstractRelatedElementsFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\TagsFieldAdapter;
use RuntimeException;
use Tests\Support\TestProject;

/**
 * relatedCandidateLimit: one ceiling for Most popular and All, default 1000, 0 unlimited, applied
 * the same way in candidate generation, workflow validation and the agent API.
 */
final class RelatedCandidateLimitTest extends Unit
{
    private mixed $previousLimit;

    protected function _before(): void
    {
        $this->previousLimit = AutofillPlugin::getInstance()->getSettings()->relatedCandidateLimit;
        Craft::$app->getEntries()->reset();
        Craft::$app->getElementSources()->refreshSources();
    }

    protected function _after(): void
    {
        AutofillPlugin::getInstance()->getSettings()->relatedCandidateLimit = $this->previousLimit;
    }

    public function testDefaultsCapAllAtOneThousandAndKeepMostPopularAtTwentyFive(): void
    {
        self::assertSame(1000, AutofillPlugin::getInstance()->getSettings()->getRelatedCandidateLimit());
        $fixture = $this->tagField(1200);

        $all = $this->contract($fixture, ['mode' => 'all']);
        self::assertCount(1000, $all['candidateTitles']);
        self::assertSame(sprintf('Tag %05d', 1), $all['candidateTitles'][0]);
        self::assertContains('The candidate list is limited to 1000 of the available titles.', $all['rules']);

        // Existing workflows without a stored count keep the default of 25, and say nothing about the ceiling.
        $popular = $this->contract($fixture, ['mode' => 'topN']);
        self::assertCount(25, $popular['candidateTitles']);
        self::assertSame(25, $popular['topN']);
        self::assertNotContains('The candidate list is limited to 1000 of the available titles.', $popular['rules']);
    }

    public function testCustomLimitCapsBothModesButNeverRaisesASmallerSelection(): void
    {
        $fixture = $this->tagField(120);
        $this->setLimit(50);

        $all = $this->contract($fixture, ['mode' => 'all']);
        self::assertCount(50, $all['candidateTitles']);
        self::assertContains('The candidate list is limited to 50 of the available titles.', $all['rules']);

        $small = $this->contract($fixture, ['mode' => 'topN', 'topN' => 10]);
        self::assertCount(10, $small['candidateTitles']);
        self::assertNotContains('The candidate list is limited to 50 of the available titles.', $small['rules']);

        // A count saved before the ceiling was lowered still runs, capped and said so.
        $stored = $this->contract($fixture, ['mode' => 'topN', 'topN' => 80]);
        self::assertCount(50, $stored['candidateTitles']);
        self::assertContains('The candidate list is limited to 50 of the available titles.', $stored['rules']);
    }

    public function testZeroRemovesTheCeilingButNotTheEditorsCount(): void
    {
        $fixture = $this->tagField(1100);
        $this->setLimit(0);

        $all = $this->contract($fixture, ['mode' => 'all']);
        self::assertCount(1100, $all['candidateTitles']);
        self::assertSame([], array_filter($all['rules'], static fn(string $rule): bool => str_contains($rule, 'limited to')));

        self::assertCount(25, $this->contract($fixture, ['mode' => 'topN', 'topN' => 25])['candidateTitles']);
        self::assertCount(1050, $this->contract($fixture, ['mode' => 'topN', 'topN' => 1050])['candidateTitles']);
    }

    public function testListsAtExactlyTheLimitAreNotReportedAsLimited(): void
    {
        $fixture = $this->tagField(40);
        $this->setLimit(40);
        $all = $this->contract($fixture, ['mode' => 'all']);
        self::assertCount(40, $all['candidateTitles']);
        self::assertSame([], array_filter($all['rules'], static fn(string $rule): bool => str_contains($rule, 'limited to')));
    }

    public function testDuplicateAndBlankTitlesAreOfferedOnceAndDoNotShortenTheList(): void
    {
        // Titles 1–30, with 5 extra copies of "Tag 00003", one blank and one whitespace-only title.
        $fixture = $this->tagField(30, extra: ['Tag 00003', 'Tag 00003', 'Tag 00003', 'Tag 00003', 'Tag 00003', '', '   ']);
        $this->setLimit(20);

        $all = $this->contract($fixture, ['mode' => 'all']);
        self::assertCount(20, $all['candidateTitles']);
        self::assertSame(array_values(array_unique($all['candidateTitles'])), $all['candidateTitles']);
        self::assertSame(array_map(static fn(int $n): string => sprintf('Tag %05d', $n), range(1, 20)), $all['candidateTitles']);
        self::assertNotContains('', $all['candidateTitles']);

        // An ambiguous title is still offered once but can't be applied: the suggestion check refuses to guess.
        $errors = AbstractRelatedElementsFieldAdapter::withReferenceElement($fixture['entry'], fn() => $fixture['adapter']->suggestionValidationErrors($fixture['field'], ['selectedTitles' => ['Tag 00003']]));
        self::assertNotSame([], $errors);
        self::assertTrue($fixture['adapter']->validateSuggestion($fixture['field'], ['selectedTitles' => ['tag 00004']]), 'Case-insensitive exact titles still match.');
    }

    public function testSparsePopularityRanksUsedTitlesThenFillsAlphabeticallyAndSkipsIneligibleTargets(): void
    {
        $fixture = $this->tagField(30);
        $ids = $fixture['ids'];
        $outside = $this->tagField(5, prefix: 'Outside');
        $deleted = [$ids[29]];
        Db::update(Table::ELEMENTS, ['dateDeleted' => Db::prepareDateForDb(new \DateTime())], ['id' => $deleted]);
        // Counts: Tag 00010 ×3, Tag 00020 ×2, Tag 00005 ×2 (tie, by title), Tag 00007 ×1.
        // Outside-source and deleted targets are related most often of all.
        $this->relate($fixture, [$ids[9] => 3, $ids[19] => 2, $ids[4] => 2, $ids[6] => 1, $outside['ids'][0] => 9, $deleted[0] => 9]);

        $titles = $this->contract($fixture, ['mode' => 'topN', 'topN' => 8])['candidateTitles'];
        self::assertSame(['Tag 00010', 'Tag 00005', 'Tag 00020', 'Tag 00007', 'Tag 00001', 'Tag 00002', 'Tag 00003', 'Tag 00004'], $titles);
        self::assertSame($titles, $this->contract($fixture, ['mode' => 'topN', 'topN' => 8])['candidateTitles'], 'Repeated runs return the same order.');
        self::assertNotContains('Tag 00030', $this->contract($fixture, ['mode' => 'all'])['candidateTitles'], 'Deleted elements are never offered.');
        self::assertCount(29, $this->contract($fixture, ['mode' => 'topN', 'topN' => 500])['candidateTitles']);
    }

    public function testWorkflowValidationRejectsCountsOverTheLimitAndInvalidConfig(): void
    {
        $fixture = $this->tagField(3);
        $service = AutofillPlugin::getInstance()->getWorkflowService();

        $this->setLimit(100);
        $workflow = $this->workflow($fixture, ['mode' => 'topN', 'topN' => 101]);
        self::assertFalse($service->saveWorkflow($workflow));
        self::assertStringContainsString('whole number from 1 to 100', implode(' ', $workflow->getErrors('rows')));
        foreach ([0, -3, '2.5', 'many'] as $invalid) {
            $workflow = $this->workflow($fixture, ['mode' => 'topN', 'topN' => $invalid]);
            self::assertFalse($service->saveWorkflow($workflow), 'Rejects ' . var_export($invalid, true));
        }
        $workflow = $this->workflow($fixture, ['mode' => 'topN', 'topN' => 100]);
        self::assertTrue($service->saveWorkflow($workflow), implode(' ', $workflow->getFirstErrors()));
        // All ignores the stored count, so an old large value doesn't block saving.
        $workflow = $this->workflow($fixture, ['mode' => 'all', 'topN' => 5000]);
        self::assertTrue($service->saveWorkflow($workflow), implode(' ', $workflow->getFirstErrors()));

        $this->setLimit(0);
        $workflow = $this->workflow($fixture, ['mode' => 'topN', 'topN' => 5000]);
        self::assertTrue($service->saveWorkflow($workflow), implode(' ', $workflow->getFirstErrors()));

        $this->setLimit('lots');
        $workflow = $this->workflow($fixture, ['mode' => 'topN', 'topN' => 25]);
        self::assertFalse($service->saveWorkflow($workflow));
        self::assertStringContainsString('relatedCandidateLimit in config/autofill.php must be a whole number of 0 or more', implode(' ', $workflow->getErrors('rows')));
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('relatedCandidateLimit in config/autofill.php');
        $this->contract($fixture, ['mode' => 'all']);
    }

    public function testAgentOptionsUseTheSameRule(): void
    {
        $api = AutofillPlugin::getInstance()->get('agentApi');
        $merge = fn(array $related): array => (fn() => $this->mergeOptions(['related' => ['mode' => 'topN', 'topN' => 25, 'forceUseCurrentValues' => false]], ['related' => $related], 'tags', 'topics'))->call($api);

        $this->setLimit(1000);
        self::assertSame(1000, $merge(['topN' => 1000])['related']['topN']);
        self::assertSame(25, $merge(['mode' => 'all'])['related']['topN']);
        try {
            $merge(['topN' => 1001]);
            self::fail('A count over the limit was accepted.');
        } catch (RuntimeException $error) {
            self::assertStringContainsString('whole number from 1 to 1000', $error->getMessage());
        }
        $this->setLimit(0);
        self::assertSame(2500, $merge(['topN' => 2500])['related']['topN']);
        self::assertStringContainsString('relatedCandidateLimit is 0', (fn() => $this->relatedOptionHelp())->call($api));
    }

    public function testPromptKeepsEachCandidateListOnOneLine(): void
    {
        $rows = [['fieldName' => 'topics', 'fieldContract' => ['candidateTitles' => ['A "quoted" / title', 'B'], 'rules' => ['x']]], ['fieldName' => 'text', 'fieldContract' => ['type' => 'string']]];
        $encoded = PromptBuilder::encodeRows($rows);
        self::assertSame($rows, json_decode($encoded, true));
        self::assertStringContainsString('"candidateTitles": ["A \"quoted\" / title","B"]', $encoded);
    }

    public function testEditorStatsCountEligibleCandidatesWithoutLoadingElements(): void
    {
        $fixture = $this->tagField(12, extra: ['Tag 00001']);
        $stats = $fixture['adapter']->candidateStats($fixture['field']);
        self::assertSame(13, $stats['count']);
        self::assertSame(13 * strlen('Tag 00001'), $stats['titleChars']);
    }

    private function setLimit(mixed $limit): void
    {
        AutofillPlugin::getInstance()->getSettings()->relatedCandidateLimit = $limit;
    }

    /** @return array<string,mixed> */
    private function contract(array $fixture, array $related): array
    {
        return AbstractRelatedElementsFieldAdapter::withReferenceElement($fixture['entry'], fn() => $fixture['adapter']->buildPromptContract($fixture['field'], ['related' => $related]));
    }

    private function workflow(array $fixture, array $related): Workflow
    {
        return new Workflow([
            'handle' => 'related-limit-' . strtolower(StringHelper::randomString(6)),
            'name' => 'Related limit',
            'scope' => 'entry',
            'entryTypeUid' => (string)$fixture['entry']->getType()->uid,
            'rows' => [[
                'targetFieldUid' => $fixture['targetUid'],
                'prompt' => 'Choose topics.',
                'requiresApproval' => true,
                'related' => $related + ['forceUseCurrentValues' => false],
            ]],
            'contextRows' => [],
        ]);
    }

    /** @param array<int,int> $countsById */
    private function relate(array $fixture, array $countsById): void
    {
        $now = Db::prepareDateForDb(new \DateTime());
        $sources = [];
        $rows = [];
        foreach ($countsById as $targetId => $count) {
            for ($i = 0; $i < $count; $i++) {
                $sources[$i] ??= $this->insertTags($fixture['groupId'], ['Relation source ' . $i])[0];
                $rows[] = [(int)$fixture['field']->id, $sources[$i], $targetId, 1, $now, $now, StringHelper::UUID()];
            }
        }
        // The relation sources are tags in the same group; remove them from the candidate pool.
        Db::update(Table::ELEMENTS, ['dateDeleted' => $now], ['id' => array_values($sources)]);
        Db::batchInsert(Table::RELATIONS, ['fieldId', 'sourceId', 'targetId', 'sortOrder', 'dateCreated', 'dateUpdated', 'uid'], $rows);
    }

    /**
     * A Tags field over a new group with titles "Tag 00001"… (or $prefix), bulk-inserted.
     *
     * @param string[] $extra additional raw titles
     * @return array{adapter: TagsFieldAdapter, field: mixed, entry: \craft\elements\Entry, targetUid: string, ids: int[], groupId: int}
     */
    private function tagField(int $count, array $extra = [], string $prefix = 'Tag'): array
    {
        $suffix = substr(str_replace('-', '', StringHelper::UUID()), 0, 8);
        $group = new TagGroup(['name' => 'Limit tags ' . $suffix, 'handle' => 'limitTags' . $suffix]);
        self::assertTrue(Craft::$app->getTags()->saveTagGroup($group));
        $titles = array_map(static fn(int $n): string => sprintf('%s %05d', $prefix, $n), range(1, $count));
        $ids = $this->insertTags((int)$group->id, array_merge($titles, $extra));
        Craft::$app->getElementSources()->refreshSources();
        $project = TestProject::create(new Tags(['source' => 'taggroup:' . $group->uid]));
        return [
            'adapter' => new TagsFieldAdapter(),
            'field' => $project['target'],
            'entry' => $project['entry'],
            'targetUid' => $project['targetUid'],
            'ids' => $ids,
            'groupId' => (int)$group->id,
        ];
    }

    /** @return int[] in title order */
    private function insertTags(int $groupId, array $titles): array
    {
        $siteId = (int)Craft::$app->getSites()->getPrimarySite()->id;
        $now = Db::prepareDateForDb(new \DateTime());
        $ids = [];
        foreach (array_chunk($titles, 500) as $chunk) {
            $uids = array_map(static fn(): string => StringHelper::UUID(), $chunk);
            Db::batchInsert(Table::ELEMENTS, ['type', 'enabled', 'archived', 'dateCreated', 'dateUpdated', 'uid'], array_map(static fn(string $uid): array => [Tag::class, true, false, $now, $now, $uid], $uids));
            $byUid = (new \craft\db\Query())->select(['uid', 'id'])->from(Table::ELEMENTS)->where(['uid' => $uids])->pairs();
            $sites = [];
            $tags = [];
            foreach ($chunk as $index => $title) {
                $id = (int)$byUid[$uids[$index]];
                $ids[] = $id;
                $sites[] = [$id, $siteId, $title, 'limit-' . $id, true, $now, $now, StringHelper::UUID()];
                $tags[] = [$id, $groupId, false, $now, $now];
            }
            Db::batchInsert(Table::ELEMENTS_SITES, ['elementId', 'siteId', 'title', 'slug', 'enabled', 'dateCreated', 'dateUpdated', 'uid'], $sites);
            Db::batchInsert(Table::TAGS, ['id', 'groupId', 'deletedWithGroup', 'dateCreated', 'dateUpdated'], $tags);
        }
        return $ids;
    }
}
