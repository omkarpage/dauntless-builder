import BuildCard from "@/features/shared/BuildCard";
import LinkBox from "@/features/shared/LinkBox";
import { crowdinLink, discordServerUrl, githubUrl } from "@/constants";
import { usePageMeta } from "@/hooks/page-meta";
import { useConfiguration } from "@/state/configuration";
import { useFavorites } from "@/state/favorites";
import { SectionTitle } from "@/ui/primitives";
import { Github, Languages, MessageCircle } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

const numberOfBuilds = 5;

const testBuilds = [
    "0VfrT2mCZCkBHjhjcjUaTVTvETbC8zH0RToCggUAVtVCRtjot6CndsmfxXTe",
    "LWfOTy0uzCzTdTZTvTQT5TzpIMCrbUgWcdCeyCngHMCKtBRt2CZKFkfzgsw",
    "Brf8TNQi3C1yfjqUViOhjIWOsJaFkCdBU71SVC6KFgtJCL8UjxtOCjwuEu2Oc3",
    "EQfPT2fNC0VFQ5frFgu6T5ToeIJC3EIOkfoC03SZrTbCmZHBquBCj0sLSonUE",
];

const linkButtonClasses = `inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-raised px-4
    text-sm font-medium text-fg transition-colors hover:border-accent/60`;

const HomePage: React.FC = () => {
    const { t } = useTranslation();

    const devMode = useConfiguration(state => state.devMode);
    const favorites = useFavorites(state => state.favorites);

    usePageMeta({ title: t("pages.home.title") });

    return (
        <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
                <div className="space-y-3">
                    <h1 className="text-3xl font-bold text-fg">{t("pages.home.welcome-title")}</h1>
                    <p className="text-muted">{t("pages.home.welcome-text")}</p>
                </div>

                <section>
                    <SectionTitle>{t("pages.home.localization-title")}</SectionTitle>
                    <p className="text-sm text-muted">{t("pages.home.localization-text")}</p>
                </section>

                <section>
                    <SectionTitle>{t("pages.home.contributing-title")}</SectionTitle>
                    <LinkBox
                        translationKey="pages.home.contributing-text"
                        values={{ githubUrl }}
                    />
                </section>

                <section>
                    <SectionTitle>{t("pages.home.links-title")}</SectionTitle>
                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            className={linkButtonClasses}
                            href={githubUrl}
                            rel="noreferrer"
                            target="_blank"
                        >
                            <Github className="h-4 w-4" />
                            {t("pages.home.links.github")}
                        </a>
                        <a
                            className={linkButtonClasses}
                            href={discordServerUrl}
                            rel="noreferrer"
                            target="_blank"
                        >
                            <MessageCircle className="h-4 w-4" />
                            {t("pages.home.links.discord")}
                        </a>
                        <a
                            className={linkButtonClasses}
                            href={crowdinLink}
                            rel="noreferrer"
                            target="_blank"
                        >
                            <Languages className="h-4 w-4" />
                            {t("pages.home.links.localize")}
                        </a>
                    </div>
                </section>
            </div>

            <aside className="space-y-6">
                {favorites.length > 0 ? (
                    <section>
                        <SectionTitle>{t("pages.favorites.title")}</SectionTitle>
                        <div className="space-y-2">
                            {favorites.slice(0, numberOfBuilds).map(favorite => (
                                <BuildCard
                                    buildId={favorite.buildId}
                                    key={favorite.buildId}
                                    miniMode
                                    title={favorite.name}
                                />
                            ))}
                        </div>
                    </section>
                ) : null}

                {devMode ? (
                    <section>
                        <SectionTitle>{t("pages.home.test-builds")}</SectionTitle>
                        <div className="space-y-2">
                            {testBuilds.map((buildId, index) => (
                                <BuildCard
                                    buildId={buildId}
                                    key={buildId}
                                    miniMode
                                    title={`Test Build #${index + 1}: {{omnicellName}} / {{weaponName}}`}
                                />
                            ))}
                        </div>
                    </section>
                ) : null}
            </aside>
        </div>
    );
};

export default HomePage;
