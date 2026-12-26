<?php

declare(strict_types=1);

namespace Tests\integration;

use Codeception\Test\Unit;
use Craft;
use craft\base\ElementInterface;
use craft\elements\Asset;
use craft\elements\User;
use craft\fieldlayoutelements\CustomField;
use craft\fields\Assets;
use craft\fields\PlainText;
use craft\helpers\Json;
use craft\helpers\StringHelper;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\services\assets\AssetInputService;
use RuntimeException;
use Tests\Support\AssetTestProject;
use Tests\Support\TestProject;

/** Access, file collection, fingerprints and saving must agree on which field a stored UID means. */
final class TargetIdentityTest extends Unit
{
    public function testEveryPlacementOfARepeatedFieldKeepsItsOwnIdentityWhenRenamed(): void
    {
        $actor = $this->admin();
        $fixture = TestProject::create(new PlainText());
        $entry = $this->place($fixture, $fixture['target'], 'secondPlacement');
        [$first, $second] = $this->placements($entry, (string)$fixture['target']->uid);
        $handle = (string)$first->handle;
        self::assertSame('secondPlacement', $second->handle);

        $this->assertTargets($entry, (string)$first->layoutElement->uid, $handle, 'secondPlacement', $actor);
        $this->assertTargets($entry, (string)$second->layoutElement->uid, 'secondPlacement', $handle, $actor);

        $type = $entry->getType();
        $layout = $type->getFieldLayout();
        $tab = $layout->getTabs()[0];
        $base = Craft::$app->getFields()->getFieldByUid((string)$fixture['target']->uid);
        $tab->setElements(array_map(static fn($element) => $element->uid === $second->layoutElement->uid
            ? new CustomField($base, ['uid' => $element->uid, 'handle' => 'renamedPlacement']) : $element, $tab->getElements()));
        $type->setFieldLayout($layout);
        self::assertTrue(Craft::$app->getEntries()->saveEntryType($type), implode(' ', $type->getFirstErrors()));
        Craft::$app->getEntries()->refreshEntryTypes();
        $this->assertTargets(TestProject::reloadEntry($entry), (string)$second->layoutElement->uid, 'renamedPlacement', $handle, $actor);
    }

    public function testALegacyBaseUidMeansTheFieldsOnlyPlacement(): void
    {
        $actor = $this->admin();
        $fixture = TestProject::create(new PlainText());
        $entry = $this->place($fixture, new PlainText(['name' => 'Other', 'handle' => 'otherField']));
        $this->assertTargets($entry, (string)$fixture['target']->uid, (string)$fixture['target']->handle, 'otherField', $actor);
    }

    public function testALegacyBaseUidIsRefusedOnceTheFieldIsPlacedTwice(): void
    {
        $actor = $this->admin();
        $fixture = TestProject::create(new PlainText());
        $entry = $this->place($fixture, $fixture['target'], 'secondPlacement');
        $uid = (string)$fixture['target']->uid;
        $this->assertRefused($entry, $uid, $actor);
        self::assertSame($uid, AutofillPlugin::getInstance()->getEntryTypeFieldResolverService()
            ->canonicalizeByEntryTypeUid((string)$entry->getType()->uid, $uid), 'Settings keep the reference instead of guessing a placement.');
    }

    public function testFieldsOutsideTheWorkflowsLayoutAreRefused(): void
    {
        $actor = $this->admin();
        $fixture = TestProject::create(new PlainText());
        $other = TestProject::create(new PlainText());
        // In the field registry, but never in this layout.
        $this->assertRefused($fixture['entry'], (string)$other['target']->uid, $actor);
        // Another layout's placement, as when a field was moved.
        $this->assertRefused($fixture['entry'], $other['targetUid'], $actor);

        // A workflow for one entry type can't reach a shared field through content of another type.
        $shared = $this->place($other, $fixture['target']);
        $workflow = $this->workflow($fixture['entry'], (string)$fixture['target']->uid);
        self::assertFalse(AutofillPlugin::getInstance()->getWorkflowAccess()->canUseField($workflow, (string)$fixture['target']->uid, $actor, $shared, true));
        $this->assertSaveFails($workflow, $shared, (string)$fixture['target']->uid, $actor);
    }

