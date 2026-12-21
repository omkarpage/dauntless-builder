import { ElementalType } from "@/data/ElementalType";
import { ItemRarity } from "@/data/ItemRarity";
import { ItemType } from "@/data/ItemType";
import { Omnicell } from "@/data/Omnicell";
import { PerkValue } from "@/data/Perks";
import { findPerkByName } from "@/data/BuildModel";
import { Tags } from "@/data/Tags";
import { UniqueEffect } from "@/data/UniqueEffect";
import { ItemText } from "@/features/shared/LinkBox";
import { Chip, Tooltip } from "@/ui/primitives";
import { assetUrl } from "@/utils/asset-url";
import { itemTranslationIdentifier } from "@/utils/item-translation-identifier";
import { ThumbsUp, Trophy } from "lucide-react";
import React, { ReactNode } from "react";
import { useTranslation } from "react-i18next";

export const rarityBorderClass: Record<ItemRarity, string> = {
    [ItemRarity.Uncommon]: "rarity-uncommon",
    [ItemRarity.Rare]: "rarity-rare",
    [ItemRarity.Epic]: "rarity-epic",
    [ItemRarity.Exotic]: "rarity-exotic",
};

export const rarityBgClass: Record<ItemRarity, string> = {
    [ItemRarity.Uncommon]: "rarity-bg-uncommon",
    [ItemRarity.Rare]: "rarity-bg-rare",
    [ItemRarity.Epic]: "rarity-bg-epic",
    [ItemRarity.Exotic]: "rarity-bg-exotic",
};

export interface RarityCardProps {
    rarity?: ItemRarity;
    children?: ReactNode;
    className?: string;
    selected?: boolean;
}

export const RarityCard: React.FC<RarityCardProps> = ({ rarity, children, className, selected }) => (
    <div
        className={`card ${rarity ? rarityBorderClass[rarity] : ""} ${selected ? "ring-2 ring-accent" : ""} ${className ?? ""}`}
    >
        {children}
    </div>
);

export interface ElementalIconProps {
    elemental: ElementalType | null;
    size?: number;
}

export const ElementalIcon: React.FC<ElementalIconProps> = ({ elemental, size = 16 }) => {
    if (elemental === null) {
        return null;
    }

    return (
        <img
            alt={elemental}
            height={size}
            src={assetUrl(`/assets/icons/elements/${elemental}.png`)}
            width={size}
        />
    );
};

export interface ArmourElementalIconsProps {
    strength: ElementalType | null;
    weakness: ElementalType | null;
    size?: number;
}

export const ArmourElementalIcons: React.FC<ArmourElementalIconsProps> = ({ strength, weakness, size = 16 }) => (
    <span className="inline-flex items-center gap-2">
        {strength !== null ? (
            <span className="inline-flex items-center gap-1">
                <b>+</b>
                <ElementalIcon
                    elemental={strength}
                    size={size}
                />
            </span>
        ) : null}
        {weakness !== null ? (
            <span className="inline-flex items-center gap-1">
                <b>-</b>
                <ElementalIcon
                    elemental={weakness}
                    size={size}
                />
            </span>
        ) : null}
    </span>
);

export interface TagIconsProps {
    tags?: Tags[];
}

export const TagIcons: React.FC<TagIconsProps> = ({ tags }) => {
    const { t } = useTranslation();

    if (!tags) {
        return null;
    }

    return (
        <span className="inline-flex items-center gap-1.5 text-muted">
            {tags.map(tag => {
                if (tag === Tags.Event) {
                    return (
                        <Tooltip
                            content={t("components.event-marker")}
                            key={tag}
                        >
                            <Trophy className="h-4 w-4" />
                        </Tooltip>
                    );
                }

                if (tag === Tags.Recommended) {
                    return (
                        <Tooltip
                            content={t("components.recommended")}
                            key={tag}
                        >
                            <ThumbsUp className="h-4 w-4" />
                        </Tooltip>
                    );
                }

                return null;
            })}
        </span>
    );
};

