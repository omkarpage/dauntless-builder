import { Armour } from "@/data/Armour";
import { findArmourByName, findWeaponByName, mapIdByName } from "@/data/BuildModel";
import { ItemType } from "@/data/ItemType";
import dauntlessBuilderNamesMap, { NamesMapType } from "@/data/NamesMap";
import { Weapon, WeaponType } from "@/data/Weapon";
import sortObjectByKeys from "@/utils/sort-object-by-keys";
import { create } from "zustand";

import { buildIdsDecode, buildIdsEncode } from "@/utils/build-id";

export interface AssignedPerkValue {
    [perkName: string]: number;
}

export interface AddPerkAction {
    perkName: string;
    value: number;
}

export interface BuildFinderSelectionState {
    weaponType: WeaponType;
    selectedPerks: AssignedPerkValue;
    removeExotics: boolean;
    removeLegendary: boolean;
    pickerWeapon: Weapon | null;
    pickerHead: Armour | null;
    pickerTorso: Armour | null;
    pickerArms: Armour | null;
    pickerLegs: Armour | null;
}

interface BuildFinderActions {
    setBuildFinderWeaponType: (weaponType: WeaponType) => void;
    setPicker: (itemType: ItemType, item: Weapon | Armour | null) => void;
    setPerkValue: (perkAction: AddPerkAction) => void;
    clearPerks: () => void;
    setRemoveExotics: (removeExotics: boolean) => void;
    setRemoveLegendary: (removeLegendary: boolean) => void;
    applyFinderConfigString: (config: string) => void;
}

export type BuildFinderStore = BuildFinderSelectionState & BuildFinderActions;

const initialState: BuildFinderSelectionState = {
    pickerArms: null,
    pickerHead: null,
    pickerLegs: null,
    pickerTorso: null,
    pickerWeapon: null,
    removeExotics: true,
    removeLegendary: true,
    selectedPerks: {},
    weaponType: WeaponType.Sword,
};

export const finderConfigString = (finder: BuildFinderSelectionState): string => {
    const perks: number[] = [];

    for (const [perkName, value] of Object.entries(finder.selectedPerks)) {
        const perkId = mapIdByName(NamesMapType.Perks, perkName);
        perks.push(perkId);
        if (value === 6) {
            perks.push(perkId);
        }
    }

    return buildIdsEncode([
        1,
        finder.removeExotics ? 1 : 0,
        finder.removeLegendary ? 1 : 0,
        finder.pickerWeapon !== null ? mapIdByName(NamesMapType.Weapon, finder.pickerWeapon.name) : 0,
        finder.pickerHead !== null ? mapIdByName(NamesMapType.Armour, finder.pickerHead.name) : 0,
        finder.pickerTorso !== null ? mapIdByName(NamesMapType.Armour, finder.pickerTorso.name) : 0,
        finder.pickerArms !== null ? mapIdByName(NamesMapType.Armour, finder.pickerArms.name) : 0,
        finder.pickerLegs !== null ? mapIdByName(NamesMapType.Armour, finder.pickerLegs.name) : 0,
        ...perks,
    ]);
};

export const useBuildFinder = create<BuildFinderStore>((set, get) => ({
    ...initialState,

    setBuildFinderWeaponType: (weaponType: WeaponType) => {
        set({ weaponType });
    },

    setPicker: (itemType: ItemType, item: Weapon | Armour | null) => {
        switch (itemType) {
            case ItemType.Weapon:
                set({ pickerWeapon: item as Weapon | null });
                break;
            case ItemType.Head:
                set({ pickerHead: item as Armour | null });
                break;
            case ItemType.Torso:
                set({ pickerTorso: item as Armour | null });
                break;
            case ItemType.Arms:
                set({ pickerArms: item as Armour | null });
                break;
            case ItemType.Legs:
                set({ pickerLegs: item as Armour | null });
                break;
        }
    },

    setPerkValue: (perkAction: AddPerkAction) => {
        let selectedPerks = { ...get().selectedPerks };

        selectedPerks[perkAction.perkName] = Math.max(Math.min(perkAction.value, 6), 0);

        if (perkAction.value === 0) {
            delete selectedPerks[perkAction.perkName];
        }

        selectedPerks = sortObjectByKeys(selectedPerks);

        set({ selectedPerks });
    },

    clearPerks: () => {
        set({ selectedPerks: {} });
    },

    setRemoveExotics: (removeExotics: boolean) => {
        set({ removeExotics });
    },

    setRemoveLegendary: (removeLegendary: boolean) => {
        set({ removeLegendary });
    },

    applyFinderConfigString: (config: string) => {
        const numbers = buildIdsDecode(config);

        const removeExotics = numbers[1] === 1;
        const removeLegendary = numbers[2] === 1;

        const nameById = (type: NamesMapType, id: number): string | null => {
            if (!id || id <= 0) {
                return null;
            }
            return dauntlessBuilderNamesMap[type][String(id)] ?? null;
        };

        const findWeaponName = (id: number): Weapon | null => {
            const name = nameById(NamesMapType.Weapon, id);
            return name ? findWeaponByName(name) : null;
        };

        const findArmourName = (id: number): Armour | null => {
            const name = nameById(NamesMapType.Armour, id);
            return name ? findArmourByName(name) : null;
        };

        const selectedPerks: AssignedPerkValue = {};

        for (const perkId of numbers.slice(8)) {
            const perkName = nameById(NamesMapType.Perks, perkId);

            if (!perkName) {
                continue;
            }

            selectedPerks[perkName] = (selectedPerks[perkName] ?? 0) + 3;
        }

        set({
            ...initialState,
            removeExotics,
            removeLegendary,
            pickerWeapon: findWeaponName(numbers[3] ?? 0),
            pickerHead: findArmourName(numbers[4] ?? 0),
            pickerTorso: findArmourName(numbers[5] ?? 0),
            pickerArms: findArmourName(numbers[6] ?? 0),
            pickerLegs: findArmourName(numbers[7] ?? 0),
            selectedPerks: sortObjectByKeys(selectedPerks),
        });
    },
}));