    public function testNativePropertiesAndTheAssetFileFollowTheWorkflowsScope(): void
    {
        $actor = $this->admin();
        $plugin = AutofillPlugin::getInstance();
        $entry = TestProject::create(new PlainText())['entry'];
        $this->assertTargets($entry, '__native__:title', 'title', 'slug', $actor);
        $entryWorkflow = $this->workflow($entry, '__native__:title');
        self::assertFalse($plugin->getWorkflowAccess()->canUseField($entryWorkflow, '__native__:alt', $actor, $entry));
        self::assertFalse($plugin->getWorkflowAccess()->canUseField($entryWorkflow, '__asset__:file', $actor, $entry));

        $fixture = AssetTestProject::createVolumeWithAssets(['one.txt' => 'first content']);
        try {
            $asset = $fixture['assets'][0];
            $this->assertTargets($asset, '__native__:alt', 'alt', 'title', $actor);
            $asset = Asset::find()->id($asset->id)->one();
            // The volume layout follows the same rule as an entry type's.
            $this->assertTargets($asset, (string)$fixture['caption']->uid, (string)$fixture['caption']->handle, 'title', $actor);

            $workflow = $this->workflow($asset, '__asset__:file');
            self::assertTrue($plugin->getWorkflowAccess()->canUseField($workflow, '__asset__:file', $actor, $asset, context: true));
            self::assertFalse($plugin->getWorkflowAccess()->canUseField($workflow, '__asset__:file', $actor, $asset, true));
            self::assertFalse($plugin->getWorkflowAccess()->canUseField($workflow, '__native__:slug', $actor, $asset));
            $this->assertSaveFails($entryWorkflow, $asset, '__native__:title', $actor);
            $this->assertSaveFails($workflow, $asset, '__asset__:file', $actor);
        } finally {
            AssetTestProject::cleanup($fixture);
        }
    }

    public function testFilesAreReadFromTheSamePlacement(): void
    {
        $actor = $this->admin();
        $volume = AssetTestProject::createVolumeWithAssets(['first.txt' => 'first', 'second.txt' => 'second']);
        try {
            $field = new Assets(['sources' => ['volume:' . $volume['volume']->uid]]);
            $fixture = TestProject::create($field);
            $entry = $fixture['entry'];
            $entry->setFieldValue($field->handle, [(int)$volume['assets'][0]->id]);
            self::assertSame(['first.txt'], $this->filesFor($entry, (string)$field->uid, $actor), 'One placement: the legacy UID reads it.');

            $entry = $this->place($fixture, $field, 'secondFiles');
            $entry->setFieldValue($field->handle, [(int)$volume['assets'][0]->id]);
            $entry->setFieldValue('secondFiles', [(int)$volume['assets'][1]->id]);
            [$first, $second] = $this->placements($entry, (string)$field->uid);
            self::assertSame(['first.txt'], $this->filesFor($entry, (string)$first->layoutElement->uid, $actor));
            self::assertSame(['second.txt'], $this->filesFor($entry, (string)$second->layoutElement->uid, $actor));
            self::assertSame([], $this->filesFor($entry, (string)$field->uid, $actor), 'Two placements: nothing is read.');
        } finally {
            AssetTestProject::cleanup($volume);
        }
    }

    private function admin(): User
    {
        AssetTestProject::loginAsAdmin();
        return Craft::$app->getUser()->getIdentity();
    }

    /** The reference is authorized, fingerprinted and saved as `$handle`, and never as `$other`. */
    private function assertTargets(ElementInterface $element, string $uid, string $handle, string $other, User $actor): void
    {
        $plugin = AutofillPlugin::getInstance();
        $workflow = $this->workflow($element, $uid);
        self::assertTrue($plugin->getWorkflowAccess()->canUseField($workflow, $uid, $actor, $element, true), 'Authorized');
        self::assertSame([$uid], array_column($plugin->getWorkflowRuntimeService()->definitionForActor($workflow, $element, $actor)->rows, 'targetFieldUid'));

        $fingerprint = fn(): string => $plugin->getWorkflowRunService()->contextFingerprint($workflow, $element);
        $before = $fingerprint();
        // Stored run baselines and automation state hold these hashes, so the format must not change.
        $hash = static fn(mixed $value): string => hash('sha256', Json::encode($value));
        self::assertSame($hash([$uid => $hash($this->read($element, $handle))]), $before);
        $previous = $this->read($element, $other);
        $this->write($element, $other, 'changed-elsewhere');
        self::assertSame($before, $fingerprint(), 'Another target does not affect the fingerprint.');
        $this->write($element, $other, $previous);
        $this->write($element, $handle, 'changed-here');
        self::assertNotSame($before, $fingerprint(), 'The target is what is fingerprinted.');

        $value = 'Saved ' . StringHelper::randomString(6);
        $plugin->getWorkflowRuntimeService()->apply($workflow, $element, ['targetFieldUid' => $uid, 'value' => $value], $actor);
        $saved = Craft::$app->getElements()->getElementById((int)$element->id, $element::class, $element->siteId);
        self::assertSame($value, $this->read($saved, $handle));
        self::assertSame($previous, $this->read($saved, $other));
        self::assertTrue($plugin->getWorkflowRuntimeService()->matchesSavedValue($saved, ['targetFieldUid' => $uid, 'value' => $value], $actor));
    }