export interface PerksTextProps {
    perks: PerkValue[];
    itemSurged?: boolean;
}

export const PerksText: React.FC<PerksTextProps> = ({ perks, itemSurged }) => {
    const { t } = useTranslation();

    if (perks.length === 0) {
        return null;
    }

    const currentPerks = perks.filter(perk => perk.powerSurged === (itemSurged ?? false));

    return (
        <span className="inline-flex flex-wrap items-center gap-1 text-sm text-muted">
            <b className="text-fg">{t("terms.perks")}:</b>
            {currentPerks.map((perk, index) => {
                const perkType = findPerkByName(perk.name)?.type;
                return (
                    <span
                        className="inline-flex items-center gap-1"
                        key={`${perk.name}-${index}`}
                    >
                        <span>{`+${perk.value}`}</span>
                        {perkType ? (
                            <img
                                alt={perkType}
                                className="h-4 w-4 invert dark:invert-0"
                                height={16}
                                src={assetUrl(`/assets/icons/perks/${perkType}.png`)}
                                width={16}
                            />
                        ) : null}
                        <span>
                            {t(itemTranslationIdentifier(ItemType.Perk, perk.name, "name"))}
                            {index !== currentPerks.length - 1 ? "," : ""}
                        </span>
                    </span>
                );
            })}
        </span>
    );
};

export interface OmnicellCardProps {
    omnicell: Omnicell | null;
}

export const OmnicellCard: React.FC<OmnicellCardProps> = ({ omnicell }) => {
    const { t } = useTranslation();

    if (omnicell === null) {
        return null;
    }

    return (
        <div className="card mb-2 flex items-center gap-4 p-4">
            <img
                alt={`${t(itemTranslationIdentifier(ItemType.Omnicell, omnicell.name, "name"))} ${t("terms.active-ability")}`}
                className="h-16 w-16"
                height={64}
                src={assetUrl(omnicell.ability_icon ?? "/assets/noicon.png")}
                width={64}
            />
            <div>
                <div className="mb-1 text-base font-semibold text-fg">
                    {t(itemTranslationIdentifier(ItemType.Omnicell, omnicell.name, "name"))} {t("terms.active-ability")}
                </div>
                <div className="text-sm text-muted">
                    <b className="text-fg">{t("terms.active")}</b>:{" "}
                    <ItemText
                        text={t(
                            itemTranslationIdentifier(ItemType.Omnicell, omnicell.name, "active"),
                            omnicell.active_values,
                        )}
                    />
                </div>
            </div>
        </div>
    );
};

const interpolateValues = (text: string, values?: Record<string, string>): string =>
    text.replace(/\{\{(\w+)}}/g, (placeholder, key: string) => {
        const value = values ? values[key] : undefined;
        return value !== undefined ? String(value) : placeholder;
    });

export interface UniqueEffectCardProps {
    uniqueEffect: UniqueEffect;
    powerSurged?: boolean;
}

export const UniqueEffectCard: React.FC<UniqueEffectCardProps> = ({ uniqueEffect, powerSurged }) => {
    const { t } = useTranslation();

    return (
        <div className="card mb-2 flex items-center gap-4 p-4">
            {uniqueEffect.icon ? (
                <img
                    alt={uniqueEffect.title ?? t("terms.unique-effect")}
                    className="h-16 w-16"
                    height={64}
                    src={assetUrl(uniqueEffect.icon)}
                    width={64}
                />
            ) : null}
            <div>
                <div className="mb-1 flex items-center gap-2 text-base font-semibold text-fg">
                    {uniqueEffect.title ?? t("terms.unique-effect")}
                    {powerSurged !== undefined ? (
                        <Chip
                            label={powerSurged ? t("pages.build.power-surged-add") : t("pages.build.power-surged-remove")}
                            tone="accent"
                        />
                    ) : null}
                </div>
                <div className="text-sm text-muted">
                    <ItemText text={interpolateValues(uniqueEffect.description, uniqueEffect.values)} />
                </div>
            </div>
        </div>
    );
};
