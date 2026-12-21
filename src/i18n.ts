import crowdinStats from "@json/crowdin-stats.json";
import { stateIdent } from "@/state/common";
import log from "@/utils/logger";
import i18n, { CallbackError } from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import resourcesToBackend from "i18next-resources-to-backend";
import { initReactI18next } from "react-i18next";
import { match } from "ts-pattern";

export enum Language {
    English = "en",
    German = "de",
    Hungarian = "hu",
    Japanese = "ja",
    French = "fr",
    Spanish = "es",
    Italian = "it",
    Portuguese = "pt",
    Russian = "ru",
    Turkish = "tr",
    Czech = "cs",
    Arabic = "ar",
}

const nativeLanguageNames: Record<Language, string> = {
    [Language.English]: "English",
    [Language.German]: "Deutsch",
    [Language.Hungarian]: "magyar nyelv",
    [Language.Japanese]: "日本語",
    [Language.French]: "Français",
    [Language.Spanish]: "Español",
    [Language.Italian]: "Italiano",
    [Language.Portuguese]: "Português",
    [Language.Russian]: "русский",
    [Language.Turkish]: "Türkçe",
    [Language.Czech]: "čeština",
    [Language.Arabic]: "العربية",
};

// languages that aren't officially supported by Dauntless
const communityLanguages = [Language.Hungarian, Language.Turkish, Language.Czech, Language.Arabic];
const rtlLanguages = [Language.Arabic];

const betaThreshold = 95;

export const currentLanguage = (): Language => i18n.languages[0] as Language;

export const getNativeLanguageName = (lang: Language): string | null => nativeLanguageNames[lang] ?? null;

export const isBetaLanguage = (lang: Language): boolean => {
    if (lang === Language.English) {
        return false;
    }

    if (!(lang in crowdinStats.progress)) {
        return true;
    }

    return crowdinStats.progress[lang] < betaThreshold;
};

export const isCommunityLanguage = (lang: Language): boolean => communityLanguages.indexOf(lang) > -1;
export const isRtlLanguage = (lang: Language): boolean => rtlLanguages.indexOf(lang) > -1;

export const flagCode = (lang: Language): string =>
    match(lang)
        .with(Language.English, () => "us")
        .with(Language.German, () => "de")
        .with(Language.Hungarian, () => "hu")
        .with(Language.Japanese, () => "jp")
        .with(Language.French, () => "fr")
        .with(Language.Spanish, () => "es")
        .with(Language.Italian, () => "it")
        .with(Language.Portuguese, () => "br")
        .with(Language.Russian, () => "ru")
        .with(Language.Turkish, () => "tr")
        .with(Language.Czech, () => "cz")
        .with(Language.Arabic, () => "sa") // no flag for MSA so SA is used
        .otherwise(() => "x");

export const flagEmoji = (lang: Language): string => {
    const code = flagCode(lang);
    if (code.length !== 2 || code === "x") {
        return "🏳️";
    }
    return String.fromCodePoint(...[...code.toUpperCase()].map(char => 0x1f1a5 + char.charCodeAt(0)));
};

export const ttry = (tryIdent: string, elseIdent: string): string => {
    if (i18n.exists(tryIdent)) {
        return i18n.t(tryIdent);
    }
    return i18n.t(elseIdent);
};

const detector = new LanguageDetector();

detector.addDetector({
    lookup: () => {
        if (typeof localStorage === "undefined") {
            return undefined;
        }
        try {
            const configuration = JSON.parse(localStorage.getItem(stateIdent("configuration")) ?? "{}");
            return configuration.language;
        } catch {
            return undefined;
        }
    },
    name: "storedState",
});

detector.addDetector({
    lookup: () => {
        // get parameters to overwrite languages
        //      * lang:         For testing
        //      * fb_locale:    Used by facebook for embeds
        if (typeof window === "undefined") {
            return undefined;
        }

        const paramNames = ["lang", "fb_locale"];
        const urlParams = new URLSearchParams(window.location.search);

        for (const paramName of paramNames) {
            const value = urlParams.get(paramName);

            if (!value) {
                continue;
            }

            const lang = value.substring(0, 2);
            const hasLanguage = Object.values(Language).indexOf(lang as Language) > -1;

            if (!hasLanguage) {
                continue;
            }

            return lang;
        }

        return undefined;
    },
    name: "queryParams",
});

const dynamicallyImportLanguageFiles = resourcesToBackend(async (language, _namespace, callback) => {
    try {
        const [websiteData, itemData] = await Promise.all([
            import(`@json/i18n/${language}/${language}.json`),
            import(`@json/i18n/${language}/items.${language}.json`),
        ]);

        callback(null, { ...websiteData.default, ...itemData.default });
    } catch (err) {
        log.error("Error while loading translation files", { err });
        callback(err as CallbackError, null);
    }
});

i18n.use(dynamicallyImportLanguageFiles)
    .use(initReactI18next)
    .use(detector)
    .init({
        debug: import.meta.env.DEV,
        detection: {
            caches: [],
            order: ["queryParams", "storedState", "navigator"],
        },
        fallbackLng: Language.English,
        interpolation: {
            escapeValue: false,
        },
        load: "languageOnly",
        returnNull: false,
    });

export default i18n;