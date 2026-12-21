import { findBuilds, FinderItemDataOptions, MatchingBuild } from "@/data/find-builds";
import type { AssignedPerkValue } from "@/state/finder";
import type { WeaponType } from "@/data/Weapon";

interface BuildFinderRequest {
    weaponType: WeaponType | null;
    requestedPerks: AssignedPerkValue | AssignedPerkValue[];
    maxBuilds: number;
    options: FinderItemDataOptions;
}

const onMessage = (event: MessageEvent<BuildFinderRequest>): void => {
    const { weaponType, requestedPerks, maxBuilds, options } = event.data;

    if (!Array.isArray(requestedPerks)) {
        self.postMessage(findBuilds(weaponType, requestedPerks, maxBuilds, options));
        self.close();
        return;
    }

    const result: MatchingBuild[][] = requestedPerks.map(perks => findBuilds(weaponType, perks, maxBuilds, options));

    self.postMessage(result);
    self.close();
};

self.addEventListener("message", onMessage, false);