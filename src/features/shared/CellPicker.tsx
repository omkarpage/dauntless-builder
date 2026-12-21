import { findCellByVariantName } from "@/data/BuildModel";
import { CellType } from "@/data/Cell";
import { ItemRarity } from "@/data/ItemRarity";
import { ItemType } from "@/data/ItemType";
import { rarityBgClass } from "@/features/shared/cards";
import CellSelectDialog from "@/features/shared/CellSelectDialog";
import { assetUrl } from "@/utils/asset-url";
import { itemTranslationIdentifier } from "@/utils/item-translation-identifier";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

export interface CellPickerProps {
    cellSlot: CellType | null;
    selected: string | null;
    onSelect: (variantName: string | null) => void;
    label?: string;
}

const CellPicker: React.FC<CellPickerProps> = ({ cellSlot, selected, onSelect, label }) => {
    const { t } = useTranslation();
    const [dialogOpen, setDialogOpen] = useState(false);

    const cell = selected !== null ? findCellByVariantName(selected) : null;
    const variantIndex = cell !== null && selected !== null ? Object.keys(cell.variants).indexOf(selected) : -1;
    const rarity = cell !== null && selected !== null ? cell.variants[selected].rarity : ItemRarity.Uncommon;

    return (
        <>
            <button
                className="card flex w-32 select-none flex-col items-center gap-1 p-3 text-center transition-colors hover:border-accent/60"
                onClick={() => setDialogOpen(true)}
                type="button"
            >
                {label ? <span className="text-xs text-muted">{label}</span> : null}
                <img
                    alt={cell?.slot ?? cellSlot ?? ""}
                    className={`h-16 w-16 rounded-full
                        ${cell !== null && selected !== null ? `p-1 ${rarityBgClass[rarity]}` : "invert dark:invert-0"}`}
                    height={64}
                    src={assetUrl(`/assets/icons/perks/${cell?.slot ?? cellSlot}.png`)}
                    width={64}
                />
                {cell !== null && selected !== null ? (
                    <span className="text-xs text-fg">
                        {t(itemTranslationIdentifier(ItemType.Cell, cell.name, "variants", variantIndex.toString()))}
                    </span>
                ) : null}
            </button>

            <CellSelectDialog
                cellSlot={cellSlot}
                onClose={() => setDialogOpen(false)}
                onSelect={variantName => {
                    onSelect(variantName);
                    setDialogOpen(false);
                }}
                open={dialogOpen}
                selected={selected}
            />
        </>
    );
};

export default CellPicker;
