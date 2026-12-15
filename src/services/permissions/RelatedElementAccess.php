<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\permissions;

use Craft;
use craft\base\ElementInterface;

/**
 * Per-element view check for Link field candidates, using the same actor in
 * HTTP and queue execution.
 *
 * Relation fields (Entries, Categories, Tags) don't use this: their candidates
 * come from the field's own input sources and selection criteria, which already
 * follow Craft's "Show unpermitted sections/entries" settings, so an editor gets
 * what they could pick by hand. Link fields keep this check because Autofill's
 * Link queries read the link type's raw sources (by default every section,
 * category group or volume with URLs) and don't yet apply Craft's
 * showUnpermittedSections/showUnpermittedVolumes/showUnpermittedFiles rules.
 */
final class RelatedElementAccess
{
    public static function canRead(ElementInterface $element): bool
    {
        if (Craft::$app === null || !Craft::$app->has('user')) return true;
        $actor = Craft::$app->getUser()->getIdentity();
        return $actor === null || Craft::$app->getElements()->canView($element, $actor);
    }
}
