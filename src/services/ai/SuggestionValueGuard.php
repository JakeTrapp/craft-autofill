<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\ai;

use Craft;
use craft\base\ElementInterface;
use jtdev\craftautofill\AutofillPlugin;
use jtdev\craftautofill\models\Workflow;
use jtdev\craftautofill\services\fields\adapters\AbstractRelatedElementsFieldAdapter;
use RuntimeException;
use Throwable;

/** Revalidates the submitted value rather than trusting client validation flags. */
final class SuggestionValueGuard
{
    public static function checked(Workflow $definition, ElementInterface $element, string $uid, array $suggestion): mixed
    {
        if (!array_key_exists('value', $suggestion)) {
            throw new RuntimeException('Suggestion is missing a value.');
        }
        $value = $suggestion['value'];
        // Broken text encoding can't be stored or shown again.
        json_encode($value, JSON_THROW_ON_ERROR);

        // Relation suggestions are matched against the field's selection condition for this element.
        return AbstractRelatedElementsFieldAdapter::withReferenceElement($element, static function() use ($definition, $element, $uid, $value): mixed {
            $normalizer = AutofillPlugin::getInstance()->getAiService()->responseNormalizer;
            try {
                $output = $normalizer->fieldConfigBuilder->outputForSave($definition, $element, $uid);
            } catch (Throwable $exception) {
                Craft::error($exception->getMessage(), __METHOD__);
                $output = null;
            }
            if ($output === null) {
                throw new RuntimeException('The suggestion does not target an enabled output field.');
            }

            [$checked, $errors] = $normalizer->checkValue($output['field'], $value ?? '', $output['row'], $output['contract'], $output['currentValue'], $output['hasCurrentValue']);
            if ($value === null) {
                array_unshift($errors, 'Suggestion value cannot be null.');
            }
            if ($errors !== []) {
                throw new RuntimeException(implode(' ', array_unique($errors)));
            }
            return $checked;
        });
    }
}
