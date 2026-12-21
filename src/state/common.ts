export const stateIdent = (name: string): string => `state::${name}`;

export const readStoredJson = <T>(key: string, fallback: T): T => {
    if (typeof localStorage === "undefined") {
        return fallback;
    }
    try {
        const raw = localStorage.getItem(key);
        return raw ? ({ ...fallback, ...JSON.parse(raw) } as T) : fallback;
    } catch {
        return fallback;
    }
};

export const writeStoredJson = (key: string, value: unknown): void => {
    if (typeof localStorage === "undefined") {
        return;
    }
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // storage unavailable (private mode, quota) - state stays in memory
    }
};