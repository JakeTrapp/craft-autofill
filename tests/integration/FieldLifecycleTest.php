<?php

declare(strict_types=1);

namespace Tests\integration;

use Codeception\Test\Unit;
use Craft;
use craft\base\ElementInterface;
use craft\base\FieldInterface;
use craft\db\Query;
use craft\elements\Entry;
use craft\fields\Addresses;
use craft\fields\ButtonGroup;
use craft\fields\Checkboxes;
use craft\fields\Date;
use craft\fields\Dropdown;
use craft\fields\Entries;
use craft\fields\Icon;
use craft\fields\Json;
use craft\fields\Link;
use craft\fields\Money;
use craft\fields\Number;
use craft\fields\RadioButtons;
use craft\fields\Range;
use craft\fields\Table;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\services\fields\adapters\AddressesFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\ButtonGroupFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\CheckboxesFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\CkeditorFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\FieldAdapterInterface;
use jtdev\craftautofill\services\fields\adapters\IconFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\JsonFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\LinkFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\MoneyFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\PlainTextFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\RadioButtonsFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\RangeFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\SeomaticFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\TableFieldAdapter;
use nystudio107\seomatic\fields\SeoSettings;
use RuntimeException;
use Tests\Support\TestProject;

/** Takes one field of each kind through proposal, edit, validation, assignment and comparison. */
final class FieldLifecycleTest extends Unit
{
    private string $timeZone;

    protected function _before(): void
    {
        $this->timeZone = Craft::$app->getTimeZone();
        Craft::$app->getEntries()->reset();
        \craft\base\Element::forgetSources();
        (fn() => $this->sources = [])->call(Craft::$app->getElementSources());
    }

    protected function _after(): void
    {
        Craft::$app->setTimeZone($this->timeZone);
    }

    public function testScalar(): void
    {
        $this->lifecycle(
            new Number(['min' => 0, 'max' => 100, 'decimals' => 1]),
            proposal: '12.5',
            normalized: 12.5,
            editor: ['type' => 'textarea', 'source' => 'fallback:textarea', 'displayMode' => 'default'],
            invalid: 101,
            error: 'Suggestion value is not valid for this field type.',
            edit: '40',
            comparison: ['type' => 'text', 'current' => '', 'suggested' => '40'],
            saved: static fn(mixed $value): mixed => (float)$value,
            expected: 40.0,
        );
    }

    public function testOption(): void
    {
        $this->lifecycle(
            new Dropdown(['options' => [['label' => 'Red', 'value' => 'r', 'default' => false], ['label' => 'Blue', 'value' => 'b', 'default' => false]]]),
            proposal: 'Red',
            normalized: 'r',
            editor: [
                'type' => 'dropdown', 'source' => 'contract:options', 'displayValue' => 'Red',
                'options' => [['value' => 'r', 'label' => 'Red'], ['value' => 'b', 'label' => 'Blue']],
                'selectionMode' => 'single',
            ],
            invalid: 'Green',
            error: 'Suggestion value is not valid for this field type.',
            edit: 'b',
            comparison: null,
            saved: static fn(mixed $value): string => (string)$value,
            expected: 'b',
        );
    }

    public function testRelationMinimumCountsRetainedSelections(): void
    {
        $source = TestProject::create(new Entries(['sources' => ['*']]));
        $titles = ['Lifecycle one', 'Lifecycle two', 'Lifecycle three'];
        $ids = [];
        foreach ($titles as $title) {
            $entry = new Entry(['sectionId' => $source['entry']->sectionId, 'typeId' => $source['entry']->typeId, 'siteId' => $source['siteId'], 'title' => $title]);
            $this->save($entry);
            $ids[$title] = (int)$entry->id;
        }
        $field = new Entries([
            'sources' => ['section:' . $source['entry']->getSection()->uid],
            'maintainHierarchy' => false, 'allowLimit' => true, 'minRelations' => 2, 'maxRelations' => 3,
            'showUnpermittedSections' => true, 'showUnpermittedEntries' => true,
        ]);
        $this->lifecycle(
            $field,
            proposal: ['selectedTitles' => ['Lifecycle two']],
            normalized: ['Lifecycle one', 'Lifecycle two'],
            editor: ['type' => 'relatedTitles', 'source' => 'adapter:related'],
            invalid: ['selectedTitles' => ['Lifecycle one']],
            error: 'This field requires at least 2 selections. The suggestion contains 1.',
            edit: ['Lifecycle one', 'Lifecycle three'],
            comparison: null,
            saved: static fn(mixed $value): array => array_map(static fn(Entry $entry): int => (int)$entry->id, $value->status(null)->all()),
            expected: [$ids['Lifecycle one'], $ids['Lifecycle three']],
            seed: [$ids['Lifecycle one']],
            row: ['related' => ['mode' => 'all', 'forceUseCurrentValues' => true]],
        );
    }

