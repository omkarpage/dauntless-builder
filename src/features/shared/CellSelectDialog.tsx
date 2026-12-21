import { findPerkByName, doesCellFitIntoSlot } from "@/data/BuildModel";
import { Cell, CellType } from "@/data/Cell";
import dauntlessBuilderData from "@/data/Data";
import { ItemRarity } from "@/data/ItemRarity";
import { ItemType, itemTypeLocalizationIdentifier } from "@/data/ItemType";
import { rarityBgClass } from "@/features/shared/cards";
import Dialog from "@/ui/Dialog";
import { Button } from "@/ui/primitives";
import { SearchInput } from "@/ui/inputs";
import { assetUrl } from "@/utils/asset-url";
import { itemTranslationIdentifier } from "@/utils/item-translation-identifier";
import { matchesSearchIn } from "@/utils/search";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

export interface CellSelectDialogProps {
    open: boolean;
    onClose: () => void;
    cellSlot: CellType | null;
    selected: string | null;
    onSelect: (variantName: string | null) => void;
}

const perkPreviewByCell = (cell: Cell): string | null => {
    const variantNames = Object.keys(cell.variants);
    const variantName = variantNames[variantNames.length - 1];
    const perkName = Object.keys(cell.variants[variantName].perks)[0];
    return findPerkByName(perkName)?.name ?? null;
};

const CellSelectDialog: React.FC<CellSelectDialogProps> = ({ open, onClose, cellSlot, selected, onSelect }) => {
    const { t } = useTranslation();
    const [searchValue, setSearchValue] = useState("");

    const fittingCells = useMemo(
        () =>
            Object.values(dauntlessBuilderData.cells)
                .map(cell => ({
                    cell,
                    variants: Object.keys(cell.variants).filter(variantName => doesCellFitIntoSlot(cellSlot, variantName)),
                }))
                .filter(entry => entry.variants.length > 0),
        [cellSlot],
    );

    const filteredCells = useMemo(
        () =>
            fittingCells.filter(({ cell }) =>
                matchesSearchIn(searchValue, [cell.name, t(itemTranslationIdentifier(ItemType.Cell, cell.name, "name"))]),
            ),
        [fittingCells, searchValue, t],
    );

    const groupedBySlot = useMemo(() => {
        const groups = new Map<CellType, typeof filteredCells>();
        for (const entry of filteredCells) {
            const group = groups.get(entry.cell.slot) ?? [];
            group.push(entry);
            groups.set(entry.cell.slot, group);
        }
        return [...groups.entries()];
    }, [filteredCells]);

    useEffect(() => {
        setSearchValue("");
    }, [open]);

    return (
        <Dialog
            maxWidth="md"
            onClose={onClose}
            open={open}
            title={t("components.item-select-dialog.select-text", {
                name: t(itemTypeLocalizationIdentifier(ItemType.Cell)),
            })}
            footer={
                <>
                    <div className="flex-1" />
                    <Button
                        onClick={() => onSelect(null)}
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

            {groupedBySlot.map(([slot, entries]) => (
                <div
                    className="mb-4"
                    key={slot}
                >
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-muted">
                        <img
                            alt={slot}
                            className="h-4 w-4 invert dark:invert-0"
                            height={16}
                            src={assetUrl(`/assets/icons/perks/${slot}.png`)}
                            width={16}
                        />
                        {t(`terms.cell-type.${slot}`)}
                    </div>

                    {entries.map(({ cell, variants }) => {
                        const perkName = perkPreviewByCell(cell);
                        return (
                            <div
                                className="card content-auto mb-2 flex flex-wrap items-center gap-4 p-4"
                                key={cell.name}
                            >
                                <img
                                    alt={cell.slot}
                                    className="h-16 w-16 rounded-full invert dark:invert-0"
                                    height={64}
                                    src={assetUrl(`/assets/icons/perks/${cell.slot}.png`)}
                                    width={64}
                                />

                                <div className="min-w-0 flex-1">
                                    <div className="font-medium text-fg">
                                        {t(itemTranslationIdentifier(ItemType.Cell, cell.name, "name"))}
                                    </div>
                                    {perkName ? (
                                        <div className="text-sm text-muted">
                                            {t(itemTranslationIdentifier(ItemType.Perk, perkName, "description"))}
                                        </div>
                                    ) : null}
                                </div>

                                <div className="flex items-center gap-2">
                                    {variants.map(variantName => {
                                        const variantIndex = Object.keys(cell.variants).indexOf(variantName);
                                        const rarity = cell.variants[variantName].rarity ?? ItemRarity.Uncommon;
                                        return (
                                            <button
                                                className={`h-10 w-10 rounded-full text-sm font-medium text-white transition-opacity hover:opacity-90
                                                    ${rarityBgClass[rarity]} ${selected === variantName ? "ring-2 ring-accent ring-offset-2 ring-offset-surface" : ""}`}
                                                key={variantName}
                                                onClick={() => onSelect(variantName)}
                                                title={variantName}
                                                type="button"
                                            >
                                                {`+${variantIndex + 1}`}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ))}

            {filteredCells.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted">No matching items.</div>
            ) : null}
        </Dialog>
    );
};

export default CellSelectDialog;
