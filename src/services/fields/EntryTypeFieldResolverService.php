<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\fields;

use Craft;
use craft\base\Component;
use craft\base\ElementInterface;
use craft\base\FieldInterface;
use craft\elements\Asset;
use craft\models\FieldLayout;
use jtdev\craftautofill\models\Workflow;

/**
 * The only place that decides which field a stored UID means.
 *
 * A reference is `__native__:<attribute>`, `__asset__:file`, or a field's UID in the layout (its placement).
 * Older definitions may hold the field's own ("base") UID instead. That still works while the layout has exactly
 * one placement of the field. With two or more it could mean any of them, so it resolves to nothing.
 */
class EntryTypeFieldResolverService extends Component
{
    private const NATIVE_PREFIX = '__native__:';
    private const ASSET_FILE = '__asset__:file';
    private const ENTRY_ATTRIBUTES = ['title', 'slug', 'enabled', 'postDate', 'expiryDate'];
    private const ASSET_ATTRIBUTES = ['title', 'alt'];

    /**
     * Resolves a reference within the workflow's own layout. With an element, the same placement must also be in
     * that element's layout, and the returned field belongs to it.
     *
     * A definition with no entry type or volume has no layout of its own, so it reads the element's.
     */
    public function resolve(Workflow $workflow, string $uid, ?ElementInterface $element = null): ?FieldTarget
    {
        $isAsset = $workflow->scope === 'asset';
        if ($element !== null && ($isAsset ? $workflow->volumeUid : $workflow->entryTypeUid) === '') {
            return $this->resolveForElement($element, $uid);
        }
        if ($element !== null && $element instanceof Asset !== $isAsset) {
            return null;
        }
        $target = $this->resolveInLayout(fn(): ?FieldLayout => $isAsset
            ? Craft::$app->getVolumes()->getVolumeByUid($workflow->volumeUid)?->getFieldLayout()
            : $this->entryTypeLayout($workflow->entryTypeUid), $isAsset, $uid);
        if ($element === null || $target?->field === null) {
            return $target;
        }
        $placement = self::placementUid($target->field);
        foreach ($element->getFieldLayout()?->getCustomFields() ?? [] as $field) {
            if (self::placementUid($field) === $placement) {
                return FieldTarget::field($field);
            }
        }
        return null;
    }

    /** Resolves a reference in the element's own layout, for reads that have no workflow. */
    public function resolveForElement(ElementInterface $element, string $uid): ?FieldTarget
    {
        return $this->resolveInLayout(static fn(): ?FieldLayout => $element->getFieldLayout(), $element instanceof Asset, $uid);
    }

    /** The custom field a workflow row means. Null for native properties and the asset's file. */
    public function resolveForWorkflow(Workflow $workflow, string $fieldUid): ?FieldInterface
    {
        return $this->resolve($workflow, $fieldUid)?->field;
    }

    /**
     * For the field settings screen only: falls back to a field outside the layout, so a stored selection can still
     * be described and repaired. Never use this to read or save content.
     */
    public function resolveByEntryTypeUid(string $entryTypeUid, string $fieldUid): ?FieldInterface
    {
        $uid = trim($fieldUid);
        if ($uid === '' || str_starts_with($uid, self::NATIVE_PREFIX)) {
            return null;
        }
        return $this->resolveInLayout(fn(): ?FieldLayout => $this->entryTypeLayout(trim($entryTypeUid)), false, $uid)?->field
            ?? Craft::$app->getFields()->getFieldByUid($uid);
    }

    /** The UID to store for a selection. A reference that doesn't resolve to one field is kept as it is. */
    public function canonicalizeByEntryTypeUid(string $entryTypeUid, string $fieldUid): string
    {
        $field = $this->resolveByEntryTypeUid($entryTypeUid, $fieldUid);
        return ($field === null ? '' : self::placementUid($field)) ?: trim($fieldUid);
    }

    /** The UID that identifies this field in its layout. */
    public static function placementUid(FieldInterface $field): string
    {
        return trim((string)($field->layoutElement->uid ?? '')) ?: trim((string)($field->uid ?? ''));
    }

    /** @param callable(): ?FieldLayout $layout Only called when the reference is a custom field. */
    private function resolveInLayout(callable $layout, bool $isAsset, string $uid): ?FieldTarget
    {
        $uid = trim($uid);
        if ($uid === '') {
            return null;
        }
        if ($uid === self::ASSET_FILE) {
            return $isAsset ? FieldTarget::assetFile() : null;
        }
        if (str_starts_with($uid, self::NATIVE_PREFIX)) {
            $attribute = substr($uid, strlen(self::NATIVE_PREFIX));
            return in_array($attribute, $isAsset ? self::ASSET_ATTRIBUTES : self::ENTRY_ATTRIBUTES, true) ? FieldTarget::native($attribute) : null;
        }

        $legacyMatches = [];
        foreach ($layout()?->getCustomFields() ?? [] as $field) {
            if (trim((string)($field->layoutElement->uid ?? '')) === $uid) {
                return FieldTarget::field($field);
            }
            if ((string)$field->uid === $uid) {
                $legacyMatches[] = $field;
            }
        }
        return count($legacyMatches) === 1 ? FieldTarget::field($legacyMatches[0]) : null;
    }

    private function entryTypeLayout(string $entryTypeUid): ?FieldLayout
    {
        return $entryTypeUid === '' ? null : Craft::$app->getEntries()->getEntryTypeByUid($entryTypeUid)?->getFieldLayout();
    }
}
