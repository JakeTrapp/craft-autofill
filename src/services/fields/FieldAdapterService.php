<?php

declare(strict_types=1);

namespace jtdev\craftautofill\services\fields;

use craft\base\Component;
use craft\base\FieldInterface;
use jtdev\craftautofill\services\fields\adapters\AbstractFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\AddressesFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\ButtonGroupFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\CategoriesFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\CheckboxesFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\CkeditorFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\ColorFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\CountryFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\DateFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\DropdownFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\EmailFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\EntriesFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\FieldAdapterInterface;
use jtdev\craftautofill\services\fields\adapters\IconFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\JsonFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\InterfaceOnlyFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\LightswitchFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\LinkFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\MoneyFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\MultiSelectFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\NumberFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\PlainTextFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\RadioButtonsFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\RangeFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\SeomaticFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\TableFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\TagsFieldAdapter;
use jtdev\craftautofill\services\fields\adapters\TimeFieldAdapter;

class FieldAdapterService extends Component
{
    /**
     * @var FieldAdapterInterface[]
     */
    private array $adapters = [];

    /**
     * @var FieldAdapterInterface[]
     */
    private array $builtInAdapters = [];

    public function init(): void
    {
        parent::init();

        if ($this->adapters === []) {
            $this->registerAdapter(new PlainTextFieldAdapter());
            $this->registerAdapter(new \jtdev\craftautofill\services\fields\adapters\AssetsFieldAdapter());
            $this->registerAdapter(new LightswitchFieldAdapter());
            $this->registerAdapter(new NumberFieldAdapter());
            $this->registerAdapter(new DateFieldAdapter());
            $this->registerAdapter(new TimeFieldAdapter());
            $this->registerAdapter(new DropdownFieldAdapter());
            $this->registerAdapter(new CheckboxesFieldAdapter());
            $this->registerAdapter(new MultiSelectFieldAdapter());
            $this->registerAdapter(new RadioButtonsFieldAdapter());
            $this->registerAdapter(new ColorFieldAdapter());
            $this->registerAdapter(new CountryFieldAdapter());
            $this->registerAdapter(new ButtonGroupFieldAdapter());
            $this->registerAdapter(new IconFieldAdapter());
            $this->registerAdapter(new LinkFieldAdapter());
            $this->registerAdapter(new JsonFieldAdapter());
            $this->registerAdapter(new RangeFieldAdapter());
            $this->registerAdapter(new MoneyFieldAdapter());
            $this->registerAdapter(new TableFieldAdapter());
            $this->registerAdapter(new EmailFieldAdapter());
            $this->registerAdapter(new AddressesFieldAdapter());
            $this->registerAdapter(new CategoriesFieldAdapter());
            $this->registerAdapter(new TagsFieldAdapter());
            $this->registerAdapter(new EntriesFieldAdapter());
            $this->registerAdapter(new SeomaticFieldAdapter());
            $this->registerAdapter(new CkeditorFieldAdapter());
            $this->builtInAdapters = $this->adapters;
        }
    }

    public function registerAdapter(FieldAdapterInterface $adapter): void
    {
        $this->adapters[$adapter->getKey()] = $adapter;
    }

    /**
     * @return FieldAdapterInterface[]
     */
    public function getAdapters(): array
    {
        return $this->adapters;
    }

    public function getAdapterForField(FieldInterface $field): ?FieldAdapterInterface
    {
        foreach ($this->adapters as $adapter) {
            if ($adapter->supports($field)) {
                return $adapter;
            }
        }

        return null;
    }

    /** The field's adapter with its full behavior, whichever interface it was written against. */
    public function getBehaviorForField(FieldInterface $field): ?AbstractFieldAdapter
    {
        $adapter = $this->getAdapterForField($field);
        if ($adapter === null || $adapter instanceof AbstractFieldAdapter) {
            return $adapter;
        }

        return new InterfaceOnlyFieldAdapter($adapter);
    }

    /** The adapter Autofill ships under a key, even when a custom one has replaced it. */
    public function getBuiltInAdapter(string $key): ?AbstractFieldAdapter
    {
        $adapter = $this->builtInAdapters[$key] ?? null;
        return $adapter instanceof AbstractFieldAdapter ? $adapter : null;
    }

    public function isFieldSupported(FieldInterface $field): bool
    {
        return $this->getAdapterForField($field) !== null;
    }
}
