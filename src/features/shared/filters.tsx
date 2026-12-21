import { CellType } from "@/data/Cell";
import dauntlessBuilderData from "@/data/Data";
import { ElementalType } from "@/data/ElementalType";
import { isArmourType, ItemType, itemTypeData } from "@/data/ItemType";
import { Armour } from "@/data/Armour";
import { Weapon, WeaponType } from "@/data/Weapon";
import {
    ItemSelectFilterState,
    useItemSelectFilter,
} from "@/state/item-select-filter";
import { assetUrl } from "@/utils/asset-url";
import { itemTranslationIdentifier } from "@/utils/item-translation-identifier";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

export const getWeaponTypeKeyByValue = (weaponTypeValue: WeaponType): string =>
    Object.keys(WeaponType).find(key => WeaponType[key as keyof typeof WeaponType] === weaponTypeValue) ?? "";

const toggleValue = <T,>(values: T[], value: T): T[] =>
    values.includes(value) ? values.filter(entry => entry !== value) : [...values, value];

type FilterItemType = ItemType.Weapon | ItemType.Head | ItemType.Torso | ItemType.Arms | ItemType.Legs;

const FilterRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">
            {label}
        </div>
        <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
);

interface FilterChipProps {
    selected: boolean;
    onClick: () => void;
    icon?: string;
    label: string;
}

const FilterChip: React.FC<FilterChipProps> = ({ selected, onClick, icon, label }) => (
    <button
        className={`chip cursor-pointer transition-colors
            ${selected ? "border-accent/60 bg-accent/10 text-accent" : "text-muted hover:border-accent/40 hover:text-fg"}`}
        onClick={onClick}
        type="button"
        aria-pressed={selected}
    >
        {icon ? (
            <img
                alt=""
                className="h-4 w-4"
                height={16}
                src={assetUrl(icon)}
                width={16}
            />
        ) : null}
        {label}
    </button>
);

export const WeaponTypeFilter: React.FC = () => {
    const { t } = useTranslation();
    const weaponFilter = useItemSelectFilter(state => state[ItemType.Weapon]);
    const setWeaponTypeFilter = useItemSelectFilter(state => state.setWeaponTypeFilter);

    return (
        <FilterRow label={t("pages.build.filter-by", { name: t("terms.weapon-type") })}>
            {Object.keys(WeaponType)
                .sort()
                .map(key => {
                    const weaponType = WeaponType[key as keyof typeof WeaponType];
                    return (
                        <FilterChip
                            icon={`/assets/icons/generic/${key}.png`}
                            key={key}
                            label={t(`terms.weapon-types.${key}`)}
                            onClick={() => setWeaponTypeFilter(toggleValue(weaponFilter.weaponTypes, weaponType))}
                            selected={weaponFilter.weaponTypes.includes(weaponType)}
                        />
                    );
                })}
        </FilterRow>
    );
};

interface ItemTypeFilterProps {
    itemType: ItemType;
}

export const CellSlotFilter: React.FC<ItemTypeFilterProps> = ({ itemType }) => {
    const { t } = useTranslation();
    const filter = useItemSelectFilter(state => state[itemType as keyof ItemSelectFilterState]);
    const setCellSlotsFilter = useItemSelectFilter(state => state.setCellSlotsFilter);

    return (
        <FilterRow label={t("pages.build.filter-by", { name: t("terms.cell-slot") })}>
            {Object.keys(CellType)
                .sort()
                .map(key => {
                    const cellType = CellType[key as keyof typeof CellType];
                    return (
                        <FilterChip
                            icon={`/assets/icons/perks/${cellType}.png`}
                            key={key}
                            label={t(`terms.cell-type.${cellType}`)}
                            onClick={() => setCellSlotsFilter(itemType as FilterItemType, toggleValue(filter.cellSlots, cellType))}
                            selected={filter.cellSlots.includes(cellType)}
                        />
                    );
                })}
        </FilterRow>
    );
};

export const ElementalTypeFilter: React.FC<ItemTypeFilterProps> = ({ itemType }) => {
    const { t } = useTranslation();
    const filter = useItemSelectFilter(state => state[itemType as keyof ItemSelectFilterState]);
    const setElementFilter = useItemSelectFilter(state => state.setElementFilter);

    return (
        <FilterRow label={t("pages.build.filter-by", { name: t("terms.elemental-type") })}>
            {Object.keys(ElementalType)
                .sort()
                .map(key => {
                    const elementalType = ElementalType[key as keyof typeof ElementalType];
                    return (
                        <FilterChip
                            icon={`/assets/icons/elements/${elementalType}.png`}
                            key={key}
                            label={t(`terms.elemental-types.${elementalType}`)}
                            onClick={() => setElementFilter(itemType as FilterItemType, toggleValue(filter.elementTypes, elementalType))}
                            selected={filter.elementTypes.includes(elementalType)}
                        />
                    );
                })}
        </FilterRow>
    );
};

export const PerkFilter: React.FC<ItemTypeFilterProps> = ({ itemType }) => {
    const { t } = useTranslation();
    const filter = useItemSelectFilter(state => state[itemType as keyof ItemSelectFilterState]);
    const setPerkFilter = useItemSelectFilter(state => state.setPerkFilter);

    const perksAvailable = useMemo(
        () =>
            Object.values(dauntlessBuilderData.perks)
                .filter(perk => {
                    if (itemType !== ItemType.Weapon && !isArmourType(itemType)) {
                        return false;
                    }

                    return Object.values(itemTypeData(itemType) as Record<string, Weapon | Armour>).some(item =>
                        item.perks?.some(itemPerk => itemPerk.name === perk.name),
                    );
                })
                .sort((a, b) => a.name.localeCompare(b.name)),
        [itemType],
    );

    return (
        <FilterRow label={t("pages.build.filter-by", { name: t("terms.perks") })}>
            {perksAvailable.map(perk => (
                <FilterChip
                    icon={`/assets/icons/perks/${perk.type}.png`}
                    key={perk.name}
                    label={t(itemTranslationIdentifier(ItemType.Perk, perk.name, "name"))}
                    onClick={() => setPerkFilter(itemType as FilterItemType, toggleValue(filter.perks, perk.name))}
                    selected={filter.perks.includes(perk.name)}
                />
            ))}
        </FilterRow>
    );
};
