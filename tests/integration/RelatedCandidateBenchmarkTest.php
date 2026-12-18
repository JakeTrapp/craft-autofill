<?php

declare(strict_types=1);

namespace Tests\integration;

use Codeception\Test\Unit;
use Craft;
use craft\db\Table;
use craft\elements\Entry;
use craft\elements\Tag;
use craft\fields\Entries;
use craft\fields\PlainText;
use craft\fields\Tags;
use craft\helpers\Db;
use craft\helpers\Json;
use craft\helpers\StringHelper;
use craft\models\TagGroup;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\services\fields\adapters\AbstractRelatedElementsFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\EntriesFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\TagsFieldAdapter;
use Tests\Support\TestProject;

/**
 * Repeatable candidate-list benchmark for Tags and Entries relation fields with 1k, 5k
 * and 10k eligible synthetic targets. It is skipped in normal suite runs and only runs
 * when named explicitly:
 *
 *   verify-site autofill/<task> integration RelatedCandidateBenchmarkTest
 *
 * Results are written as JSON lines to tests/_output/related-candidate-benchmark.jsonl
 * inside the disposable testbench. Each configuration runs REPEATS times; the report
 * records the median, minimum and maximum latency, the session's query count
 * (MySQL "Questions"), the peak memory added by the call and the encoded size of the
 * candidate list and of the whole prompt contract.
 */
final class RelatedCandidateBenchmarkTest extends Unit
{
    private const SIZES = [1000, 5000, 10000];
    private const REPEATS = 5;
    private const SOURCE_COUNT = 60;

    protected function _before(): void
    {
        $named = implode(' ', $_SERVER['argv'] ?? []);
        if (!str_contains($named, 'RelatedCandidateBenchmarkTest')) {
            $this->markTestSkipped('Benchmark runs only when named explicitly.');
        }
        Craft::$app->getEntries()->reset();
    }

    public function testCandidateListsAtScale(): void
    {
        $label = getenv('AUTOFILL_BENCHMARK_LABEL') ?: (self::hasLimitSetting() ? 'change' : 'baseline');
        $out = Craft::getAlias('@root') . '/tests/_output/related-candidate-benchmark.jsonl';
        @mkdir(dirname($out), 0777, true);
        $handle = fopen($out, 'ab');
        self::assertNotFalse($handle);

        $sources = self::insertSourceElements(self::SOURCE_COUNT);

        foreach (self::SIZES as $size) {
            foreach (['tags', 'entries'] as $type) {
                [$adapter, $field, $reference] = $type === 'tags'
                    ? self::tagFixture($size, $sources)
                    : self::entryFixture($size, $sources);
                // Fresh table statistics, as on a site that wasn't bulk-loaded a moment ago.
                foreach ([Table::ELEMENTS, Table::ELEMENTS_SITES, Table::TAGS, Table::ENTRIES, Table::RELATIONS] as $table) {
                    Craft::$app->getDb()->createCommand('ANALYZE TABLE ' . Craft::$app->getDb()->quoteTableName($table))->queryAll();
                }
                // Craft memoizes element sources per request; a real request would see the new group.
                Craft::$app->getElementSources()->refreshSources();
                Craft::$app->getEntries()->reset();
                foreach (self::configurations() as $name => [$related, $limit]) {
                    if ($limit !== null && !self::hasLimitSetting()) {
                        continue;
                    }
                    $result = self::measure($adapter, $field, $reference, $related, $limit);
                    $row = ['label' => $label, 'type' => $type, 'eligible' => $size, 'config' => $name] + $result;
                    fwrite($handle, Json::encode($row) . "\n");
                }
            }
        }
        fclose($handle);
    }

    /** @return array<string, array{0: array<string,mixed>, 1: int|null}> */
    private static function configurations(): array
    {
        return [
            'popular-25' => [['mode' => 'topN', 'topN' => 25], null],
            'popular-500' => [['mode' => 'topN', 'topN' => 500], null],
            'all-default' => [['mode' => 'all'], null],
            'popular-25-unlimited' => [['mode' => 'topN', 'topN' => 25], 0],
            'all-limit-2000' => [['mode' => 'all'], 2000],
            'all-unlimited' => [['mode' => 'all'], 0],
        ];
    }

    private static function hasLimitSetting(): bool
    {
        return property_exists(AutofillPlugin::getInstance()->getSettings(), 'relatedCandidateLimit');
    }

