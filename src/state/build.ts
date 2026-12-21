import { BuildModel, CURRENT_BUILD_ID, switchAroundWeaponCellsIfNecessary } from "@/data/BuildModel";
import { validateBuild } from "@/data/validate-build";
import { create } from "zustand";

export interface BuildState {
    build: string;
    lastEditedBuild: string | null;
}

export interface BuildUpdate {
    [field: string]: string | boolean | null;
}

interface BuildActions {
    setBuildId: (buildId: string) => void;
    clearBuild: () => void;
    updateBuild: (update: BuildUpdate) => void;
}

export type BuildStore = BuildState & BuildActions;

const stringFields = [
    "weaponName",
    "weaponPart1",
    "weaponPart2",
    "weaponPart3",
    "bondWeapon",
    "weaponCell1",
    "weaponCell2",
    "headName",
    "headCell",
    "torsoName",
    "torsoCell",
    "armsName",
    "armsCell",
    "legsName",
    "legsCell",
    "lantern",
    "lanternCell",
    "omnicell",
] as const;

const booleanFields = ["weaponSurged", "headSurged", "torsoSurged", "armsSurged", "legsSurged"] as const;

export const useBuild = create<BuildStore>(set => ({
    build: BuildModel.empty().serialize(),
    lastEditedBuild: null,

    setBuildId: (buildId: string) => {
        set({ build: buildId });
    },

    clearBuild: () => {
        set({ build: BuildModel.empty().serialize() });
    },

    updateBuild: (update: BuildUpdate) => {
        let build = BuildModel.deserialize(useBuild.getState().build);

        // set build id to current and reset flags when editing
        build.version = CURRENT_BUILD_ID;
        build.flags = 0;

        for (const key of Object.keys(update)) {
            if (!(key in build)) {
                continue;
            }
            const value = update[key];
            if ((stringFields as readonly string[]).includes(key)) {
                (build as unknown as Record<string, string | null>)[key] = value as string | null;
            } else if ((booleanFields as readonly string[]).includes(key)) {
                (build as unknown as Record<string, boolean>)[key] = value as boolean;
            }
        }

        build = switchAroundWeaponCellsIfNecessary(build);
        build = validateBuild(build);

        const buildId = build.serialize();
        set({ build: buildId, lastEditedBuild: buildId });
    },
}));