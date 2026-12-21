import { BuildModel } from "@/data/BuildModel";
import { CellType } from "@/data/Cell";
import { convertFindBuildResultsToBuildModel, FinderItemDataOptions, MatchingBuild, perks } from "@/data/find-builds";
import { Perk } from "@/data/Perks";
import { WeaponType } from "@/data/Weapon";
import { perkData } from "@/features/shared/PerkList";
import type { AssignedPerkValue } from "@/state/finder";
import AvailablePerksCheckerWorker from "@/worker/available-perks-checker.ts?worker";
import BuildFinderWorker from "@/worker/build-finder.ts?worker";

export type AvailablePerkCheckResult = { [perkName: string]: boolean };

export const searchBuilds = (
    weaponType: WeaponType | null,
    requestedPerks: AssignedPerkValue,
    maxBuilds: number,
    options: FinderItemDataOptions = {},
): Promise<BuildModel[]> => {
    const worker = new BuildFinderWorker();
    const { promise, resolve } = Promise.withResolvers<BuildModel[]>();

    worker.addEventListener("message", (event: MessageEvent<MatchingBuild[]>) => {
        resolve(convertFindBuildResultsToBuildModel(event.data));
    });

    worker.postMessage({ maxBuilds, options, requestedPerks, weaponType });

    return promise;
};

const checkAvailablePerks = (
    weaponType: WeaponType | null,
    requestedPerks: AssignedPerkValue,
    perksToAdd: string[],
    options: FinderItemDataOptions = {},
): Promise<AvailablePerkCheckResult> => {
    const worker = new AvailablePerksCheckerWorker();
    const { promise, resolve } = Promise.withResolvers<AvailablePerkCheckResult>();

    worker.addEventListener("message", (event: MessageEvent<AvailablePerkCheckResult>) => {
        resolve(event.data);
    });

    worker.postMessage({ options, perksToAdd, requestedPerks, weaponType });

    return promise;
};

const perkFitsInEmptyCellSlot = (build: BuildModel, perk: Perk): boolean => {
    const cellSlots = (cells: CellType | CellType[] | null | undefined): CellType[] => {
        if (cells === null || cells === undefined) {
            return [];
        }
        return Array.isArray(cells) ? cells : [cells];
    };

    const equipped: (string | null)[] = [
        build.weaponCell1,
        build.weaponCell2,
        build.headCell,
        build.torsoCell,
        build.armsCell,
        build.legsCell,
        build.lanternCell,
    ];
    const slots: (CellType | undefined)[] = [
        cellSlots(build.data.weapon?.cells)[0],
        cellSlots(build.data.weapon?.cells)[1],
        cellSlots(build.data.head?.cells)[0],
        cellSlots(build.data.torso?.cells)[0],
        cellSlots(build.data.arms?.cells)[0],
        cellSlots(build.data.legs?.cells)[0],
        cellSlots(build.data.lantern?.cells)[0],
    ];

    return slots.some((slot, index) => equipped[index] === null && (slot === CellType.Prismatic || perk.type === slot));
};

/**
 * Determines for every perk whether adding it to the current build requirements
 * still yields at least one build. Perks that cannot be answered from the
 * currently known builds are verified with a deep search in the available
 * perks worker.
 */
export const determineAvailablePerks = async (
    builds: BuildModel[],
    selectedPerks: AssignedPerkValue,
    finderOptions: FinderItemDataOptions,
    weaponType: WeaponType | null,
): Promise<AvailablePerkCheckResult> => {
    const totalPerkValue = Object.values(selectedPerks).reduce((sum, value) => sum + value, 0);
    const pickerSelectedCount = [
        finderOptions.pickerWeapon,
        finderOptions.pickerHead,
        finderOptions.pickerTorso,
        finderOptions.pickerArms,
        finderOptions.pickerLegs,
    ].filter(picker => !!picker).length;

    const canBeAdded = (perk: Perk): boolean | null => {
        if (pickerSelectedCount <= 3 && totalPerkValue <= 18) {
            return true;
        }

        const perkAvailableInGeneratedBuilds = builds.some(build => {
            const buildPerk = perkData(build).find(candidate => candidate.name === perk.name);

            if (!buildPerk) {
                return false;
            }

            if (perk.name in selectedPerks) {
                return buildPerk.count === selectedPerks[perk.name] + 3;
            }

            return true;
        });

        if (perkAvailableInGeneratedBuilds) {
            return true;
        }

        if (builds.some(build => perkFitsInEmptyCellSlot(build, perk))) {
            return true;
        }

        // no answer from the known builds, a deep search is required
        return null;
    };

    const result: AvailablePerkCheckResult = {};
    const deepSearchPerks: string[] = [];

    for (const perk of Object.values(perks).flat()) {
        const available = canBeAdded(perk);

        if (available === null) {
            deepSearchPerks.push(perk.name);
        } else {
            result[perk.name] = available;
        }
    }

    if (deepSearchPerks.length > 0) {
        Object.assign(result, await checkAvailablePerks(weaponType, selectedPerks, deepSearchPerks, finderOptions));
    }

    return result;
};
