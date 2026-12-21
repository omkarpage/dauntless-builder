import { BuildModel } from "@/data/BuildModel";
import { ItemType } from "@/data/ItemType";
import { Weapon } from "@/data/Weapon";
import { PerksText } from "@/features/shared/cards";
import ItemSelectDialog, {
    filterByElement,
    filterByWeaponType,
    filterRemoveBondWeapons,
    filterRemoveExotics,
} from "@/features/shared/ItemSelectDialog";
import { assetUrl } from "@/utils/asset-url";
import { itemTranslationIdentifier } from "@/utils/item-translation-identifier";
import { Swords } from "lucide-react";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

export interface BondWeaponPickerProps {
    build: BuildModel;
    onSelected: (weapon: Weapon | null) => void;
}

const BondWeaponPicker: React.FC<BondWeaponPickerProps> = ({ build, onSelected }) => {
    const { t } = useTranslation();
    const [dialogOpen, setDialogOpen] = useState(false);

    const parentWeapon = build.data.weapon;

    if (parentWeapon === null || !parentWeapon.bond) {
        return null;
    }

    const bondWeapon = build.data.bondWeapon;

    return (
        <>
            {bondWeapon === null ? (
                <button
                    className="card mb-2 flex w-full items-center gap-4 p-4 text-left transition-colors hover:border-accent/60"
                    onClick={() => setDialogOpen(true)}
                    type="button"
                >
                    <Swords className="h-16 w-16 text-muted" />
                    <div>
                        <div
                            className="mb-1 text-lg font-medium text-fg"
                            dangerouslySetInnerHTML={{
                                __html: t("pages.build.no-x-selected", { name: t("terms.bond-weapon") }),
                            }}
                        />
                        <div className="text-sm text-muted">{t("pages.build.click-here-to-select")}</div>
                    </div>
                </button>
            ) : (
                <button
                    className="card mb-2 flex w-full items-center gap-4 p-4 text-left transition-colors hover:border-accent/60"
                    onClick={() => setDialogOpen(true)}
                    type="button"
                >
                    <img
                        alt={t(itemTranslationIdentifier(ItemType.Weapon, bondWeapon.name, "name"))}
                        className="h-16 w-16 rounded-full"
                        height={64}
                        src={assetUrl(bondWeapon.icon ?? "/assets/noicon.png")}
                        width={64}
                    />
                    <div className="min-w-0 flex-1">
                        <div className="text-lg font-medium text-fg">
                            {t(itemTranslationIdentifier(ItemType.Weapon, bondWeapon.name, "name"))}
                        </div>
                        <div className="text-sm text-muted">
                            <PerksText
                                itemSurged={build.weaponSurged}
                                perks={bondWeapon.perks ?? []}
                            />
                        </div>
                    </div>
                </button>
            )}

            <ItemSelectDialog
                disablePowerSurgeSelection
                itemType={ItemType.Weapon}
                onItemSelected={item => {
                    onSelected(item === null ? null : (item as Weapon));
                    setDialogOpen(false);
                }}
                onClose={() => setDialogOpen(false)}
                open={dialogOpen}
                preDefinedFilters={[
                    filterByWeaponType(parentWeapon.type),
                    filterByElement(parentWeapon.bond.elemental),
                    filterRemoveBondWeapons(),
                    filterRemoveExotics(),
                ]}
            />
        </>
    );
};

export default BondWeaponPicker;
