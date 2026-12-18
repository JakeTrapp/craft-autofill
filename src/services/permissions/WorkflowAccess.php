<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\permissions;

use Craft;
use craft\base\Component;
use craft\base\ElementInterface;
use craft\elements\Asset;
use craft\elements\Entry;
use craft\elements\User;
use craft\models\FieldLayout;
use jtdev\craftautofill\models\Workflow;
use RuntimeException;

/** Workflow sharing never replaces Craft's content and field authorization. */
class WorkflowAccess extends Component
{
    /** Capabilities used on entries and assets. They work without access to the Autofill section. */
    public const ENTRY_CAPABILITIES = ['run', 'review', 'reviewOthers'];

    /**
     * Permission groups for Craft's permission screen. Handles are unchanged from earlier releases,
     * so saved user and group permissions keep working.
     * @return array<int, array{heading: string, permissions: array<string, array>}>
     */
    public static function permissionGroups(): array
    {
        $group = static function(array $labels): array {
            $permissions = [];
            foreach ($labels as $key => $definition) {
                $permissions['autofill-' . $key] = is_array($definition) ? $definition : ['label' => $definition];
            }
            return $permissions;
        };
        return [
            [
                'heading' => 'Autofill: on entries and assets',
                'permissions' => $group([
                    'run' => [
                        'label' => 'Run workflows on entries and assets',
                        'info' => 'Shows the Autofill workflows that apply to an entry or asset, lets the user run them and review and apply their own results. Craft’s permissions to view and save that content still apply. Doesn’t need “Access Autofill”.',
                    ],
                    'review' => [
                        'label' => 'Review and apply results',
                        'info' => 'Accept or reject suggestions from the user’s own runs (even without “Run workflows”) and apply suggestions directly from an Autofill field. Needed to review other users’ results.',
                    ],
                    'reviewOthers' => [
                        'label' => 'Review other users’ results from shared workflows',
                        'info' => 'Also needs “Review and apply results”.',
                    ],
                ]),
            ],
            [
                'heading' => 'Autofill: section',
                'permissions' => $group([
                    'view' => [
                        'label' => 'View own workflows',
                        'info' => 'The permissions in this group only work with “Access Autofill”, under General → Access the control panel.',
                    ],
                    'viewOthers' => 'View other users’ shared workflows',
                    'create' => 'Create workflows',
                    'edit' => 'Edit own workflows',
                    'editOthers' => 'Edit other users’ shared workflows',
                    'delete' => 'Archive own workflows',
                    'deleteOthers' => 'Archive other users’ shared workflows',
                    'bulk' => 'Run bulk Autofill',
                    'automatic' => 'Configure automatic application',
                    'automations' => 'Manage own automations',
                    'automationsOthers' => 'Manage other users’ automations',
                ]),
            ],
        ];
    }

    /** Every Autofill permission, keyed by handle. */
    public static function permissionDefinitions(): array
    {
        return array_merge(...array_column(self::permissionGroups(), 'permissions'));
    }

    /**
     * Entry capabilities (run, review, reviewOthers) need only their own permission.
     * Everything else also needs access to the Autofill section.
     */
    public function can(User $user, string $capability): bool
    {
        if ($user->admin) return true;
        if (!$user->can('autofill-' . $capability)) return false;
        return in_array($capability, self::ENTRY_CAPABILITIES, true) || $this->canAccessSection($user);
    }

    public function canAccessSection(User $user): bool
    {
        return (bool)$user->admin || $user->can('accessPlugin-autofill');
    }

    /** Whether the user can use Autofill on entries and assets at all (launchers, runs, reviews, notices). */
    public function canUseOnContent(User $user): bool
    {
        if ($this->canAccessSection($user)) return true;
        foreach (self::ENTRY_CAPABILITIES as $capability) {
            if ($this->can($user, $capability)) return true;
        }
        return false;
    }

    /** Sharing only: the owner and administrators see private workflows; everyone may see shared (public) ones. */
    public function isSharedWith(Workflow $workflow, User $user): bool
    {
        return (bool)$user->admin || $this->owns($workflow, $user) || $workflow->visibility === 'public';
    }

