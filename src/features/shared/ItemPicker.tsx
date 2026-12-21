import { Armour, ArmourType } from "@/data/Armour";
import { BuildModel } from "@/data/BuildModel";
import { ArmourItemType, isArmourType, ItemType, itemTypeIcon, itemTypeLocalizationIdentifier } from "@/data/ItemType";
import { Lantern } from "@/data/Lantern";
import { Omnicell } from "@/data/Omnicell";
import { Weapon } from "@/data/Weapon";
import {
    ArmourElementalIcons,
    ElementalIcon,
    PerksText,
    rarityBorderClass,
    TagIcons,
} from "@/features/shared/cards";
import ItemSelectDialog, {
    filterByArmourType,
    ItemSelectDialogFilter,
} from "@/features/shared/ItemSelectDialog";
import { getWeaponTypeKeyByValue } from "@/features/shared/filters";
import { ItemText } from "@/features/shared/LinkBox";
import i18n from "@/i18n";
import { useItemSelectFilter } from "@/state/item-select-filter";
import { Button, IconButton, Tooltip } from "@/ui/primitives";
import { assetUrl } from "@/utils/asset-url";
import { itemTranslationIdentifier } from "@/utils/item-translation-identifier";
import { Star, X } from "lucide-react";
import React, { ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { match } from "ts-pattern";

export type ItemPickerItem = Weapon | Armour | Lantern | Omnicell | null;

export interface ItemPickerProps {
    itemType: ItemType;
    build: BuildModel;
    onSelected: (item: ItemPickerItem, isPowerSurged: boolean) => void;
    componentsBelow?: ReactNode;
    componentsOnSide?: ReactNode;
}

const itemByType = (build: BuildModel, itemType: ItemType): ItemPickerItem =>
    match(itemType)
        .with(ItemType.Weapon, () => build.data.weapon)
        .with(ItemType.Head, () => build.data.head)
        .with(ItemType.Torso, () => build.data.torso)
        .with(ItemType.Arms, () => build.data.arms)
        .with(ItemType.Legs, () => build.data.legs)
        .with(ItemType.Lantern, () => build.data.lantern)
        .with(ItemType.Omnicell, () => build.data.omnicell)
        .otherwise(() => null);

const surgedByType = (build: BuildModel, itemType: ItemType): boolean =>
    match(itemType)
        .with(ItemType.Weapon, () => build.weaponSurged)
        .with(ItemType.Head, () => build.headSurged)
        .with(ItemType.Torso, () => build.torsoSurged)
        .with(ItemType.Arms, () => build.armsSurged)
        .with(ItemType.Legs, () => build.legsSurged)
        .otherwise(() => false);

const predefinedFiltersByType = (itemType: ItemType): ItemSelectDialogFilter[] =>
    match(itemType)
        .with(ItemType.Head, () => [filterByArmourType(ArmourType.Head)])
        .with(ItemType.Torso, () => [filterByArmourType(ArmourType.Torso)])
        .with(ItemType.Arms, () => [filterByArmourType(ArmourType.Arms)])
        .with(ItemType.Legs, () => [filterByArmourType(ArmourType.Legs)])
        .otherwise(() => []);

const itemDescription = (item: ItemPickerItem, itemType: ItemType): string => {
    if (item === null) {
        return "";
    }

    return match(itemType)
        .with(ItemType.Weapon, () =>
            i18n.t(itemTranslationIdentifier(itemType, item.name, "description"), {
                behemoth: (item as Weapon).behemoth ? i18n.t(`terms.behemoths.${(item as Weapon).behemoth}`) : "",
                type: i18n.t(`terms.weapon-types.${getWeaponTypeKeyByValue((item as Weapon).type)}`),
            }),
        )
        .with(ArmourItemType, () =>
            i18n.t(itemTranslationIdentifier(itemType, item.name, "description"), {
                behemoth: (item as Armour).behemoth ? i18n.t(`terms.behemoths.${(item as Armour).behemoth}`) : "",
                typeAlt: i18n.t(`terms.armour-alt.${(item as Armour).type}`),
            }),
        )
        .otherwise(() => "");
};

const ItemPicker: React.FC<ItemPickerProps> = ({ itemType, build, onSelected, componentsBelow, componentsOnSide }) => {
    const { t } = useTranslation();
    const [dialogOpen, setDialogOpen] = useState(false);

    const setWeaponTypeFilter = useItemSelectFilter(state => state.setWeaponTypeFilter);
    const resetFilter = useItemSelectFilter(state => state.resetFilter);

    const item = itemByType(build, itemType);
    const isPowerSurged = surgedByType(build, itemType);

    const canBePowerSurged =
        item !== null &&
        (itemType === ItemType.Weapon
            ? (item as Weapon).power.powerSurged !== undefined
            : isArmourType(itemType)
                ? (item as Armour).resistance.powerSurged !== undefined
                : false);

    const name = item !== null ? t(itemTranslationIdentifier(itemType, item.name, "name")) : "";
    const rarity = (item as Weapon | Armour | null)?.rarity;

    const openDialog = () => {
        if (itemType === ItemType.Weapon && build.data.weapon !== null) {
            setWeaponTypeFilter([build.data.weapon.type]);
        }
        setDialogOpen(true);
    };

    const handleItemSelected = (selected: ItemPickerItem, _type: ItemType, surged: boolean) => {
        resetFilter();

        if (selected !== null && itemType === ItemType.Weapon) {
            setWeaponTypeFilter([(selected as Weapon).type]);
        }

        onSelected(selected, selected === null ? isPowerSurged : surged);
        setDialogOpen(false);
    };

    return (
        <>
            <div className="mb-2 flex w-full flex-col gap-2 lg:flex-row">
                <div className="flex-1">
                    {item === null ? (
                        <button
                            className="card flex w-full items-center gap-4 p-4 text-left transition-colors hover:border-accent/60"
                            onClick={openDialog}
                            type="button"
                        >
                            <img
                                alt={t(itemTypeLocalizationIdentifier(itemType))}
                                className="h-16 w-16 rounded-full invert dark:invert-0"
                                height={64}
                                src={assetUrl(itemTypeIcon(itemType))}
                                width={64}
                            />
                            <div>
                                <div
                                    className="mb-1 text-lg font-medium text-fg"
                                    dangerouslySetInnerHTML={{
                                        __html: t("pages.build.no-x-selected", {
                                            name: t(itemTypeLocalizationIdentifier(itemType)),
                                        }),
                                    }}
                                />
                                <div className="text-sm text-muted">{t("pages.build.click-here-to-select")}</div>
                            </div>
                        </button>
                    ) : (
                        <div className={`card w-full select-none p-4 ${rarity ? rarityBorderClass[rarity] : ""}`}>
                            <button
                                className="flex w-full items-start gap-4 text-left"
                                onClick={openDialog}
                                type="button"
                            >
                                <img
                                    alt={name}
                                    className="h-16 w-16 rounded-full"
                                    height={64}
                                    src={assetUrl(item.icon ?? "/assets/noicon.png")}
                                    width={64}
                                />

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2 text-lg font-medium text-fg">
                                        {name}
                                        {isPowerSurged && canBePowerSurged ? (
                                            <Tooltip content={t("pages.build.power-surged-add")}>
                                                <Star className="h-4 w-4 fill-warning text-warning" />
                                            </Tooltip>
                                        ) : null}
                                        {itemType === ItemType.Weapon || isArmourType(itemType) ? (
                                            <TagIcons tags={(item as Weapon | Armour).tags} />
                                        ) : null}
                                        {rarity ? (
                                            <span className={`chip text-xs capitalize ${rarityBorderClass[rarity]}`}>
                                                {rarity}
                                            </span>
                                        ) : null}
                                    </div>

                                    {itemType === ItemType.Weapon || isArmourType(itemType) ? (
                                        <div className="mt-1 text-sm text-muted">
                                            <ItemText text={itemDescription(item, itemType)} />
                                        </div>
                                    ) : null}

                                    {(item as Weapon | Armour).behemoth ? (
                                        <div className="text-xs text-muted">
                                            {t(`terms.behemoths.${(item as Weapon | Armour).behemoth}`)}
                                        </div>
                                    ) : null}

                                    {itemType === ItemType.Weapon ? (
                                        <div className="mt-1 flex items-center gap-2 text-sm text-muted">
                                            <span>
                                                <b className="text-fg">{t("terms.power")}:</b>{" "}
                                                {isPowerSurged && canBePowerSurged
                                                    ? (item as Weapon).power.powerSurged
                                                    : (item as Weapon).power.base}
                                            </span>
                                            <ElementalIcon elemental={(item as Weapon).elemental} />
                                        </div>
                                    ) : null}

                                    {isArmourType(itemType) ? (
                                        <div className="mt-1 flex items-center gap-2 text-sm text-muted">
                                            <span>
                                                <b className="text-fg">{t("terms.resistance")}:</b>{" "}
                                                {isPowerSurged && canBePowerSurged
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
                                                itemSurged={isPowerSurged && canBePowerSurged}
                                                perks={(item as Weapon | Armour).perks ?? []}
                                            />
                                        </div>
                                    ) : null}

                                    {itemType === ItemType.Lantern ? (
                                        <div
                                            className="mt-1 text-sm text-muted"
                                            dangerouslySetInnerHTML={{
                                                __html: t("components.item-picker.lantern-hold-line", {
                                                    hold: t(
                                                        itemTranslationIdentifier(
                                                            ItemType.Lantern,
                                                            item.name,
                                                            "lantern_ability",
                                                            "hold",
                                                        ),
                                                        (item as Lantern).values,
                                                    ),
                                                }),
                                            }}
                                        />
                                    ) : null}

                                    {itemType === ItemType.Omnicell ? (
                                        <div
                                            className="mt-1 text-sm text-muted"
                                            dangerouslySetInnerHTML={{
                                                __html: t("components.item-picker.omnicell-passive-line", {
                                                    passive: t(
                                                        itemTranslationIdentifier(ItemType.Omnicell, item.name, "passive"),
                                                        (item as Omnicell).passive_values,
                                                    ),
                                                }),
                                            }}
                                        />
                                    ) : null}
                                </div>
                            </button>

                            <div className="mt-2 flex items-center gap-2">
                                {canBePowerSurged ? (
                                    <Button
                                        onClick={() => onSelected(item, !isPowerSurged)}
                                        size="sm"
                                        startIcon={isPowerSurged ? <X className="h-4 w-4" /> : <Star className="h-4 w-4" />}
                                        variant="secondary"
                                    >
                                        {isPowerSurged
                                            ? t("pages.build.power-surged-remove")
                                            : t("pages.build.power-surged-add")}
                                    </Button>
                                ) : null}
                                <IconButton
                                    label={t("terms.unselect")}
                                    onClick={() => onSelected(null, isPowerSurged)}
                                >
                                    <X className="h-4 w-4" />
                                </IconButton>
                            </div>
                        </div>
                    )}
                </div>

                {componentsOnSide ? <div className="flex flex-wrap items-start gap-2">{componentsOnSide}</div> : null}
            </div>

            {componentsBelow}

            <ItemSelectDialog
                itemType={itemType}
                onItemSelected={handleItemSelected}
                onClose={() => setDialogOpen(false)}
                open={dialogOpen}
                preDefinedFilters={predefinedFiltersByType(itemType)}
                selectedName={item?.name ?? null}
            />
        </>
    );
};

export interface MiniItemPickerProps {
    item: { name: string; icon?: string } | null;
    itemType: ItemType;
    onSelect: () => void;
    onClear: () => void;
}

export const MiniItemPicker: React.FC<MiniItemPickerProps> = ({ item, itemType, onSelect, onClear }) => {
    const { t } = useTranslation();
    const hasItem = item !== null;

    const displayName = (): string => {
        if (item === null) {
            return t(itemTypeLocalizationIdentifier(itemType));
        }

        const translationKey = itemTranslationIdentifier(itemType, item.name, "name");
        return i18n.exists(translationKey) ? t(translationKey) : item.name;
    };

    return (
        <div className="card relative">
            <button
                className="flex w-full items-center gap-2 p-2 pr-10 text-left"
                onClick={onSelect}
                type="button"
            >
                <img
                    alt={t(itemTypeLocalizationIdentifier(itemType))}
                    className={`h-8 w-8 rounded-full ${hasItem ? "" : "invert dark:invert-0"}`}
                    height={32}
                    src={assetUrl(item?.icon ?? itemTypeIcon(itemType))}
                    width={32}
                />
                <span className="text-sm text-fg">{displayName()}</span>
            </button>
            {hasItem ? (
                <IconButton
                    className="absolute right-1.5 top-1/2 z-10 -translate-y-1/2"
                    label={t("terms.unselect")}
                    onClick={onClear}
                >
                    <X className="h-4 w-4" />
                </IconButton>
            ) : null}
        </div>
    );
};

export default ItemPicker;
