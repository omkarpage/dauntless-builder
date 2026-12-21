import i18n, { Language } from "@/i18n";
import { readStoredJson, stateIdent, writeStoredJson } from "@/state/common";
import { create } from "zustand";

export interface ConfigurationState {
    devMode: boolean;
    language?: Language;
    lightModeEnabled: boolean;
    finderPerkMatchingEnabled: boolean;
}

interface ConfigurationActions {
    setDevMode: (value: boolean) => void;
    setLanguage: (language: Language) => void;
    setLightModeEnabled: (value: boolean) => void;
    setFinderPerkMatching: (value: boolean) => void;
}

export type ConfigurationStore = ConfigurationState & ConfigurationActions;

const storageKey = stateIdent("configuration");

const defaults = (): ConfigurationState => ({
    devMode: import.meta.env.DEV,
    language: undefined,
    lightModeEnabled: false,
    finderPerkMatchingEnabled: true,
});

const persist = (state: ConfigurationState): void => {
    writeStoredJson(storageKey, {
        devMode: state.devMode,
        language: state.language,
        lightModeEnabled: state.lightModeEnabled,
        finderPerkMatchingEnabled: state.finderPerkMatchingEnabled,
    });
};

const initial = readStoredJson<ConfigurationState>(storageKey, defaults());

export const useConfiguration = create<ConfigurationStore>((set, get) => ({
    ...initial,

    setDevMode: (value: boolean) => {
        // development builds always have dev mode
        set({ devMode: import.meta.env.DEV || value });
        persist(get());
    },

    setLanguage: (language: Language) => {
        set({ language });
        persist(get());
        void i18n.changeLanguage(language);
    },

    setLightModeEnabled: (value: boolean) => {
        set({ lightModeEnabled: value });
        persist(get());
    },

    setFinderPerkMatching: (value: boolean) => {
        set({ finderPerkMatchingEnabled: value });
        persist(get());
    },
}));