    /** @return array<string, mixed> */
    private static function measure(AbstractRelatedElementsFieldAdapter $adapter, mixed $field, Entry $reference, array $related, ?int $limit): array
    {
        $settings = AutofillPlugin::getInstance()->getSettings();
        $previous = self::hasLimitSetting() ? $settings->relatedCandidateLimit : null;
        if ($limit !== null) {
            $settings->relatedCandidateLimit = $limit;
        }
        try {
            $latencies = [];
            $queries = [];
            $memory = [];
            $contract = [];
            for ($i = 0; $i < self::REPEATS; $i++) {
                gc_collect_cycles();
                $before = self::questions();
                memory_reset_peak_usage();
                $baseMemory = memory_get_usage();
                $start = hrtime(true);
                $contract = AbstractRelatedElementsFieldAdapter::withReferenceElement($reference, fn() => $adapter->buildPromptContract($field, ['related' => $related]));
                $latencies[] = (hrtime(true) - $start) / 1e6;
                $memory[] = memory_get_peak_usage() - $baseMemory;
                // The status query itself counts once.
                $queries[] = self::questions() - $before - 1;
            }
        } finally {
            if ($limit !== null) {
                $settings->relatedCandidateLimit = $previous;
            }
        }
        sort($latencies);
        sort($memory);
        sort($queries);
        $titles = $contract['candidateTitles'] ?? [];

        return [
            'repeats' => self::REPEATS,
            'medianMs' => round($latencies[intdiv(count($latencies), 2)], 1),
            'minMs' => round($latencies[0], 1),
            'maxMs' => round($latencies[count($latencies) - 1], 1),
            'queries' => $queries[intdiv(count($queries), 2)],
            'peakMemoryKb' => (int)round($memory[intdiv(count($memory), 2)] / 1024),
            'titles' => count($titles),
            'candidateBytes' => strlen(Json::encode($titles)),
            'contractBytes' => strlen(Json::encode($contract)),
            // The GENERATION_ROWS_JSON section for this one output, encoded as the prompt builder does.
            'promptRowBytes' => strlen(method_exists(\jtdev\craftautofill\services\ai\PromptBuilder::class, 'encodeRows')
                ? \jtdev\craftautofill\services\ai\PromptBuilder::encodeRows([['fieldContract' => $contract]])
                : Json::encode([['fieldContract' => $contract]], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)),
            'firstTitles' => array_slice($titles, 0, 3),
        ];
    }

    private static function questions(): int
    {
        $row = Craft::$app->getDb()->createCommand("SHOW SESSION STATUS LIKE 'Questions'")->queryOne();
        return (int)($row['Value'] ?? 0);
    }

    /** @return array{0: TagsFieldAdapter, 1: mixed, 2: Entry} */
    private static function tagFixture(int $size, array $sources): array
    {
        $suffix = self::suffix();
        $group = new TagGroup(['name' => 'Bench tags ' . $suffix, 'handle' => 'benchTags' . $suffix]);
        self::assertTrue(Craft::$app->getTags()->saveTagGroup($group));
        $other = new TagGroup(['name' => 'Bench other ' . $suffix, 'handle' => 'benchOther' . $suffix]);
        self::assertTrue(Craft::$app->getTags()->saveTagGroup($other));

        $ids = self::insertElements(Tag::class, $size, 'Tag', static fn(int $id): array => ['id' => $id, 'groupId' => $group->id, 'deletedWithGroup' => false], Table::TAGS);
        // Popular relations that point outside the field's source must never be offered.
        $outside = self::insertElements(Tag::class, 300, 'Outside tag', static fn(int $id): array => ['id' => $id, 'groupId' => $other->id, 'deletedWithGroup' => false], Table::TAGS);

        $project = TestProject::create(new Tags(['source' => 'taggroup:' . $group->uid]));
        self::insertPopularity((int)$project['target']->id, $ids, $outside, $sources);
        return [new TagsFieldAdapter(), $project['target'], $project['entry']];
    }

    /** @return array{0: EntriesFieldAdapter, 1: mixed, 2: Entry} */
    private static function entryFixture(int $size, array $sources): array
    {
        // A fresh section per size, so each run sees exactly $size eligible entries.
        $template = TestProject::create(new PlainText())['entry'];
        Db::update(Table::ELEMENTS, ['dateDeleted' => Db::prepareDateForDb(new \DateTime())], ['id' => $template->id]);
        $sectionUid = (string)Craft::$app->getEntries()->getSectionById((int)$template->sectionId)->uid;
        $ids = self::insertElements(Entry::class, $size, 'Entry ' . self::suffix(), static fn(int $id): array => [
            'id' => $id, 'sectionId' => $template->sectionId, 'typeId' => $template->typeId,
            'postDate' => Db::prepareDateForDb(new \DateTime('-1 day')), 'status' => 'live',
        ], Table::ENTRIES);

        $project = TestProject::create(new Entries([
            'sources' => ['section:' . $sectionUid],
            'showUnpermittedSections' => true,
            'showUnpermittedEntries' => true,
        ]));
        self::insertPopularity((int)$project['target']->id, $ids, [], $sources);
        return [new EntriesFieldAdapter(), $project['target'], $project['entry']];
    }

