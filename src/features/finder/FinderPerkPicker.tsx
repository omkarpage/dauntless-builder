import { ItemRarity } from "@/data/ItemRarity";
import { ItemType } from "@/data/ItemType";
import { perks } from "@/data/find-builds";
import { Perk } from "@/data/Perks";
import { perkEffectDescriptionById } from "@/features/shared/PerkList";
import { RarityCard } from "@/features/shared/cards";
import { useIsMobile } from "@/hooks/is-mobile";
import { useBuildFinder } from "@/state/finder";
import { SearchInput } from "@/ui/inputs";
import { Button, IconButton, SectionTitle, Tooltip } from "@/ui/primitives";
import { assetUrl } from "@/utils/asset-url";
import { itemTranslationIdentifier } from "@/utils/item-translation-identifier";
import { matchesSearchIn } from "@/utils/search";
import { Minus, X } from "lucide-react";
import React, { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

// the finder only assigns perks in steps of 3, so only these levels can be reached
const perkTooltipLevels = ["3", "6"];

interface PerkTooltipProps {
    perk: Perk;
    count: number;
}

const PerkTooltip: React.FC<PerkTooltipProps> = ({ perk, count }) => {
    const { t } = useTranslation();
    const currentLevel = Math.max(0, Math.min(6, count)).toString();

    return (
        <span className="block text-left">
            <span className={`block ${count > 0 ? "mb-1" : ""}`}>
                {t(itemTranslationIdentifier(ItemType.Perk, perk.name, "description"))}
            </span>

            {Object.keys(perk.effects)
                .filter(id => perkTooltipLevels.indexOf(id) > -1)
                .map(id => (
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

interface FinderPerkPickerProps {
    disabled: boolean;
    canAddPerk: (perk: Perk) => boolean;
}

const FinderPerkPicker: React.FC<FinderPerkPickerProps> = ({ disabled, canAddPerk }) => {
    const { t } = useTranslation();
    const isMobile = useIsMobile();

    const [perkSearch, setPerkSearch] = useState("");

    const selectedPerks = useBuildFinder(state => state.selectedPerks);
    const setPerkValue = useBuildFinder(state => state.setPerkValue);
    const clearPerks = useBuildFinder(state => state.clearPerks);

    const canRenderPerk = useCallback(
        (perk: Perk) =>
            matchesSearchIn(perkSearch, [perk.name, t(itemTranslationIdentifier(ItemType.Perk, perk.name, "name"))]),
        [perkSearch, t],
    );

    const onPerkClicked = (perk: Perk) => {
        const value = perk.name in selectedPerks ? selectedPerks[perk.name] + 3 : 3;
        setPerkValue({ perkName: perk.name, value });
    };

    return (
        <div className="flex flex-col gap-3">
            <SectionTitle
                actions={
                    <Button
                        onClick={() => {
                            clearPerks();
                            setPerkSearch("");
                        }}
                        startIcon={<X className="h-4 w-4" />}
                    >
                        {t("pages.build-finder.clear-perks")}
                    </Button>
                }
            >
                {t("pages.build-finder.perks-title")}
            </SectionTitle>

            <SearchInput
                onChange={setPerkSearch}
                placeholder={t("pages.build-finder.filter-perks")}
                value={perkSearch}
            />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {Object.keys(perks).map(cellType => {
                    const cellPerks = perks[cellType as keyof typeof perks];
                    const hasVisiblePerks = cellPerks.filter(canRenderPerk).length > 0;

                    return (
                        <div
                            className="flex flex-col gap-2"
                            key={cellType}
                        >
                            {isMobile && !hasVisiblePerks ? null : (
                                <div className="flex flex-col items-center gap-1 py-2">
                                    <img
                                        alt={t(`terms.cell-type.${cellType}`)}
                                        className="h-16 w-16 invert dark:invert-0"
                                        height={64}
                                        src={assetUrl(`/assets/icons/perks/${cellType}.png`)}
                                        width={64}
                                    />
                                    <span className="text-sm text-fg">{t(`terms.cell-type.${cellType}`)}</span>
                                </div>
                            )}

                            {cellPerks.map(perk => {
                                if (!canRenderPerk(perk)) {
                                    return null;
                                }

                                const perkValue = selectedPerks[perk.name] ?? 0;
                                const canAdd = canAddPerk(perk);
                                const rarity =
                                    perkValue === 6 ? ItemRarity.Epic : perkValue === 3 ? ItemRarity.Uncommon : undefined;

                                return (
                                    <div
                                        className="flex items-stretch gap-1"
                                        key={perk.name}
                                    >
                                        <div className="flex min-w-0 flex-1 flex-col">
                                            <Tooltip content={<PerkTooltip count={perkValue} perk={perk} />}>
                                                <RarityCard
                                                    className={`w-full ${canAdd ? "" : "opacity-50"}`}
                                                    rarity={rarity}
                                                >
                                                    <button
                                                        className="w-full p-2 text-left disabled:cursor-not-allowed"
                                                        disabled={!canAdd}
                                                        onClick={() => onPerkClicked(perk)}
                                                        type="button"
                                                    >
                                                        <span className="text-sm text-fg">
                                                            {t(itemTranslationIdentifier(ItemType.Perk, perk.name, "name"))}
                                                            {perkValue > 0 ? ` +${perkValue}` : ""}
                                                        </span>
                                                        <span className="mt-1 block text-xs text-muted md:hidden">
                                                            {t(
                                                                itemTranslationIdentifier(
                                                                    ItemType.Perk,
                                                                    perk.name,
                                                                    "description",
                                                                ),
                                                            )}
                                                        </span>
                                                    </button>
                                                </RarityCard>
                                            </Tooltip>
                                        </div>

                                        {perk.name in selectedPerks ? (
                                            <IconButton
                                                disabled={disabled}
                                                label={`Remove perk ${perk.name}`}
                                                onClick={() =>
                                                    setPerkValue({
                                                        perkName: perk.name,
                                                        value: Math.max(0, perkValue - 3),
                                                    })
                                                }
                                            >
                                                <Minus className="h-4 w-4" />
                                            </IconButton>
                                        ) : null}
                                    </div>
                                );
                            })}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default React.memo(FinderPerkPicker);
