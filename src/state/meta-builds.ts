import { WeaponType } from "@/data/Weapon";
import { create } from "zustand";

export interface MetaBuildsState {
    weaponType: WeaponType;
    buildCategoryIndex: number;
    showNote: boolean;
}

interface MetaBuildsActions {
    setMetaBuildsWeaponType: (weaponType: WeaponType) => void;
    setBuildCategoryIndex: (index: number) => void;
    removeNote: () => void;
}

export type MetaBuildsStore = MetaBuildsState & MetaBuildsActions;

export const useMetaBuilds = create<MetaBuildsStore>(set => ({
    weaponType: WeaponType.Sword,
    buildCategoryIndex: 0,
    showNote: true,

    setMetaBuildsWeaponType: (weaponType: WeaponType) => {
        set({ weaponType });
    },

    setBuildCategoryIndex: (buildCategoryIndex: number) => {
        set({ buildCategoryIndex });
    },

    removeNote: () => {
        set({ showNote: false });
    },
}));