    public function testDateOnlyKeepsItsDayInAnyTimeZone(): void
    {
        foreach (['America/Los_Angeles', 'Pacific/Auckland'] as $timeZone) {
            Craft::$app->setTimeZone($timeZone);
            $this->lifecycle(
                new Date(['showDate' => true, 'showTime' => false]),
                proposal: '2026-03-08',
                normalized: '2026-03-08',
                editor: ['type' => 'date', 'source' => 'contract:format=date'],
                invalid: '2026-02-30',
                error: 'Suggestion value is not valid for this field type.',
                edit: '2026-11-01',
                comparison: null,
                saved: static fn(mixed $value): string => $value->format('Y-m-d'),
                expected: '2026-11-01',
            );
        }
    }

    public function testTable(): void
    {
        $editor = $this->lifecycle(
            new Table([
                'columns' => [
                    'col1' => ['heading' => 'Label', 'handle' => 'label', 'type' => 'singleline'],
                    'col2' => ['heading' => 'Amount', 'handle' => 'amount', 'type' => 'number'],
                ],
                'minRows' => 1, 'maxRows' => 2, 'defaults' => [],
            ]),
            proposal: ['rows' => [['label' => 'Visitors', 'amount' => 12]]],
            normalized: [['col1' => 'Visitors', 'col2' => 12]],
            editor: ['type' => 'tablePreview', 'source' => 'adapter:table', 'displayMode' => 'table', 'rowCount' => 1, 'columnCount' => 2, 'staticRows' => false, 'columnLabels' => ['Label', 'Amount']],
            invalid: ['rows' => [['label' => 'One'], ['label' => 'Two'], ['label' => 'Three']]],
            error: 'Suggestion value is not valid for this field type.',
            edit: [['col1' => 'Edited', 'col2' => 7]],
            comparison: null,
            saved: static fn(mixed $value): array => [$value[0]['col1'], (float)$value[0]['col2']],
            expected: ['Edited', 7.0],
        );
        self::assertStringContainsString('Visitors', $editor['previewHtml']);
    }

    public function testAddress(): void
    {
        $this->lifecycle(
            new Addresses(['maxAddresses' => 1]),
            proposal: ['addresses' => [['label' => 'Office', 'country' => 'United States', 'addressLine1' => '1 Main St', 'city' => 'Austin', 'state' => 'TX', 'zipCode' => '78701']]],
            normalized: [['title' => 'Office', 'countryCode' => 'US', 'administrativeArea' => 'TX', 'locality' => 'Austin', 'postalCode' => '78701', 'addressLine1' => '1 Main St']],
            editor: ['type' => 'addresses', 'source' => 'adapter:addresses'],
            invalid: [['title' => 'Office', 'countryCode' => 'Nowhere']],
            error: 'Suggestion value is not valid for this field type.',
            edit: [['title' => 'Studio', 'countryCode' => 'CA', 'administrativeArea' => 'ON', 'locality' => 'Toronto', 'postalCode' => 'M5V 2T6', 'addressLine1' => '2 King St']],
            comparison: null,
            saved: static fn(mixed $value): array => [$value->one()->title, $value->one()->countryCode, $value->one()->locality],
            expected: ['Studio', 'CA', 'Toronto'],
            // New addresses have no ID to compare by, so the same values stay available for review.
            matchesOnceSaved: false,
        );
    }

    public function testAddressEditsMatchByIdAndNeverCreateNestedDrafts(): void
    {
        $project = TestProject::create(new Addresses());
        $entry = $project['entry'];
        $entry->setFieldValue($project['target']->handle, ['new:1' => ['title' => 'Office', 'countryCode' => 'US', 'locality' => 'Austin']]);
        $this->save($entry);
        $draft = Craft::$app->getDrafts()->createDraft($entry, (int)\craft\elements\User::find()->admin()->one()->id);
        $id = (string)$draft->getFieldValue($project['target']->handle)->one()->id;
        $runtime = AutofillPlugin::getInstance()->getWorkflowRuntimeService();
        $suggestion = static fn(string $city): array => ['targetFieldUid' => $project['targetUid'], 'value' => [['_id' => $id, 'title' => 'Office', 'locality' => $city]]];
        $before = $this->elementCount();

        self::assertTrue($runtime->matchesSavedValue($draft, $suggestion('Austin')));
        self::assertFalse($runtime->matchesSavedValue($draft, $suggestion('Dallas')));
        $comparison = $runtime->comparison($draft, $suggestion('Dallas'));
        self::assertStringContainsString('Austin', $comparison['current']);
        self::assertStringContainsString('Dallas', $comparison['suggested']);
        self::assertSame($before, $this->elementCount());
    }

