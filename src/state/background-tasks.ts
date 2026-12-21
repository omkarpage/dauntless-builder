import { BuildModel } from "@/data/BuildModel";
import { useConfiguration } from "@/state/configuration";
import { useFavorites } from "@/state/favorites";
import log from "@/utils/logger";

/**
 * One-shot migrations from the old dauntless-builder.com site and cleanup of
 * its legacy storage keys. Runs once on app start.
 */
export const runBackgroundMigrations = (): void => {
    if (typeof localStorage === "undefined") {
        return;
    }

    migrateLegacyFavorites();
    migrateLegacyDeveloperMode();
    migrateLegacyStateKey();

    ["__db_scriptversion", "__db_settings_theme", "__db_data", "__db_meta", "__db_map", "__db_lastupdate"].forEach(
        key => localStorage.removeItem(key),
    );
};

const migrateLegacyFavorites = (): void => {
    const legacy = localStorage.getItem("__db_favorites");

    if (!legacy) {
        return;
    }

    try {
        const favorites = JSON.parse(legacy) as { [buildId: string]: string };
        for (const [buildId, name] of Object.entries(favorites)) {
            if (!BuildModel.isValid(buildId)) {
                continue;
            }
            useFavorites.getState().addFavorite({ buildId, name });
        }
    } catch (error) {
        log.error("Could not migrate legacy favorites", { error });
    }

    localStorage.removeItem("__db_favorites");
};

const migrateLegacyDeveloperMode = (): void => {
    const legacy = localStorage.getItem("__db_developer_mode");

    if (legacy === "enabled") {
        useConfiguration.getState().setDevMode(true);
    }

    localStorage.removeItem("__db_developer_mode");
};

const migrateLegacyStateKey = (): void => {
    const legacy = localStorage.getItem("state");

    if (!legacy) {
        return;
    }

    try {
        const state = JSON.parse(legacy) as { [key: string]: unknown };
        for (const [key, value] of Object.entries(state)) {
            if (localStorage.getItem(`state::${key}`)) {
                continue;
            }
            localStorage.setItem(`state::${key}`, JSON.stringify(value));
        }
        localStorage.setItem("__state_old", legacy);
    } catch (error) {
        log.error("Could not migrate legacy state", { error });
    }

    localStorage.removeItem("state");
    window.location.reload();
};