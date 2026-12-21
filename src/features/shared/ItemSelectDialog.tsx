import { Armour, ArmourType } from "@/data/Armour";
import { CellType } from "@/data/Cell";
import { ElementalType } from "@/data/ElementalType";
import { ItemRarity } from "@/data/ItemRarity";
import { isArmourType, ArmourItemType, ItemType, itemTypeData, itemTypeLocalizationIdentifier } from "@/data/ItemType";
import { Lantern } from "@/data/Lantern";
import { Omnicell } from "@/data/Omnicell";
import { Weapon, WeaponType } from "@/data/Weapon";
import { ArmourElementalIcons, ElementalIcon, PerksText, rarityBorderClass } from "@/features/shared/cards";
import { CellSlotFilter, ElementalTypeFilter, getWeaponTypeKeyByValue, PerkFilter, WeaponTypeFilter } from "@/features/shared/filters";
import type { ItemPickerItem } from "@/features/shared/ItemPicker";
import { useIsMobile } from "@/hooks/is-mobile";
import { filterCount, ItemSelectFilterState, useItemSelectFilter } from "@/state/item-select-filter";
import Dialog from "@/ui/Dialog";
import { Button, IconButton } from "@/ui/primitives";
import { Checkbox, SearchInput } from "@/ui/inputs";
import { assetUrl } from "@/utils/asset-url";
import { itemTranslationIdentifier } from "@/utils/item-translation-identifier";
import i18n from "@/i18n";
import { matchesSearch, matchesSearchIn } from "@/utils/search";
import { Filter, FilterX } from "lucide-react";
import React, { ReactNode, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { match } from "ts-pattern";

export type ItemSelectDialogFilter = (item: ItemPickerItem, itemType: ItemType) => boolean;

export const itemCellTypes = (item: ItemPickerItem): CellType[] => {
    const cells = (item as Weapon | Armour | Lantern | null)?.cells ?? null;
    if (cells === null) {
        return [];
    }
    return Array.isArray(cells) ? cells : [cells];
};

export const filterBySearchQuery = (query: string): ItemSelectDialogFilter => (item, itemType) => {
    if (!item) {
        return false;
    }

    const { t } = i18n;

    if (matchesSearchIn(query, [item.name, t(itemTranslationIdentifier(itemType, item.name, "name"))])) {
        return true;
    }

    if (itemType === ItemType.Weapon || isArmourType(itemType) || itemType === ItemType.Lantern) {
        const behemoth =
            itemType === ItemType.Weapon || isArmourType(itemType)
                ? (item as Weapon).behemoth
                    ? t(`terms.behemoths.${(item as Weapon | Armour).behemoth}`)
                    : undefined
                : undefined;

        const vars = match(itemType)
            .with(ItemType.Weapon, () => ({
                behemoth,
                type: t(`terms.weapon-types.${getWeaponTypeKeyByValue((item as Weapon).type)}`),
            }))
            .with(ArmourItemType, () => ({
                behemoth,
                typeAlt: t(`terms.armour-alt.${(item as Armour).type}`),
            }))
            .otherwise(() => ({}));

        const description = t(itemTranslationIdentifier(itemType, item.name, "description"), vars);
        return matchesSearch(query, description);
    }

    return false;
};

export const filterByWeaponType = (weaponType: WeaponType): ItemSelectDialogFilter =>
    (item, _itemType) => (item as Weapon).type === weaponType;

export const filterByArmourType = (armourType: ArmourType): ItemSelectDialogFilter =>
    (item, _itemType) => (item as Armour).type === armourType;

export const filterByElement = (elemental: ElementalType): ItemSelectDialogFilter => (item, itemType) =>
    itemType === ItemType.Weapon ? (item as Weapon).elemental === elemental : (item as Armour).strength === elemental;

export const filterByCellSlot = (cellSlot: CellType): ItemSelectDialogFilter =>
    (item, _itemType) => itemCellTypes(item).includes(cellSlot);

export const filterByPerk = (perk: string): ItemSelectDialogFilter =>
    (item, _itemType) => ((item as Weapon | Armour).perks ?? []).some(itemPerk => itemPerk.name === perk);

export const filterRemoveBondWeapons = (): ItemSelectDialogFilter =>
    (item, _itemType) => !(item as Weapon).bond;

export const filterRemoveExotics = (): ItemSelectDialogFilter => (item, itemType) =>
    itemType === ItemType.Weapon || isArmourType(itemType)
        ? (item as Weapon | Armour).rarity !== ItemRarity.Exotic
        : true;

export const filterRemoveLegendaries = (): ItemSelectDialogFilter => (item, itemType) =>
    itemType === ItemType.Weapon ? (item as Weapon).bond === undefined : true;

interface ItemSelectRowProps {
    item: Weapon | Armour | Lantern | Omnicell;
    itemType: ItemType;
    powerSurged: boolean;
    selected: boolean;
    showSurgeCheckbox: boolean;
    onToggleSurge: () => void;
    onClick: () => void;
}

const ItemSelectRow: React.FC<ItemSelectRowProps> = ({
    item,
    itemType,
    powerSurged,
    selected,
    showSurgeCheckbox,
    onToggleSurge,
    onClick,
}) => {
    const { t } = useTranslation();
    const canBePowerSurged =
        itemType === ItemType.Weapon
            ? (item as Weapon).power.powerSurged !== undefined
            : isArmourType(itemType)
                ? (item as Armour).resistance.powerSurged !== undefined
                : false;

    const rarity = (item as Weapon | Armour).rarity;

    return (
        <div
            className={`card content-auto mb-2 flex cursor-pointer items-center gap-4 p-4 transition-colors hover:border-accent/60
                ${rarity ? rarityBorderClass[rarity] : ""} ${selected ? "ring-2 ring-accent" : ""}`}
            onClick={onClick}
        >
            <img
                alt={item.name}
                className="h-16 w-16 rounded-full"
                height={64}
                src={assetUrl(item.icon ?? "/assets/noicon.png")}
                width={64}
            />

            <div className="min-w-0 flex-1">
                <div className="font-medium text-fg">
                    {t(itemTranslationIdentifier(itemType, item.name, "name"))}
                </div>

                {itemType === ItemType.Weapon ? (
                    <div className="flex items-center gap-2 text-sm text-muted">
                        <span>
                            <b className="text-fg">{t("terms.power")}:</b>{" "}
                            {powerSurged && canBePowerSurged
                                ? (item as Weapon).power.powerSurged
                                : (item as Weapon).power.base}
                        </span>
                        <ElementalIcon elemental={(item as Weapon).elemental} />
                    </div>
                ) : null}

                {isArmourType(itemType) ? (
                    <div className="flex items-center gap-2 text-sm text-muted">
                        <span>
                            <b className="text-fg">{t("terms.resistance")}:</b>{" "}
                            {powerSurged && canBePowerSurged
                                ? (item as Armour).resistance.powerSurged
                                : (item as Armour).resistance.base}
                        </span>
                        <ArmourElementalIcons
                            strength={(item as Armour).strength}
                            weakness={(item as Armour).weakness}
                        />
                    </div>
                ) : null}

                {itemType === ItemType.Weapon || isArmourType(itemType) ? (
                    <div className="mt-1 text-sm text-muted">
                        <PerksText
                            itemSurged={powerSurged && canBePowerSurged}
                            perks={(item as Weapon | Armour).perks ?? []}
                        />
                    </div>
                ) : null}

                {itemType === ItemType.Weapon || isArmourType(itemType) ? (
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                        <b className="text-fg">{t("terms.cells")}:</b>
                        {itemCellTypes(item).map(cellType => (
                            <span
                                className="inline-flex items-center gap-1"
                                key={cellType}
                            >
                                <img
                                    alt={cellType}
                                    className="h-4 w-4 invert dark:invert-0"
                                    height={16}
                                    src={assetUrl(`/assets/icons/perks/${cellType}.png`)}
                                    width={16}
                                />
                                {t(`terms.cell-type.${cellType}`)}
                            </span>
                        ))}
                    </div>
                ) : null}
            </div>

            {showSurgeCheckbox ? (
                <div onClick={event => event.stopPropagation()}>
                    <Checkbox
                        checked={powerSurged}
                        label={t("pages.build.power-surged-add")}
                        onChange={() => onToggleSurge()}
                    />
                </div>
            ) : null}
        </div>
    );
};

export interface ItemSelectDialogProps {
    open: boolean;
    onClose: () => void;
    itemType: ItemType;
    onItemSelected: (item: ItemPickerItem, itemType: ItemType, isPowerSurged: boolean) => void;
    preDefinedFilters?: ItemSelectDialogFilter[];
    disablePowerSurgeSelection?: boolean;
    selectedName?: string | null;
    allowedTypes?: WeaponType[];
}

const ItemSelectDialog: React.FC<ItemSelectDialogProps> = ({
    open,
    onClose,
    itemType,
    onItemSelected,
    preDefinedFilters,
    disablePowerSurgeSelection,
    selectedName,
    allowedTypes,
}) => {
    const { t } = useTranslation();
    const isMobile = useIsMobile();

    const [searchValue, setSearchValue] = useState("");
    const [showFilters, setShowFilters] = useState(!isMobile);
    const [surgeSelections, setSurgeSelections] = useState<Record<string, boolean>>({});

    const itemFilter = useItemSelectFilter();
    const activeFilterCount = filterCount(itemFilter);

    const canBePowerSurged = [ItemType.Weapon, ItemType.Head, ItemType.Torso, ItemType.Arms, ItemType.Legs].indexOf(itemType) > -1;
    const showSurgeCheckbox = canBePowerSurged && !disablePowerSurgeSelection;

    const allItems = useMemo(
        () =>
            Object.values(itemTypeData(itemType) as Record<string, Weapon | Armour | Lantern | Omnicell>).filter(
                item => (preDefinedFilters ?? []).every(func => func(item, itemType)),
            ),
        [itemType, preDefinedFilters],
    );

    const filteredItems = useMemo(() => {
        let items = allItems;

        if (allowedTypes && allowedTypes.length > 0 && itemType === ItemType.Weapon) {
            items = items.filter(item => allowedTypes.includes((item as Weapon).type));
        }

        if (itemType === ItemType.Weapon) {
            const { weaponTypes, elementTypes, perks, cellSlots } = itemFilter[ItemType.Weapon];
            items = items.filter(item =>
                (weaponTypes.length === 0 || weaponTypes.some(type => filterByWeaponType(type)(item, itemType))) &&
                (elementTypes.length === 0 || elementTypes.some(element => filterByElement(element)(item, itemType))) &&
                (perks.length === 0 || perks.some(perk => filterByPerk(perk)(item, itemType))) &&
                (cellSlots.length === 0 || cellSlots.some(cellSlot => filterByCellSlot(cellSlot)(item, itemType))),
            );
        } else if (isArmourType(itemType)) {
            const { elementTypes, perks, cellSlots } = itemFilter[itemType as keyof ItemSelectFilterState];
            items = items.filter(item =>
                (elementTypes.length === 0 || elementTypes.some(element => filterByElement(element)(item, itemType))) &&
                (perks.length === 0 || perks.some(perk => filterByPerk(perk)(item, itemType))) &&
                (cellSlots.length === 0 || cellSlots.some(cellSlot => filterByCellSlot(cellSlot)(item, itemType))),
            );
        }

        return items.filter(item => filterBySearchQuery(searchValue)(item, itemType));
    }, [allItems, itemFilter, itemType, searchValue, allowedTypes]);

    useEffect(() => {
        setSearchValue("");
        setSurgeSelections({});
    }, [open]);

    const surgeFor = (name: string): boolean => (disablePowerSurgeSelection ? true : surgeSelections[name] ?? true);

    return (
        <Dialog
            maxWidth="md"
            onClose={onClose}
            open={open}
            title={t("components.item-select-dialog.select-text", { name: t(itemTypeLocalizationIdentifier(itemType)) })}
            footer={
                <>
                    <div className="flex-1" />
                    <Button
                        onClick={() => onItemSelected(null, itemType, true)}
                        variant="ghost"
                    >
                        {t("terms.unselect")}
                    </Button>
                    <Button
                        onClick={onClose}
                        variant="secondary"
                    >
                        {t("terms.close")}
                    </Button>
                </>
            }
        >
            <div className="mb-3 flex items-center gap-2">
                <div className="flex-1">
                    <SearchInput
                        onChange={setSearchValue}
                        placeholder={t("terms.search")}
                        value={searchValue}
                    />
                </div>
                <IconButton
                    label={t("pages.build.toggle-filters")}
                    onClick={() => setShowFilters(!showFilters)}
                >
                    {showFilters ? <FilterX className="h-5 w-5" /> : <Filter className="h-5 w-5" />}
                    {activeFilterCount > 0 ? (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-medium text-accent-fg">
                            {activeFilterCount}
                        </span>
                    ) : null}
                </IconButton>
            </div>

            {showFilters ? (
                <div className="mb-4 flex flex-col gap-3">
                    {itemType === ItemType.Weapon ? <WeaponTypeFilter /> : null}
                    {itemType === ItemType.Weapon || isArmourType(itemType) ? (
                        <>
                            <ElementalTypeFilter itemType={itemType} />
                            <PerkFilter itemType={itemType} />
                            <CellSlotFilter itemType={itemType} />
                        </>
                    ) : null}
                </div>
            ) : null}

            {filteredItems.map(item => (
                <ItemSelectRow
                    item={item}
                    itemType={itemType}
                    key={item.name}
                    onClick={() => onItemSelected(item, itemType, surgeFor(item.name))}
                    onToggleSurge={() =>
                        setSurgeSelections(previous => ({ ...previous, [item.name]: !surgeFor(item.name) }))
                    }
                    powerSurged={surgeFor(item.name)}
                    selected={selectedName === item.name}
                    showSurgeCheckbox={showSurgeCheckbox}
                />
            ))}

            {filteredItems.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted">No matching items.</div>
            ) : null}
        </Dialog>
    );
};

