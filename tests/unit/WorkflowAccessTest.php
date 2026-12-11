<?php

declare(strict_types=1);

namespace jtdev\craftautofill\tests\unit;

use craft\elements\User;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\services\permissions\WorkflowAccess;
use PHPUnit\Framework\TestCase;
use RuntimeException;

final class WorkflowAccessTest extends TestCase
{
    private function user(int $id, array $permissions = [], bool $admin = false, bool $section = true): User
    {
        $user = $this->getMockBuilder(User::class)->disableOriginalConstructor()->onlyMethods(['can'])->getMock();
        $user->id = $id;
        $user->admin = $admin;
        $granted = $section ? ['accessPlugin-autofill', ...$permissions] : $permissions;
        $user->method('can')->willReturnCallback(static fn(string $key): bool => in_array($key, $granted, true));
        return $user;
    }

    /** @return iterable<string, array{bool, list<string>}> */
    public static function permissionMatrix(): iterable
    {
        foreach ([true, false] as $section) {
            foreach ([[], ['run'], ['review'], ['review', 'reviewOthers'], ['run', 'review', 'reviewOthers']] as $caps) {
                yield ($section ? 'section' : 'no section') . ' + ' . ($caps === [] ? 'nothing' : implode('/', $caps)) => [$section, $caps];
            }
        }
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('permissionMatrix')]
    public function testEntryCapabilitiesWorkWithoutSectionAccessButSectionCapabilitiesDoNot(bool $section, array $caps): void
    {
        $access = new WorkflowAccess();
        $sectionCaps = ['view', 'viewOthers', 'create', 'edit', 'editOthers', 'delete', 'deleteOthers', 'bulk', 'automatic', 'automations', 'automationsOthers'];
        $user = $this->user(20, array_map(static fn(string $cap): string => 'autofill-' . $cap, [...$caps, ...$sectionCaps]), section: $section);
        foreach (WorkflowAccess::ENTRY_CAPABILITIES as $cap) {
            self::assertSame(in_array($cap, $caps, true), $access->can($user, $cap), $cap);
        }
        foreach ($sectionCaps as $cap) {
            self::assertSame($section, $access->can($user, $cap), $cap);
        }
        self::assertSame($section, $access->canAccessSection($user));
        self::assertSame($section || $caps !== [], $access->canUseOnContent($user));

        $shared = new Workflow(['ownerId' => 10, 'visibility' => 'public']);
        $own = new Workflow(['ownerId' => 20, 'visibility' => 'private']);
        $private = new Workflow(['ownerId' => 10, 'visibility' => 'private']);
        // Workflow pages stay with the section; launchers follow run/review plus sharing.
        self::assertSame($section, $access->canView($shared, $user));
        self::assertSame($section, $access->canView($own, $user));
        $entryUser = in_array('run', $caps, true) || in_array('review', $caps, true);
        self::assertSame($section || $entryUser, $access->canSeeLauncher($shared, $user));
        self::assertSame($section || $entryUser, $access->canSeeLauncher($own, $user));
        self::assertFalse($access->canSeeLauncher($private, $user));
    }

    public function testLauncherVisibilityIgnoresViewPermissionsButKeepsSharing(): void
    {
        $access = new WorkflowAccess();
        $runner = $this->user(20, ['autofill-run'], section: false);
        self::assertTrue($access->isSharedWith(new Workflow(['ownerId' => 10, 'visibility' => 'public']), $runner));
        self::assertTrue($access->isSharedWith(new Workflow(['ownerId' => 20, 'visibility' => 'private']), $runner));
        self::assertFalse($access->isSharedWith(new Workflow(['ownerId' => 10, 'visibility' => 'private']), $runner));
        self::assertFalse($access->isSharedWith(new Workflow(['ownerId' => null, 'visibility' => 'private']), $runner));
        self::assertTrue($access->isSharedWith(new Workflow(['ownerId' => 10, 'visibility' => 'private']), $this->user(30, admin: true, section: false)));
        // Section users with run but no view permission now see shared launchers too.
        self::assertTrue($access->canSeeLauncher(new Workflow(['ownerId' => 10, 'visibility' => 'public']), $this->user(21, ['autofill-run'])));
        self::assertFalse($access->canSeeLauncher(new Workflow(['ownerId' => 10, 'visibility' => 'public']), $this->user(22, section: false)));
    }

    public function testPermissionScreenGroupsKeepEveryExistingHandle(): void
    {
        $groups = WorkflowAccess::permissionGroups();
        self::assertSame(['Autofill: on entries and assets', 'Autofill: section'], array_column($groups, 'heading'));
        self::assertSame(['autofill-run', 'autofill-review', 'autofill-reviewOthers'], array_keys($groups[0]['permissions']));
        $handles = array_keys(WorkflowAccess::permissionDefinitions());
        sort($handles);
        $expected = array_map(static fn(string $key): string => 'autofill-' . $key, ['view', 'viewOthers', 'create', 'edit', 'editOthers', 'run', 'bulk', 'review', 'reviewOthers', 'automatic', 'delete', 'deleteOthers', 'automations', 'automationsOthers']);
        sort($expected);
        self::assertSame($expected, $handles);
        foreach (WorkflowAccess::permissionDefinitions() as $definition) {
            self::assertNotSame('', trim($definition['label']));
        }
    }

