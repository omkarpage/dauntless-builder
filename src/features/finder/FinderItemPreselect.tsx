import { Armour, ArmourType } from "@/data/Armour";
import { ItemType } from "@/data/ItemType";
import { Weapon } from "@/data/Weapon";
import ItemSelectDialog, {
    filterByArmourType,
    filterByWeaponType,
    filterRemoveExotics,
    filterRemoveLegendaries,
    ItemSelectDialogFilter,
} from "@/features/shared/ItemSelectDialog";
import { MiniItemPicker } from "@/features/shared/ItemPicker";
import { useBuildFinder } from "@/state/finder";
import { Button, SectionTitle } from "@/ui/primitives";
import { X } from "lucide-react";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

const armourTypeByItemType: Partial<Record<ItemType, ArmourType>> = {
    [ItemType.Head]: ArmourType.Head,
    [ItemType.Torso]: ArmourType.Torso,
    [ItemType.Arms]: ArmourType.Arms,
    [ItemType.Legs]: ArmourType.Legs,
};

const FinderItemPreselect: React.FC = () => {
    const { t } = useTranslation();

    const weaponType = useBuildFinder(state => state.weaponType);
    const removeExotics = useBuildFinder(state => state.removeExotics);
    const removeLegendary = useBuildFinder(state => state.removeLegendary);
    const pickerWeapon = useBuildFinder(state => state.pickerWeapon);
    const pickerHead = useBuildFinder(state => state.pickerHead);
    const pickerTorso = useBuildFinder(state => state.pickerTorso);
    const pickerArms = useBuildFinder(state => state.pickerArms);
    const pickerLegs = useBuildFinder(state => state.pickerLegs);
    const setPicker = useBuildFinder(state => state.setPicker);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogItemType, setDialogItemType] = useState<ItemType>(ItemType.Weapon);
    const [dialogFilters, setDialogFilters] = useState<ItemSelectDialogFilter[]>([]);

    const pickers: { itemType: ItemType; item: Weapon | Armour | null }[] = [
        { itemType: ItemType.Weapon, item: pickerWeapon },
        { itemType: ItemType.Head, item: pickerHead },
        { itemType: ItemType.Torso, item: pickerTorso },
        { itemType: ItemType.Arms, item: pickerArms },
        { itemType: ItemType.Legs, item: pickerLegs },
    ];

    const openPicker = (itemType: ItemType) => {
        const filters: ItemSelectDialogFilter[] = [];

        if (itemType === ItemType.Weapon) {
            filters.push(filterByWeaponType(weaponType));
            if (removeLegendary) {
                filters.push(filterRemoveLegendaries());
            }
        } else {
            const armourType = armourTypeByItemType[itemType];
            if (armourType !== undefined) {
                filters.push(filterByArmourType(armourType));
            }
        }

        if (removeExotics) {
            filters.push(filterRemoveExotics());
        }

        setDialogFilters(filters);
        setDialogItemType(itemType);
        setDialogOpen(true);
    };

    return (
        <div className="flex flex-col gap-3">
            <SectionTitle
                actions={
                    <Button
                        onClick={() => pickers.forEach(({ itemType }) => setPicker(itemType, null))}
                        startIcon={<X className="h-4 w-4" />}
                    >
                        {t("pages.build-finder.clear-items")}
                    </Button>
                }
            >
                {t("pages.build-finder.preselect-title")}
            </SectionTitle>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {pickers.map(({ itemType, item }) => (
                    <MiniItemPicker
                        item={item}
                        itemType={itemType}
                        key={itemType}
                        onClear={() => setPicker(itemType, null)}
                        onSelect={() => openPicker(itemType)}
                    />
                ))}
            </div>

            <ItemSelectDialog
                disablePowerSurgeSelection
                itemType={dialogItemType}
                onClose={() => setDialogOpen(false)}
                onItemSelected={(item, itemType) => {
                    setPicker(itemType, item as Weapon | Armour | null);
                    setDialogOpen(false);
                }}
                open={dialogOpen}
                preDefinedFilters={dialogFilters}
                selectedName={pickers.find(picker => picker.itemType === dialogItemType)?.item?.name ?? null}
            />
        </div>
    );
};

export default React.memo(FinderItemPreselect);