    /**
     * Whether an editor sees this workflow's launcher on content. "View workflows" permissions only
     * govern the section's workflow pages, so run/review permissions are enough here.
     */
    public function canSeeLauncher(Workflow $workflow, User $user): bool
    {
        return $this->canView($workflow, $user)
            || ($this->isSharedWith($workflow, $user) && ($this->can($user, 'run') || $this->can($user, 'review')));
    }

    public function owns(Workflow $workflow, User $user): bool
    {
        return $workflow->ownerId !== null && $workflow->ownerId === (int)$user->id;
    }

    public function canView(Workflow $workflow, User $user): bool
    {
        if ($user->admin) return true;
        return $this->owns($workflow, $user)
            ? $this->can($user, 'view')
            : $workflow->visibility === 'public' && $this->can($user, 'viewOthers');
    }

    public function canEdit(Workflow $workflow, User $user): bool
    {
        if ($workflow->configManaged) return false;
        if ($user->admin) return true;
        if ($workflow->adminManaged || $workflow->archived || !$this->canView($workflow, $user)) return false;
        return $this->can($user, $this->owns($workflow, $user) ? 'edit' : 'editOthers');
    }

    public function assertCanRun(Workflow $workflow, ElementInterface $element, User $user): void
    {
        if ($workflow->archived || !$this->can($user, 'run') || !$this->isSharedWith($workflow, $user)) {
            throw new RuntimeException('You do not have permission to run this workflow.');
        }
        if (!Craft::$app->getElements()->canView($element, $user) || !Craft::$app->getElements()->canSave($element, $user)) {
            throw new RuntimeException('You do not have permission to change this content.');
        }
    }

