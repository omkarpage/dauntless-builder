import { BuildFlags, BuildModel } from "@/data/BuildModel";
import { ItemType } from "@/data/ItemType";
import { perkData, perkEffectDescriptionById } from "@/features/shared/PerkList";
import { Chip, Tooltip } from "@/ui/primitives";
import { assetUrl } from "@/utils/asset-url";
import { itemTranslationIdentifier } from "@/utils/item-translation-identifier";
import log from "@/utils/logger";
import { CircleAlert, TriangleAlert } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export interface ItemWithIcon {
    name: string;
    icon?: string;
}

export interface ItemIconProps {
    item: ItemWithIcon | null;
    miniMode: boolean;
    className?: string;
}

export const ItemIcon: React.FC<ItemIconProps> = ({ item, miniMode, className }) => {
    if (item === null) {
        return null;
    }

    return (
        <img
            alt={item.name}
            className={`rounded-full ${miniMode ? "h-8 w-8" : "h-16 w-16"} ${className ?? ""}`}
            height={miniMode ? 32 : 64}
            src={assetUrl(item.icon ?? "/assets/noicon.png")}
            width={miniMode ? 32 : 64}
        />
    );
};

export interface BuildCardProps {
    build?: BuildModel;
    buildId?: string;
    title?: string;
    miniMode?: boolean;
}

const BuildCard: React.FC<BuildCardProps> = ({ build, buildId, title, miniMode = false }) => {
    const { t } = useTranslation();

    if (!build) {
        if (buildId) {
            build = BuildModel.tryDeserialize(buildId);
        } else {
            log.error("Could not render BuildCard because no build or build ID was specified");
            return null;
        }
    }

    const serializedBuildId = build.serialize();

    const omnicellName =
        build.data.omnicell !== null
            ? t(itemTranslationIdentifier(ItemType.Omnicell, build.data.omnicell.name, "name"))
            : "";
    const weaponName =
        build.data.weapon !== null ? t(itemTranslationIdentifier(ItemType.Weapon, build.data.weapon.name, "name")) : "";

    const renderedTitle =
        title
            ?.replace(/\{\{omnicellName}}/g, omnicellName)
            .replace(/\{\{weaponName}}/g, weaponName) ??
        (omnicellName === "" ? weaponName : weaponName === "" ? omnicellName : `${omnicellName} / ${weaponName}`);

    return (
        <Link
            className="card block transition-shadow hover:shadow-pop"
            to={`/b/${serializedBuildId}`}
        >
            <div className="p-4">
                <div className="flex items-center gap-2">
                    {build.hasFlag(BuildFlags.InvalidBuild) ? (
                        <Tooltip content={t("components.build-warning.invalid-build")}>
                            <CircleAlert className="h-5 w-5 text-error" />
                        </Tooltip>
                    ) : null}
                    {build.hasFlag(BuildFlags.UpgradedBuild) ? (
                        <Tooltip content={t("components.build-warning.upgraded-build")}>
                            <TriangleAlert className="h-5 w-5 text-warning" />
                        </Tooltip>
                    ) : null}
                    <div className="font-medium text-fg">{renderedTitle}</div>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                    <ItemIcon
                        item={build.data.omnicell}
                        miniMode={miniMode}
                    />
                    <div className="relative">
                        <ItemIcon
                            item={build.data.weapon}
                            miniMode={miniMode}
                        />
                        {build.data.bondWeapon ? (
                            <ItemIcon
                                className={`absolute rounded-full border border-border bg-surface p-0.5
                                    ${miniMode ? "-bottom-[3px] -right-[3px] h-4 w-4" : "-bottom-1.5 -right-1.5 h-8 w-8"}`}
                                item={build.data.bondWeapon}
                                miniMode={miniMode}
                            />
                        ) : null}
                    </div>
                    <ItemIcon
                        item={build.data.head}
                        miniMode={miniMode}
                    />
                    <ItemIcon
                        item={build.data.torso}
                        miniMode={miniMode}
                    />
                    <ItemIcon
                        item={build.data.arms}
                        miniMode={miniMode}
                    />
                    <ItemIcon
                        item={build.data.legs}
                        miniMode={miniMode}
                    />
                    <ItemIcon
                        item={build.data.lantern}
                        miniMode={miniMode}
                    />
                </div>

                {miniMode ? null : (
                    <div className="mt-2 flex max-w-full flex-wrap items-center gap-2">
                        {perkData(build).map(perk => (
                            <Tooltip
                                content={perkEffectDescriptionById(perk.data, Math.min(perk.count, 6).toString())}
                                key={perk.name}
                            >
                                <Chip label={`+${perk.count} ${t(itemTranslationIdentifier(ItemType.Perk, perk.name, "name"))}`} />
                            </Tooltip>
                        ))}
                    </div>
                )}
            </div>
        </Link>
    );
};

export default React.memo(BuildCard);
