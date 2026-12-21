import { BuildModel, findCellByVariantName, findPerkByName } from "@/data/BuildModel";
import { ItemType } from "@/data/ItemType";
import { Perk, PerkValue } from "@/data/Perks";
import i18n from "@/i18n";
import { useBuild } from "@/state/build";
import { EmptyState, SectionTitle, Tooltip } from "@/ui/primitives";
import { assetUrl } from "@/utils/asset-url";
import { itemTranslationIdentifier } from "@/utils/item-translation-identifier";
import { Cake, TriangleAlert } from "lucide-react";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

export const perkData = (build: BuildModel) => {
    const perks: PerkValue[] = [];

    const addPerk = (perk: PerkValue) => perks.push(perk);
    const filterSurged = (surged: boolean) => (perk: PerkValue) => perk.powerSurged === surged;

    build.data.weapon?.perks?.filter(filterSurged(build.weaponSurged)).forEach(addPerk);
    build.data.head?.perks?.filter(filterSurged(build.headSurged)).forEach(addPerk);
    build.data.torso?.perks?.filter(filterSurged(build.torsoSurged)).forEach(addPerk);
    build.data.arms?.perks?.filter(filterSurged(build.armsSurged)).forEach(addPerk);
    build.data.legs?.perks?.filter(filterSurged(build.legsSurged)).forEach(addPerk);
    build.data.bondWeapon?.perks?.filter(filterSurged(build.weaponSurged)).forEach(addPerk);

    [
        build.weaponCell1,
        build.weaponCell2,
        build.headCell,
        build.torsoCell,
        build.armsCell,
        build.legsCell,
        build.lanternCell,
    ]
        .filter(variant => variant !== null)
        .map(variant => {
            const cell = findCellByVariantName(variant as string);
            const cellPerks = cell?.variants[variant as string].perks;
            if (cellPerks) {
                Object.keys(cellPerks).forEach(name => {
                    const value = cellPerks[name];
                    perks.push({ name, value });
                });
            }
        });

    const perkMap: { [name: string]: { count: number; data: Perk } } = {};

    perks.forEach(perk => {
        if (!(perk.name in perkMap)) {
            const data = findPerkByName(perk.name);

            if (!data) {
                return;
            }

            perkMap[perk.name] = { count: 0, data };
        }

        perkMap[perk.name].count += perk.value;
    });

    return Object.keys(perkMap)
        .map(name => ({ count: perkMap[name].count, data: perkMap[name].data, name }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
};

export const perkEffectDescriptionById = (perk: Perk, id: string): string => {
    if (!Array.isArray(perk.effects[id].description)) {
        return i18n.t(
            itemTranslationIdentifier(ItemType.Perk, perk.name, "effects", id, "description"),
            perk.effects[id].values ?? {},
        ) as unknown as string;
    }

    return (perk.effects[id].description as (string | null)[])
        .map((description, index) =>
            description !== null
                ? i18n.t(
                    itemTranslationIdentifier(
                        ItemType.Perk,
                        perk.name,
                        "effects",
                        id,
                        "description",
                        index.toString(),
                    ),
                    perk.effects[id].values ?? {},
                )
                : null,
        )
        .filter(description => !!description)
        .join(", ");
};

interface PerkTooltipProps {
    perk: Perk;
    count: number;
    withDescription?: boolean;
}

const PerkTooltip: React.FC<PerkTooltipProps> = ({ perk, count, withDescription }) => {
    const { t } = useTranslation();
    const currentLevel = Math.max(0, Math.min(6, count)).toString();

    return (
        <span className="block text-left">
            {withDescription ? (
                <span className={`block ${count > 0 ? "mb-1" : ""}`}>
                    {t(itemTranslationIdentifier(ItemType.Perk, perk.name, "description"))}
                </span>
            ) : null}

            {Object.keys(perk.effects).map(id => (
                <span
                    className={`flex gap-2 ${id === currentLevel ? "text-fg" : "text-muted"}`}
                    key={id}
                >
                    <span className="whitespace-nowrap">{`+ ${id}`}</span>
                    <span>{perkEffectDescriptionById(perk, id)}</span>
                </span>
            ))}
        </span>
    );
};

const PerkList: React.FC = () => {
    const buildId = useBuild(state => state.build);
    const { t } = useTranslation();

    const build = useMemo(() => BuildModel.deserialize(buildId), [buildId]);
    const sortedPerks = perkData(build);

    return (
        <div className="card w-full max-w-sm select-none p-4">
            <SectionTitle>{t("terms.perks")}</SectionTitle>

            {sortedPerks.length === 0 ? (
                <EmptyState
                    icon={<Cake className="h-8 w-8" />}
                    title={t("pages.build.no-perks")}
                />
            ) : null}

            <div className="flex flex-col">
                {sortedPerks.map(perk => (
                    <Tooltip
                        content={
                            <PerkTooltip
                                count={perk.count}
                                perk={perk.data}
                                withDescription
                            />
                        }
                        key={perk.name}
                    >
                        <div className="flex w-full items-center gap-3 py-1.5 text-left">
                            <img
                                alt={perk.data.type}
                                className="h-8 w-8 invert dark:invert-0"
                                height={32}
                                src={assetUrl(`/assets/icons/perks/${perk.data.type}.png`)}
                                width={32}
                            />
                            <div className="min-w-0 flex-1">
                                <div className="truncate text-sm text-fg">
                                    {`+${perk.count} ${t(itemTranslationIdentifier(ItemType.Perk, perk.name, "name"))}`}
                                </div>
                                <div className="truncate text-xs text-muted">
                                    {perkEffectDescriptionById(perk.data, Math.min(perk.count, 6).toString())}
                                </div>
                            </div>
                            {perk.count > 6 ? (
                                <TriangleAlert
                                    className="h-5 w-5 text-warning"
                                    aria-label="Exceeds maximum perk level"
                                />
                            ) : null}
                        </div>
                    </Tooltip>
                ))}
            </div>
        </div>
    );
};

export default PerkList;
