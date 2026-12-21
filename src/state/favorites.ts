import { readStoredJson, stateIdent, writeStoredJson } from "@/state/common";
import { create } from "zustand";

export interface Favorite {
    name: string;
    buildId: string;
}

export interface FavoritesState {
    favorites: Favorite[];
}

interface FavoritesActions {
    addFavorite: (favorite: Favorite) => void;
    removeFavoriteByBuildId: (buildId: string) => void;
    updateFavorite: (favorite: Favorite) => void;
    moveUpByBuildId: (buildId: string) => void;
    moveDownByBuildId: (buildId: string) => void;
}

export type FavoritesStore = FavoritesState & FavoritesActions;

export const storageKey = stateIdent("favorites");

const persist = (favorites: Favorite[]): void => {
    writeStoredJson(storageKey, { favorites });
};

const initial = readStoredJson<FavoritesState>(storageKey, { favorites: [] });

export const isBuildInFavorites = (favorites: Favorite[], buildId: string): boolean =>
    favorites.some(favorite => favorite.buildId === buildId);

const moveBy = (favorites: Favorite[], buildId: string, offset: number): Favorite[] => {
    const index = favorites.findIndex(favorite => favorite.buildId === buildId);
    const target = index + offset;
    if (index < 0 || target < 0 || target >= favorites.length) {
        return favorites;
    }
    const next = [...favorites];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
};

export const useFavorites = create<FavoritesStore>((set, get) => ({
    ...initial,

    addFavorite: (favorite: Favorite) => {
        const favorites = [...get().favorites, favorite];
        set({ favorites });
        persist(favorites);
    },

    removeFavoriteByBuildId: (buildId: string) => {
        const favorites = get().favorites.filter(favorite => favorite.buildId !== buildId);
        set({ favorites });
        persist(favorites);
    },

    updateFavorite: (favorite: Favorite) => {
        const favorites = get().favorites.map(existing =>
            existing.buildId === favorite.buildId ? favorite : existing,
        );
        set({ favorites });
        persist(favorites);
    },

    moveUpByBuildId: (buildId: string) => {
        const favorites = moveBy(get().favorites, buildId, -1);
        set({ favorites });
        persist(favorites);
    },

    moveDownByBuildId: (buildId: string) => {
        const favorites = moveBy(get().favorites, buildId, 1);
        set({ favorites });
        persist(favorites);
    },
}));