export interface GenericItem {
    name: string;
    icon?: string;
}

export interface GenericItemSelectDialogProps {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    itemType: ItemType;
    items: GenericItem[];
    onItemSelected: (item: GenericItem | null) => void;
    componentsInside?: (item: GenericItem, itemType: ItemType) => ReactNode;
}

export const GenericItemSelectDialog: React.FC<GenericItemSelectDialogProps> = ({
    open,
    onClose,
    title,
    itemType,
    items,
    onItemSelected,
    componentsInside,
}) => {
    const { t } = useTranslation();
    const [searchValue, setSearchValue] = useState("");

    const filteredItems = useMemo(
        () =>
            items.filter(item =>
                matchesSearchIn(searchValue, [item.name, t(itemTranslationIdentifier(itemType, item.name, "name"))]),
            ),
        [items, searchValue, itemType, t],
    );

    useEffect(() => {
        setSearchValue("");
    }, [open]);

    return (
        <Dialog
            maxWidth="md"
            onClose={onClose}
            open={open}
            title={title}
            footer={
                <>
                    <div className="flex-1" />
                    <Button
                        onClick={() => onItemSelected(null)}
                        variant="ghost"
                    >
                        {t("terms.unselect")}
                    </Button>
                    <Button
                        onClick={onClose}
                        variant="secondary"
                    >
                        {t("terms.close")}
                    </Button>
                </>
            }
        >
            <div className="mb-3">
                <SearchInput
                    onChange={setSearchValue}
                    placeholder={t("terms.search")}
                    value={searchValue}
                />
            </div>

            {filteredItems.map(item => (
                <div
                    className="card content-auto mb-2 flex cursor-pointer items-center gap-4 p-4 transition-colors hover:border-accent/60"
                    key={item.name}
                    onClick={() => onItemSelected(item)}
                >
                    <img
                        alt={item.name}
                        className="h-16 w-16 rounded-full"
                        height={64}
                        src={assetUrl(item.icon ?? "/assets/noicon.png")}
                        width={64}
                    />
                    <div className="min-w-0 flex-1">
                        {componentsInside ? (
                            componentsInside(item, itemType)
                        ) : (
                            <div className="font-medium text-fg">
                                {t(itemTranslationIdentifier(itemType, item.name, "name"))}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </Dialog>
    );
};

export default ItemSelectDialog;