    public function canConfigureScope(Workflow $workflow, User $user): bool
    {
        if ($user->admin) return true;
        if ($workflow->scope === 'asset') {
            $volume = Craft::$app->getVolumes()->getVolumeByUid($workflow->volumeUid);
            return $volume !== null && $user->can("viewAssets:$volume->uid") && ($user->can("saveAssets:$volume->uid") || $user->can("savePeerAssets:$volume->uid"));
        }
        foreach (Craft::$app->getEntries()->getAllSections() as $section) {
            foreach ($section->getEntryTypes() as $type) {
                if ((string)$type->uid === $workflow->entryTypeUid && $user->can("viewEntries:$section->uid") && $user->can("saveEntries:$section->uid")) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Field conditions may depend on the actual content, so check again when a run executes.
     *
     * With an element, Craft's visibility applies: the field's and its tab's user conditions (who is looking)
     * and their element conditions (what the content holds, e.g. "show when Sidebar 2 has content").
     * Pass `context: true` to read a workflow context field: element conditions are ignored, so a field that
     * only hides because of the content stays readable, while user and tab user conditions still decide access.
     */
    public function canUseField(Workflow $workflow, string $uid, User $user, ?ElementInterface $element = null, bool $write = false, bool $context = false): bool
    {
        if ($context && $write) throw new \InvalidArgumentException('Context reads cannot also be writes.');
        if (str_starts_with($uid, '__native__:')) {
            $native = substr($uid, 11);
            // Craft 5 authorizes canonical and draft saves through the target element.
            // Do not invent a separate publishing permission that Craft does not expose.
            if ($write && $element !== null && !Craft::$app->getElements()->canSave($element, $user)) return false;
            return in_array($native, $workflow->scope === 'asset' ? ['title', 'alt'] : ['title', 'slug', 'enabled', 'postDate', 'expiryDate'], true);
        }
        if ($uid === '__asset__:file') return !$write && $workflow->scope === 'asset';
        $layout = $element?->getFieldLayout() ?? ($workflow->scope === 'asset'
            ? Craft::$app->getVolumes()->getVolumeByUid($workflow->volumeUid)?->getFieldLayout()
            : Craft::$app->getEntries()->getEntryTypeByUid($workflow->entryTypeUid)?->getFieldLayout());
        if ($layout === null) return false;
        $fields = $element === null || $context ? $layout->getCustomFields() : $this->visibleCustomFields($layout, $element, $user);
        foreach ($fields as $field) {
            if ((string)($field->layoutElement->uid ?? $field->uid) !== $uid) continue;
            $layoutElement = $field->layoutElement;
            if ($layoutElement === null) return true;
            // Without an element (settings screens), administrators see every field. A context read on real
            // content checks user conditions for everyone, the same way Craft's own form does for that user.
            if ($element === null || $context) {
                if ($element === null && $user->admin) return true;
                $condition = $layoutElement->getUserCondition();
                if ($condition !== null && !$condition->matchElement($user)) return false;
                foreach ($layout->getTabs() as $tab) {
                    if (!in_array($layoutElement, $tab->getElements(), true)) continue;
                    $condition = $tab->getUserCondition();
                    if ($condition !== null && !$condition->matchElement($user)) return false;
                    break;
                }
            }
            if ($write && method_exists($layoutElement, 'getEditCondition')) {
                $condition = $layoutElement->getEditCondition();
                if ($condition !== null && !$condition->matchElement($user)) return false;
            }
            if ($write && $element !== null && method_exists($layoutElement, 'getElementEditCondition')) {
                $condition = $layoutElement->getElementEditCondition();
                if ($condition !== null && !$condition->matchElement($element)) return false;
            }
            return true;
        }
        return false;
    }

    private function visibleCustomFields(FieldLayout $layout, ElementInterface $element, User $user): array
    {
        $session = Craft::$app->getUser();
        $previous = $session->getIdentity();
        if ($previous === $user) return $layout->getVisibleCustomFields($element);

        $session->setIdentity($user);
        try {
            return $layout->getVisibleCustomFields($element);
        } finally {
            $session->setIdentity($previous);
        }
    }

    public function assertCanSave(Workflow $workflow, ?Workflow $previous, User $user): void
    {
        if ($previous === null ? !$this->can($user, 'create') : !$this->canEdit($previous, $user)) {
            throw new RuntimeException('You do not have permission to change this workflow.');
        }
        if (!$user->admin && ($workflow->ownerId !== ($previous?->ownerId ?? (int)$user->id)
            || $workflow->adminManaged !== ($previous?->adminManaged ?? false))) {
            throw new RuntimeException('Only administrators may transfer ownership or administrator protection.');
        }
        if (!$this->canConfigureScope($workflow, $user)) {
            throw new RuntimeException('You do not have permission to configure this content scope.');
        }
        foreach ($workflow->rows as $row) {
            if (!$this->canUseField($workflow, (string)($row['targetFieldUid'] ?? ''), $user, write: true)) {
                throw new RuntimeException('An output field is unavailable to you.');
            }
        }
        foreach ($workflow->contextRows as $row) {
            if (!$this->canUseField($workflow, (string)($row['fieldUid'] ?? ''), $user)) {
                throw new RuntimeException('A context field is unavailable to you.');
            }
        }
        if (!$this->can($user, 'automatic')) {
            $oldAutomatic = $this->automaticRows($previous?->rows ?? []);
            $newAutomatic = $this->automaticRows($workflow->rows);
            if ($oldAutomatic !== $newAutomatic) {
                throw new RuntimeException('Automatic output fields are read-only without permission to configure automatic application.');
            }
            // Protected rows must not be removed, converted to review-only, or reordered through another form.
            foreach ($oldAutomatic as $uid => $row) {
                $current = array_values(array_filter($workflow->rows, static fn(array $item): bool => ($item['targetFieldUid'] ?? '') === $uid));
                if (count($current) !== 1 || $current[0] != $row) {
                    throw new RuntimeException('Automatic output fields are read-only.');
                }
            }
            if ($oldAutomatic !== [] && [$workflow->scope, $workflow->entryTypeUid, $workflow->volumeUid] !== [$previous->scope, $previous->entryTypeUid, $previous->volumeUid]) {
                throw new RuntimeException('The scope of automatic output fields cannot be changed.');
            }
        }
    }

    private function automaticRows(array $rows): array
    {
        $result = [];
        foreach ($rows as $row) {
            if (array_key_exists('requiresApproval', $row) && !is_bool($row['requiresApproval'])) throw new RuntimeException('Review requirements must be booleans.');
            if (($row['requiresApproval'] ?? true) === false) $result[(string)($row['targetFieldUid'] ?? '')] = $row;
        }
        ksort($result);
        return $result;
    }
}