    /**
     * Bulk-inserts synthetic elements with titles. Every 97th title repeats the one before it,
     * so the candidate lists also exercise title de-duplication.
     *
     * @return int[]
     */
    private static function insertElements(string $type, int $count, string $prefix, callable $typeRow, string $typeTable): array
    {
        $db = Craft::$app->getDb();
        $siteId = (int)Craft::$app->getSites()->getPrimarySite()->id;
        $now = Db::prepareDateForDb(new \DateTime());
        $ids = [];
        $words = ['amber', 'birch', 'cedar', 'delta', 'ember', 'fjord', 'grove', 'harbor', 'island', 'juniper'];
        foreach (array_chunk(range(1, $count), 1000) as $chunk) {
            $uids = [];
            $rows = [];
            foreach ($chunk as $n) {
                $uid = StringHelper::UUID();
                $uids[] = $uid;
                $rows[] = [$type, true, false, $now, $now, $uid];
            }
            Db::batchInsert(Table::ELEMENTS, ['type', 'enabled', 'archived', 'dateCreated', 'dateUpdated', 'uid'], $rows);
            $byUid = (new \craft\db\Query())->select(['uid', 'id'])->from(Table::ELEMENTS)->where(['uid' => $uids])->pairs();
            $siteRows = [];
            $typeRows = [];
            foreach ($chunk as $index => $n) {
                $id = (int)$byUid[$uids[$index]];
                $ids[] = $id;
                $titleNumber = $n % 97 === 0 ? $n - 1 : $n;
                $title = sprintf('%s %05d %s %s', $prefix, $titleNumber, $words[$titleNumber % 10], $words[intdiv($titleNumber, 10) % 10]);
                $siteRows[] = [$id, $siteId, $title, 'bench-' . $id, true, $now, $now, StringHelper::UUID()];
                $typeRows[] = $typeRow($id) + ['dateCreated' => $now, 'dateUpdated' => $now];
            }
            Db::batchInsert(Table::ELEMENTS_SITES, ['elementId', 'siteId', 'title', 'slug', 'enabled', 'dateCreated', 'dateUpdated', 'uid'], $siteRows);
            Db::batchInsert($typeTable, array_keys($typeRows[0]), array_map('array_values', $typeRows));
        }
        unset($db);
        return $ids;
    }

    /** @return int[] */
    private static function insertSourceElements(int $count): array
    {
        $now = Db::prepareDateForDb(new \DateTime());
        $uids = [];
        $rows = [];
        for ($i = 0; $i < $count; $i++) {
            $uids[] = $uid = StringHelper::UUID();
            $rows[] = [Entry::class, true, false, $now, $now, $uid];
        }
        Db::batchInsert(Table::ELEMENTS, ['type', 'enabled', 'archived', 'dateCreated', 'dateUpdated', 'uid'], $rows);
        return array_map('intval', (new \craft\db\Query())->select('id')->from(Table::ELEMENTS)->where(['uid' => $uids])->column());
    }

    /**
     * Sparse popularity: 5% of eligible targets are related, with counts from 1 to 40 and ties.
     * The most popular targets of all are outside the source or soft-deleted, so the old
     * 8x over-fetch can come back short.
     */
    private static function insertPopularity(int $fieldId, array $ids, array $outside, array $sources): void
    {
        $now = Db::prepareDateForDb(new \DateTime());
        $rows = [];
        $popular = max(50, intdiv(count($ids), 20));
        for ($k = 0; $k < $popular; $k++) {
            $target = $ids[($k * 7 + 3) % count($ids)];
            $relations = 1 + ($k * 37) % 40;
            for ($s = 0; $s < $relations; $s++) {
                $rows[] = [$fieldId, $sources[$s], $target, $s + 1, $now, $now, StringHelper::UUID()];
            }
        }
        foreach ($outside as $target) {
            foreach (array_slice($sources, 0, 50) as $s => $source) {
                $rows[] = [$fieldId, $source, $target, $s + 1, $now, $now, StringHelper::UUID()];
            }
        }
        // Missing elements: soft-deleted targets with the highest counts.
        $deleted = array_slice($ids, -30);
        Db::update(Table::ELEMENTS, ['dateDeleted' => $now], ['id' => $deleted]);
        foreach ($deleted as $target) {
            foreach ($sources as $s => $source) {
                $rows[] = [$fieldId, $source, $target, $s + 1, $now, $now, StringHelper::UUID()];
            }
        }
        foreach (array_chunk($rows, 2000) as $chunk) {
            Db::batchInsert(Table::RELATIONS, ['fieldId', 'sourceId', 'targetId', 'sortOrder', 'dateCreated', 'dateUpdated', 'uid'], $chunk);
        }
    }

    private static function suffix(): string
    {
        return substr(str_replace('-', '', StringHelper::UUID()), 0, 8);
    }
}