    public function testSeomatic(): void
    {
        $this->lifecycle(
            new SeoSettings(['generalTabEnabled' => true, 'generalEnabledFields' => ['seoTitle', 'seoDescription']]),
            proposal: ['seoTitle' => 'Proposed title', 'seoDescription' => 'Turned off for this output', 'seoKeywords' => 'not enabled'],
            normalized: ['seoTitle' => 'Proposed title'],
            editor: ['type' => 'seomaticBasic', 'source' => 'adapter:seomatic', 'visibleFields' => ['seoTitle' => true, 'siteNamePosition' => false, 'seoDescription' => false, 'seoKeywords' => false]],
            invalid: ['seoDescription' => 'Only a section this output leaves out'],
            error: 'Suggestion value is not valid for this field type. An empty suggestion cannot erase existing content.',
            edit: ['seoTitle' => 'Edited title'],
            comparison: null,
            saved: static fn(mixed $value): string => $value->metaGlobalVars->seoTitle,
            expected: 'Edited title',
            row: ['seomatic' => ['includeSeoDescription' => false]],
        );
    }

    public function testAdapterWrittenAgainstTheInterfaceAloneStillWorks(): void
    {
        $service = AutofillPlugin::getInstance()->getFieldAdapterService();
        $adapter = $this->createStub(FieldAdapterInterface::class);
        $adapter->method('getKey')->willReturn('json');
        $adapter->method('supports')->willReturnCallback(static fn(FieldInterface $field): bool => $field instanceof Json);
        $adapter->method('validateSuggestion')->willReturnCallback(static fn(FieldInterface $field, mixed $value): bool => $value !== 'invalid');
        $adapter->method('normalizeSuggestion')->willReturnCallback(static fn(FieldInterface $field, mixed $value): mixed => $value);
        $adapter->method('applySuggestionToEntry')->willReturnCallback(static function(FieldInterface $field, Entry $entry, mixed $value): mixed {
            $entry->setFieldValue($field->handle, ['custom' => $value]);
            return $value;
        });
        $service->registerAdapter($adapter);
        try {
            $this->lifecycle(
                new Json(),
                proposal: 'one',
                normalized: 'one',
                editor: ['type' => 'textarea', 'source' => 'adapter:json', 'displayMode' => 'json'],
                invalid: 'invalid',
                error: 'Suggestion value is not valid for this field type.',
                edit: 'two',
                comparison: null,
                saved: static fn(mixed $value): mixed => $value['custom'],
                expected: 'two',
            );
        } finally {
            $service->registerAdapter(new JsonFieldAdapter());
        }
    }

