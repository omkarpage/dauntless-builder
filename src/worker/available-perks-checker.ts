import { findBuilds, FinderItemDataOptions } from "@/data/find-builds";
import type { AssignedPerkValue } from "@/state/finder";
import type { WeaponType } from "@/data/Weapon";

interface AvailablePerksRequest {
    weaponType: WeaponType | null;
    requestedPerks: AssignedPerkValue;
    perksToAdd: string[];
    options: FinderItemDataOptions;
}

const onMessage = (event: MessageEvent<AvailablePerksRequest>): void => {
    const { weaponType, requestedPerks, perksToAdd, options } = event.data;

    const result: { [perkName: string]: boolean } = {};

    for (const perk of perksToAdd) {
        const requestedPerkValue = perk in requestedPerks ? requestedPerks[perk] + 3 : 3;
        const newRequestedPerks = { ...requestedPerks, [perk]: requestedPerkValue };

        result[perk] = findBuilds(weaponType, newRequestedPerks, 1, options).length > 0;
    }

    self.postMessage(result);
    self.close();
};

self.addEventListener("message", onMessage, false);