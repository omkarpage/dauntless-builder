import { findBuilds } from "@/data/find-builds";
import { findWeaponByName, mapIdByName } from "@/data/BuildModel";
import { NamesMapType } from "@/data/NamesMap";
import { WeaponType } from "@/data/Weapon";
import { buildIdsDecode } from "@/utils/build-id";
import { beforeEach, describe, expect, it } from "vitest";

import { BuildFinderSelectionState, finderConfigString, useBuildFinder } from "./finder";

const resetFinder = (overrides: Partial<BuildFinderSelectionState> = {}): void => {
    useBuildFinder.setState({
        pickerArms: null,
        pickerHead: null,
        pickerLegs: null,
        pickerTorso: null,
        pickerWeapon: null,
        removeExotics: true,
        removeLegendary: true,
        selectedPerks: {},
        weaponType: WeaponType.Sword,
        ...overrides,
    });
};

describe("finder config string", () => {
    beforeEach(() => resetFinder());

    it("round-trips flags and perk selections", () => {
        resetFinder({
            removeExotics: false,
            removeLegendary: false,
            selectedPerks: { Evasion: 6, Overpower: 3 },
        });

        useBuildFinder.getState().applyFinderConfigString(finderConfigString(useBuildFinder.getState()));

        const decoded = useBuildFinder.getState();
        expect(decoded.removeExotics).toBe(false);
        expect(decoded.removeLegendary).toBe(false);
        expect(decoded.selectedPerks).toEqual({ Evasion: 6, Overpower: 3 });
    });

    it("round-trips item preselects", () => {
        const weapon = findWeaponByName("Cry of the Shrike");
        expect(weapon).not.toBeNull();

        resetFinder({ pickerWeapon: weapon });

        useBuildFinder.getState().applyFinderConfigString(finderConfigString(useBuildFinder.getState()));

        expect(useBuildFinder.getState().pickerWeapon?.name).toBe("Cry of the Shrike");
    });

    it("encodes +6 perks as two ids and +3 as one", () => {
        resetFinder({ selectedPerks: { Evasion: 6, Overpower: 3 } });

        // 8 config entries + 3 perk ids (Evasion x2, Overpower x1)
        expect(buildIdsDecode(finderConfigString(useBuildFinder.getState())).length).toBe(8 + 3);
    });

    it("resets to defaults on garbage input without throwing", () => {
        resetFinder({ selectedPerks: { Evasion: 6 } });

        expect(() => useBuildFinder.getState().applyFinderConfigString("nonsense")).not.toThrow();
        expect(useBuildFinder.getState().selectedPerks).toEqual({});
    });

    it("perk ids come from the shared names map", () => {
        expect(mapIdByName(NamesMapType.Perks, "Overpower")).toBeGreaterThan(0);
    });
});

describe("finder search", () => {
    it("finds builds for a simple perk request", () => {
        expect(findBuilds(WeaponType.Sword, { Overpower: 6 }, 10, {}).length).toBeGreaterThan(0);
    });
});