    /** Only a built-in key selects that field type's editor; a subclass under its own key keeps the plain one. */
    public function testAdapterExtendingABuiltInUnderItsOwnKeyKeepsThePlainReview(): void
    {
        $textarea = ['type' => 'textarea', 'source' => 'fallback:textarea', 'displayMode' => 'default'];
        $options = ['options' => [['label' => 'Red', 'value' => 'r', 'default' => false], ['label' => 'Blue', 'value' => 'b', 'default' => false]]];
        $optionList = [['value' => 'r', 'label' => 'Red'], ['value' => 'b', 'label' => 'Blue']];
        $single = ['type' => 'dropdown', 'source' => 'contract:options', 'displayValue' => 'Red', 'options' => $optionList, 'selectionMode' => 'single'];
        $multiple = ['type' => 'multiselect', 'displayValue' => ['Red'], 'selectionMode' => 'multiple'] + $single;
        $cases = [
            'json' => [new Json(), new class() extends JsonFieldAdapter {
                public function getKey(): string { return 'custom'; }
            }, ['a' => 1], $textarea],
            'table' => [new Table(['columns' => ['col1' => ['heading' => 'Label', 'handle' => 'label', 'type' => 'singleline']], 'defaults' => []]), new class() extends TableFieldAdapter {
                public function getKey(): string { return 'custom'; }
            }, ['rows' => [['label' => 'One']]], $textarea],
            'link' => [new Link(['types' => ['url']]), new class() extends LinkFieldAdapter {
                public function getKey(): string { return 'custom'; }
            }, ['type' => 'url', 'value' => 'https://example.com'], $textarea],
            'icon' => [new Icon(), new class() extends IconFieldAdapter {
                public function getKey(): string { return 'custom'; }
            }, 'house', $textarea],
            'range' => [new Range(['min' => 0, 'max' => 10]), new class() extends RangeFieldAdapter {
                public function getKey(): string { return 'custom'; }
            }, 5, $textarea],
            'money' => [new Money(['currency' => 'USD']), new class() extends MoneyFieldAdapter {
                public function getKey(): string { return 'custom'; }
            }, '12.50', $textarea],
            'addresses' => [new Addresses(), new class() extends AddressesFieldAdapter {
                public function getKey(): string { return 'custom'; }
            }, ['addresses' => [['label' => 'Office', 'country' => 'United States']]], $textarea],
            'seomatic' => [new SeoSettings(['generalTabEnabled' => true, 'generalEnabledFields' => ['seoTitle']]), new class() extends SeomaticFieldAdapter {
                public function getKey(): string { return 'custom'; }
            }, ['seoTitle' => 'Title'], $textarea],
            'ckeditor' => [new \craft\ckeditor\Field(), new class() extends CkeditorFieldAdapter {
                public function getKey(): string { return 'custom'; }
            }, '<p>Text</p>', $textarea],
            'checkboxes' => [new Checkboxes($options), new class() extends CheckboxesFieldAdapter {
                public function getKey(): string { return 'custom'; }
            }, ['r'], $multiple],
            'radioButtons' => [new RadioButtons($options), new class() extends RadioButtonsFieldAdapter {
                public function getKey(): string { return 'custom'; }
            }, 'r', $single],
            'buttonGroup' => [new ButtonGroup($options), new class() extends ButtonGroupFieldAdapter {
                public function getKey(): string { return 'custom'; }
            }, 'r', $single],
            // The key decides in the other direction too.
            'another built-in key' => [new Json(), new class() extends PlainTextFieldAdapter {
                public function getKey(): string { return 'range'; }
                public function supports(FieldInterface $field): bool { return $field instanceof Json; }
                public function validateSuggestion(FieldInterface $field, mixed $value): bool { return $value === 'text'; }
            }, 'text', ['type' => 'range', 'source' => 'adapter:range', 'min' => 0, 'max' => 100, 'step' => 1, 'suffix' => '']],
        ];
        foreach ($cases as $name => [$field, $adapter, $proposal, $editor]) {
            $this->withFirstAdapter($adapter, function() use ($name, $field, $proposal, $editor): void {
                [$runtime, $workflow, $entry, $project] = $this->workflowFor($field);
                $suggestion = $runtime->normalize(json_encode([['fieldName' => $project['targetUid'], 'value' => $proposal]], JSON_THROW_ON_ERROR), $workflow, $entry)[0];
                self::assertSame([], $suggestion['validationErrors'], $name);
                self::assertEquals($editor, $suggestion['reviewEditor'], $name);
            });
        }
    }

    public function testEmptyJsonIsOnlyRefusedUnderTheJsonKey(): void
    {
        $custom = new class() extends JsonFieldAdapter {
            public function getKey(): string { return 'customJson'; }
        };
        foreach ([[new JsonFieldAdapter(), ['An empty suggestion cannot erase existing content.']], [$custom, []]] as [$adapter, $errors]) {
            $this->withFirstAdapter($adapter, function() use ($errors): void {
                [$runtime, $workflow, $entry, $project] = $this->workflowFor(new Json(), ['kept' => true]);
                $suggestion = $runtime->normalize(json_encode([['fieldName' => $project['targetUid'], 'value' => '{}']], JSON_THROW_ON_ERROR), $workflow, $entry)[0];
                self::assertSame('[]', $suggestion['value']);
                self::assertSame($errors, $suggestion['validationErrors']);
                try {
                    $runtime->apply($workflow, $entry, ['validationErrors' => []] + $suggestion);
                    self::assertSame([], $errors, 'An empty suggestion was saved.');
                } catch (RuntimeException $exception) {
                    self::assertSame($errors, [$exception->getMessage()]);
                }
            });
        }
    }

    public function testAddressComparisonNeverCreatesDraftsWhateverTheAdapterExtends(): void
    {
        $adapter = new class() extends PlainTextFieldAdapter {
            public function getKey(): string { return 'customAddresses'; }
            public function supports(FieldInterface $field): bool { return $field instanceof Addresses; }
            public function normalizeSuggestion(FieldInterface $field, mixed $value): mixed { return (new AddressesFieldAdapter())->normalizeSuggestion($field, $value); }
            public function applySuggestionToEntry(FieldInterface $field, ElementInterface $entry, mixed $value): mixed { return (new AddressesFieldAdapter())->applySuggestionToEntry($field, $entry, $value); }
        };
        $this->withFirstAdapter($adapter, fn() => $this->testAddressEditsMatchByIdAndNeverCreateNestedDrafts());
    }