    private function assertRefused(ElementInterface $element, string $uid, User $actor): void
    {
        $plugin = AutofillPlugin::getInstance();
        $workflow = $this->workflow($element, $uid);
        self::assertNull($plugin->getEntryTypeFieldResolverService()->resolveForWorkflow($workflow, $uid));
        self::assertFalse($plugin->getWorkflowAccess()->canUseField($workflow, $uid, $actor));
        self::assertFalse($plugin->getWorkflowAccess()->canUseField($workflow, $uid, $actor, $element, true));
        self::assertFalse($plugin->getWorkflowAccess()->canUseField($workflow, $uid, $actor, $element, context: true));
        $this->assertSaveFails($workflow, $element, $uid, $actor);
    }

    /** With and without an actor: a console run has no permission check to stop it first. */
    private function assertSaveFails(Workflow $workflow, ElementInterface $element, string $uid, User $actor): void
    {
        foreach ([$actor, null] as $user) {
            Craft::$app->getUser()->setIdentity($user);
            try {
                AutofillPlugin::getInstance()->getWorkflowRuntimeService()->apply($workflow, $element, ['targetFieldUid' => $uid, 'value' => 'Wrong field'], $user);
            } catch (RuntimeException) {
                continue;
            } finally {
                Craft::$app->getUser()->setIdentity($actor);
            }
            self::fail('The save was not refused.');
        }
    }

    private function workflow(ElementInterface $element, string $uid): Workflow
    {
        return new Workflow([
            'handle' => 'target-identity', 'name' => 'Target identity',
            ...($element instanceof Asset
                ? ['scope' => 'asset', 'volumeUid' => (string)$element->getVolume()->uid]
                : ['entryTypeUid' => (string)$element->getType()->uid]),
            'rows' => [['targetFieldUid' => $uid, 'prompt' => 'Write a value.']],
            'contextRows' => [['fieldUid' => $uid]],
        ]);
    }

    /** @return string[] */
    private function filesFor(ElementInterface $element, string $uid, User $actor): array
    {
        $workflow = $this->workflow($element, $uid);
        $workflow->rows = [];
        $workflow->contextRows[0]['assets'] = ['includeFile' => true];
        return array_column((new AssetInputService())->collect($workflow, $element, true, $actor)['files'], 'filename');
    }

    /** Adds a field to the fixture's layout, optionally under its own handle. */
    private function place(array $fixture, \craft\base\FieldInterface $field, ?string $handle = null): ElementInterface
    {
        if (!$field->id) self::assertTrue(Craft::$app->getFields()->saveField($field));
        $type = $fixture['entry']->getType();
        $layout = $type->getFieldLayout();
        $tab = $layout->getTabs()[0];
        $base = Craft::$app->getFields()->getFieldByUid((string)$field->uid);
        $tab->setElements([...$tab->getElements(), new CustomField($base, ['uid' => StringHelper::UUID(), 'handle' => $handle])]);
        $type->setFieldLayout($layout);
        self::assertTrue(Craft::$app->getEntries()->saveEntryType($type), implode(' ', $type->getFirstErrors()));
        return TestProject::reloadEntry($fixture['entry']);
    }

    /** @return \craft\base\FieldInterface[] */
    private function placements(ElementInterface $element, string $baseUid): array
    {
        $fields = array_values(array_filter($element->getFieldLayout()->getCustomFields(), static fn($field): bool => $field->uid === $baseUid));
        self::assertCount(2, $fields);
        return $fields;
    }

    private function read(ElementInterface $element, string $handle): mixed
    {
        return in_array($handle, ['title', 'slug', 'alt'], true) ? $element->$handle : $element->getFieldValue($handle);
    }

    private function write(ElementInterface $element, string $handle, mixed $value): void
    {
        in_array($handle, ['title', 'slug', 'alt'], true) ? $element->$handle = $value : $element->setFieldValue($handle, $value);
    }
}
