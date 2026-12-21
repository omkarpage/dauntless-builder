import dauntlessBuilderData from "@/data/Data";
import { usePageMeta } from "@/hooks/page-meta";
import {
    currentLanguage,
    getNativeLanguageName,
    isBetaLanguage,
    isCommunityLanguage,
    Language,
} from "@/i18n";
import { useConfiguration } from "@/state/configuration";
import { Checkbox, Select } from "@/ui/inputs";
import { Card, Chip, SectionTitle } from "@/ui/primitives";
import { downloadJsonObject } from "@/utils/download-json";
import log, { Logger } from "@/utils/logger";
import { exportState, persistState } from "@/utils/state";
import { Code, Database, Download, Languages, ScrollText, Search, Sun, Upload, Users } from "lucide-react";
import React, { ReactNode } from "react";
import { useTranslation } from "react-i18next";

interface SettingsRowProps {
    icon: ReactNode;
    label: string;
    children?: ReactNode;
}

const SettingsRow: React.FC<SettingsRowProps> = ({ icon, label, children }) => (
    <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
            <span className="text-muted">{icon}</span>
            <span className="text-sm font-medium text-fg">{label}</span>
        </div>
        {children ? <div className="w-full sm:w-auto">{children}</div> : null}
    </div>
);

const SettingsPage: React.FC = () => {
    const { t } = useTranslation();

    usePageMeta({ title: t("pages.settings.title") });

    const devMode = useConfiguration(state => state.devMode);
    const language = useConfiguration(state => state.language);
    const lightModeEnabled = useConfiguration(state => state.lightModeEnabled);
    const finderPerkMatchingEnabled = useConfiguration(state => state.finderPerkMatchingEnabled);
    const setDevMode = useConfiguration(state => state.setDevMode);
    const setLanguage = useConfiguration(state => state.setLanguage);
    const setLightModeEnabled = useConfiguration(state => state.setLightModeEnabled);
    const setFinderPerkMatching = useConfiguration(state => state.setFinderPerkMatching);

    const activeLanguage = language ?? currentLanguage();

    const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;

        if (files === null || files.length !== 1) {
            log.error("Something went wrong while trying to upload files", { files });
            return;
        }

        const file = files[0];

        const reader = new FileReader();
        reader.onload = e => {
            const data = e.target?.result ?? null;

            if (data === null) {
                log.error("Could not read file", { file });
                return;
            }

            const match = /^data:(.*);base64,(.*)$/.exec(data.toString());

            if (match === null || match.length !== 3) {
                log.error("Could not parse file", { file });
                return;
            }

            const mimeType = match[1];

            if (mimeType !== "application/json") {
                log.error("Unknown file type", { file, mimeType });
                return;
            }

            const content = match[2];

            try {
                const state: object = JSON.parse(window.atob(content));
                persistState(state);
                window.location.reload();
            } catch (err) {
                log.error("Could not restore state", { err });
            }
        };
        reader.readAsDataURL(file);
    };

    const dataExport = downloadJsonObject(exportState(), "dauntless-builder-data-export");
    const logExport = downloadJsonObject(Logger.data(), "dauntless-builder-logs");

    return (
        <div className="flex flex-col gap-6 pb-4">
            <h1 className="text-3xl font-bold text-fg">{t("pages.settings.title")}</h1>

            <section>
                <SectionTitle>{t("pages.settings.general")}</SectionTitle>
                <Card className="divide-y divide-border px-4">
                    <SettingsRow
                        icon={<Languages className="h-5 w-5" />}
                        label={t("pages.settings.language")}
                    >
                        <div className="flex w-full flex-col gap-2 sm:w-80">
                            <Select
                                onChange={value => setLanguage(value as Language)}
                                options={Object.keys(Language).map(key => {
                                    const lang = Language[key as keyof typeof Language];
                                    const nativeName = getNativeLanguageName(lang);
                                    return {
                                        value: lang,
                                        label: `${nativeName !== null ? `${nativeName} (${key})` : key}${
                                            isBetaLanguage(lang) ? " (beta)" : ""
                                        }${isCommunityLanguage(lang) ? " (community)" : ""}`,
                                    };
                                })}
                                value={activeLanguage}
                            />
                            <div className="flex flex-wrap items-center gap-2">
                                {isBetaLanguage(activeLanguage) ? (
                                    <Chip
                                        label="Beta"
                                        tone="warning"
                                    />
                                ) : null}
                                {isCommunityLanguage(activeLanguage) ? (
                                    <span className="flex items-start gap-1.5 text-xs text-muted">
                                        <Users className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                        {t("pages.settings.community-language")}
                                    </span>
                                ) : null}
                            </div>
                        </div>
                    </SettingsRow>
                    <SettingsRow
                        icon={<Sun className="h-5 w-5" />}
                        label={t("pages.settings.enable-light-mode")}
                    >
                        <div className="flex justify-end">
                            <Checkbox
                                checked={lightModeEnabled}
                                label=""
                                onChange={setLightModeEnabled}
                            />
                        </div>
                    </SettingsRow>
                    <SettingsRow
                        icon={<Code className="h-5 w-5" />}
                        label={t("pages.settings.dev-mode-toggle")}
                    >
                        <div className="flex justify-end">
                            <Checkbox
                                checked={devMode}
                                disabled={import.meta.env.DEV}
                                label=""
                                onChange={setDevMode}
                            />
                        </div>
                    </SettingsRow>
                </Card>
            </section>

            <section>
                <SectionTitle>{t("pages.settings.finder-options")}</SectionTitle>
                <Card className="px-4">
                    <SettingsRow
                        icon={<Search className="h-5 w-5" />}
                        label={t("pages.build-finder.perk-matching-enabled")}
                    >
                        <div className="flex justify-end">
                            <Checkbox
                                checked={finderPerkMatchingEnabled}
                                label=""
                                onChange={setFinderPerkMatching}
                            />
                        </div>
                    </SettingsRow>
                </Card>
            </section>

            <section>
                <SectionTitle>{t("pages.settings.data")}</SectionTitle>
                <Card className="flex flex-col gap-4 p-4">
                    <p className="text-sm leading-relaxed text-muted">{t("pages.settings.data-text")}</p>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                        <label
                            className="inline-flex h-10 cursor-pointer select-none items-center gap-2 rounded-lg border border-border bg-raised px-4 text-sm font-medium text-fg transition-colors hover:border-accent/60"
                            htmlFor="data-import-input"
                        >
                            <Upload className="h-4 w-4" />
                            {t("pages.settings.data-import")}
                            <input
                                accept="application/json"
                                className="hidden"
                                id="data-import-input"
                                onChange={handleFileImport}
                                type="file"
                            />
                        </label>
                        <a
                            className="inline-flex h-10 select-none items-center gap-2 rounded-lg border border-border bg-raised px-4 text-sm font-medium text-fg transition-colors hover:border-accent/60"
                            download={dataExport.download}
                            href={dataExport.href}
                        >
                            <Download className="h-4 w-4" />
                            {t("pages.settings.data-export")}
                        </a>
                    </div>
                </Card>
            </section>

            <section>
                <SectionTitle>{t("pages.settings.misc")}</SectionTitle>
                <Card className="divide-y divide-border px-4">
                    <SettingsRow
                        icon={<ScrollText className="h-5 w-5" />}
                        label={t("pages.settings.export-logs")}
                    >
                        <div className="flex justify-end">
                            <a
                                aria-label={t("pages.settings.export-logs")}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-fg"
                                download={logExport.download}
                                href={logExport.href}
                                title={t("pages.settings.export-logs")}
                            >
                                <Download className="h-4 w-4" />
                            </a>
                        </div>
                    </SettingsRow>
                    <div className="flex items-center gap-3 py-4 first:pt-0 last:pb-0">
                        <span className="text-muted">
                            <Database className="h-5 w-5" />
                        </span>
                        <a
                            className="text-sm font-medium text-accent underline"
                            href={t("misc.patch-url", {
                                version: dauntlessBuilderData.misc.patchnotes_version_string,
                            })}
                            rel="noreferrer"
                            target="_blank"
                        >
                            {t("misc.dauntless-version", { version: dauntlessBuilderData.misc.dauntless_version })}
                        </a>
                    </div>
                </Card>
            </section>
        </div>
    );
};

export default SettingsPage;