    /** Puts an adapter ahead of the built-in ones for the callback. */
    private function withFirstAdapter(FieldAdapterInterface $adapter, callable $callback): void
    {
        $service = AutofillPlugin::getInstance()->getFieldAdapterService();
        $swap = function(array $adapters): array {
            $previous = $this->adapters;
            $this->adapters = $adapters;
            return $previous;
        };
        $previous = $swap->call($service, [$adapter]);
        $swap->call($service, [$adapter->getKey() => $adapter] + $previous);
        try {
            $callback();
        } finally {
            $swap->call($service, $previous);
        }
    }

    /** @return array{\jtdev\craftautofill\services\workflows\WorkflowRuntimeService, \jtdev\craftautofill\models\Workflow, Entry, array<string, mixed>} */
    private function workflowFor(FieldInterface $field, mixed $seed = null): array
    {
        $project = TestProject::create($field);
        if ($seed !== null) {
            $project['entry']->setFieldValue($project['target']->handle, $seed);
            $this->save($project['entry']);
        }
        $plugin = AutofillPlugin::getInstance();
        return [$plugin->getWorkflowRuntimeService(), $plugin->getWorkflowService()->resolveForField($project['autofill']), TestProject::reloadEntry($project['entry']), $project];
    }

    /** @return array<string, mixed> The review editor payload of the proposal. */
    private function lifecycle(
        FieldInterface $field,
        mixed $proposal,
        mixed $normalized,
        array $editor,
        mixed $invalid,
        string $error,
        mixed $edit,
        ?array $comparison,
        callable $saved,
        mixed $expected,
        mixed $seed = null,
        array $row = [],
        bool $matchesOnceSaved = true,
    ): array {
        $project = TestProject::create($field);
        $handle = $project['target']->handle;
        if ($seed !== null) {
            $project['entry']->setFieldValue($handle, $seed);
            $this->save($project['entry']);
        }
        $plugin = AutofillPlugin::getInstance();
        $workflow = clone $plugin->getWorkflowService()->resolveForField($project['autofill']);
        $workflow->rows = [$row + $workflow->rows[0]];
        $runtime = $plugin->getWorkflowRuntimeService();
        $entry = TestProject::reloadEntry($project['entry']);
        $elements = $this->elementCount();

        // Proposal
        $suggestion = $runtime->normalize(json_encode([['fieldName' => $project['targetUid'], 'value' => $proposal]], JSON_THROW_ON_ERROR), $workflow, $entry)[0];
        self::assertSame([], $suggestion['validationErrors']);
        self::assertSame($normalized, $suggestion['value']);
        self::assertSame($editor, array_intersect_key($suggestion['reviewEditor'], $editor));
        self::assertFalse($runtime->matchesSavedValue($entry, $suggestion));

        // An invalid edit is rejected and changes nothing.
        try {
            $runtime->apply($workflow, TestProject::reloadEntry($entry), ['value' => $invalid] + $suggestion);
            self::fail('An invalid edit was saved.');
        } catch (RuntimeException $exception) {
            self::assertSame($error, $exception->getMessage());
        }

        // A valid edit can be compared without saving anything.
        $edited = ['value' => $edit] + $suggestion;
        $shown = $runtime->comparison($entry, $edited);
        self::assertArrayNotHasKey('currentUnavailable', $shown);
        if ($comparison !== null) self::assertSame($comparison, $shown);
        self::assertFalse($runtime->matchesSavedValue($entry, $edited));
        self::assertSame($elements, $this->elementCount());

        // Assignment, then the saved value matches what was applied.
        $runtime->apply($workflow, TestProject::reloadEntry($entry), $edited);
        $stored = TestProject::reloadEntry($entry);
        self::assertSame($expected, $saved($stored->getFieldValue($handle)));
        self::assertSame($matchesOnceSaved, $runtime->matchesSavedValue($stored, $edited));

        return $suggestion['reviewEditor'];
    }

    private function elementCount(): int
    {
        return (int)(new Query())->from('{{%elements}}')->count();
    }

    private function save(ElementInterface $element): void
    {
        self::assertTrue(Craft::$app->getElements()->saveElement($element), implode(' ', $element->getErrorSummary(true)));
    }
}
