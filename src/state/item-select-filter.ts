import { CellType } from "@/data/Cell";
import { ElementalType } from "@/data/ElementalType";
import { ItemType } from "@/data/ItemType";
import { WeaponType } from "@/data/Weapon";
import { create } from "zustand";

export interface GenericItemFilter {
    elementTypes: ElementalType[];
    perks: string[];
    cellSlots: CellType[];
}

export interface WeaponFilter extends GenericItemFilter {
    weaponTypes: WeaponType[];
}

export type ArmourFilter = GenericItemFilter;

export interface ItemSelectFilterState {
    [ItemType.Weapon]: WeaponFilter;
    [ItemType.Head]: ArmourFilter;
    [ItemType.Torso]: ArmourFilter;
    [ItemType.Arms]: ArmourFilter;
    [ItemType.Legs]: ArmourFilter;
}

type FilterKey = ItemType.Weapon | ItemType.Head | ItemType.Torso | ItemType.Arms | ItemType.Legs;

interface ItemSelectFilterActions {
    setWeaponTypeFilter: (weaponTypes: WeaponType[]) => void;
    setCellSlotsFilter: (itemType: FilterKey, cellSlots: CellType[]) => void;
    setElementFilter: (itemType: FilterKey, elementTypes: ElementalType[]) => void;
    setPerkFilter: (itemType: FilterKey, perks: string[]) => void;
    resetFilter: () => void;
}

export type ItemSelectFilterStore = ItemSelectFilterState & ItemSelectFilterActions;

const weaponFilterState = (): WeaponFilter => ({
    cellSlots: [],
    elementTypes: [],
    perks: [],
    weaponTypes: [],
});

const armourFilterState = (): ArmourFilter => ({
    cellSlots: [],
    elementTypes: [],
    perks: [],
});

const initialState = (): ItemSelectFilterState => ({
    [ItemType.Weapon]: weaponFilterState(),
    [ItemType.Head]: armourFilterState(),
    [ItemType.Torso]: armourFilterState(),
    [ItemType.Arms]: armourFilterState(),
    [ItemType.Legs]: armourFilterState(),
});

export const useItemSelectFilter = create<ItemSelectFilterStore>((set, get) => ({
    ...initialState(),

    setWeaponTypeFilter: (weaponTypes: WeaponType[]) => {
        set({ [ItemType.Weapon]: { ...get()[ItemType.Weapon], weaponTypes } });
    },

    setCellSlotsFilter: (itemType: FilterKey, cellSlots: CellType[]) => {
        if (!(itemType in get())) {
            return;
        }
        set({ [itemType]: { ...get()[itemType], cellSlots } });
    },

    setElementFilter: (itemType: FilterKey, elementTypes: ElementalType[]) => {
        if (!(itemType in get())) {
            return;
        }
        set({ [itemType]: { ...get()[itemType], elementTypes } });
    },

    setPerkFilter: (itemType: FilterKey, perks: string[]) => {
        if (!(itemType in get())) {
            return;
        }
        set({ [itemType]: { ...get()[itemType], perks } });
    },

    // only resets the weapon filter, armour filters are kept
    resetFilter: () => {
        set({ [ItemType.Weapon]: weaponFilterState() });
    },
}));

export const filterCount = (state: ItemSelectFilterState): number =>
    Object.values(state)
        .map(itemTypeFilters =>
            Object.values(itemTypeFilters)
                .map(filters => (Array.isArray(filters) ? filters.length : filters !== null ? 1 : 0))
                .reduce((prev, cur) => prev + cur, 0),
        )
        .reduce((prev, cur) => prev + cur, 0);