    public function testPrivateWorkflowsStayPrivateDespiteEditOthersPermission(): void
    {
        $access = new WorkflowAccess();
        $workflow = new Workflow(['ownerId' => 10, 'visibility' => 'private']);
        $other = $this->user(20, ['autofill-viewOthers', 'autofill-editOthers']);
        self::assertFalse($access->canView($workflow, $other));
        self::assertFalse($access->canEdit($workflow, $other));
        self::assertTrue($access->canView($workflow, $this->user(30, admin: true)));
        self::assertTrue($access->canEdit($workflow, $this->user(30, admin: true)));
    }

    public function testPublicDoesNotGrantEditingAndAdminManagedDefinitionsStayProtected(): void
    {
        $access = new WorkflowAccess();
        $workflow = new Workflow(['ownerId' => 10, 'visibility' => 'public']);
        self::assertTrue($access->canView($workflow, $this->user(20, ['autofill-viewOthers'])));
        self::assertFalse($access->canEdit($workflow, $this->user(20, ['autofill-viewOthers'])));
        $editor = $this->user(20, ['autofill-viewOthers', 'autofill-editOthers']);
        self::assertTrue($access->canEdit($workflow, $editor));
        $workflow->adminManaged = true;
        self::assertFalse($access->canEdit($workflow, $editor));
    }

    public function testAutomationPermissionsAreRegistered(): void
    {
        $definitions = WorkflowAccess::permissionDefinitions();
        self::assertSame('Manage own automations', $definitions['autofill-automations']['label']);
        self::assertSame('Manage other users’ automations', $definitions['autofill-automationsOthers']['label']);
        $access = new WorkflowAccess();
        self::assertTrue($access->can($this->user(10, ['autofill-automations']), 'automations'));
        self::assertFalse($access->can($this->user(10, ['autofill-automations']), 'automationsOthers'));
        self::assertTrue($access->can($this->user(10, admin: true), 'automationsOthers'));
    }

    public function testCreatingAndEditingAreIndependentCapabilities(): void
    {
        $access = new WorkflowAccess();
        $creator = $this->user(10, ['autofill-create', 'autofill-view']);
        self::assertTrue($access->can($creator, 'create'));
        self::assertFalse($access->canEdit(new Workflow(['ownerId' => 10]), $creator));
    }

    public function testSharedPromptCanChangeButAutomaticRowCannot(): void
    {
        $access = $this->getMockBuilder(WorkflowAccess::class)->onlyMethods(['canConfigureScope', 'canUseField'])->getMock();
        $access->method('canConfigureScope')->willReturn(true);
        $access->method('canUseField')->willReturn(true);
        $owner = $this->user(10, ['autofill-view', 'autofill-edit']);
        $previous = new Workflow(['id' => 1, 'ownerId' => 10, 'rows' => [
            ['targetFieldUid' => 'a', 'prompt' => 'Automatic', 'requiresApproval' => false],
            ['targetFieldUid' => 'b', 'prompt' => 'Review', 'requiresApproval' => true],
        ]]);
        $updated = clone $previous;
        $updated->globalPrompt = 'Shared instructions may change.';
        $updated->rows[1]['prompt'] = 'Review-only instructions may change.';
        $access->assertCanSave($updated, $previous, $owner);
        $updated->rows[0]['prompt'] = 'Unauthorized automatic change';
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('Automatic output fields are read-only');
        $access->assertCanSave($updated, $previous, $owner);
    }

    public function testAutomaticPermissionCannotBeBypassedByConvertingOrDeletingRow(): void
    {
        $access = $this->getMockBuilder(WorkflowAccess::class)->onlyMethods(['canConfigureScope', 'canUseField'])->getMock();
        $access->method('canConfigureScope')->willReturn(true);
        $access->method('canUseField')->willReturn(true);
        $owner = $this->user(10, ['autofill-view', 'autofill-edit']);
        $previous = new Workflow(['id' => 1, 'ownerId' => 10, 'rows' => [['targetFieldUid' => 'a', 'requiresApproval' => false]]]);
        $updated = clone $previous;
        $updated->rows = [];
        $this->expectException(RuntimeException::class);
        $access->assertCanSave($updated, $previous, $owner);
    }
    public function testNonBooleanApprovalFlagCannotBypassAutomaticPermission(): void
    {
        $access = $this->getMockBuilder(WorkflowAccess::class)->onlyMethods(['canConfigureScope', 'canUseField'])->getMock();
        $access->method('canConfigureScope')->willReturn(true);
        $access->method('canUseField')->willReturn(true);
        $owner = $this->user(10, ['autofill-view', 'autofill-edit']);
        $previous = new Workflow(['id' => 1, 'ownerId' => 10, 'rows' => [['targetFieldUid' => 'a', 'requiresApproval' => true]]]);
        $updated = clone $previous;
        $updated->rows[0]['requiresApproval'] = 0;
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('Review requirements must be booleans');
        $access->assertCanSave($updated, $previous, $owner);
    }

}
