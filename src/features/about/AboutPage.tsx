import { usePageMeta } from "@/hooks/page-meta";
import { crowdinLink, githubUrl, licenseUrl, originalRepositoryUrl } from "@/constants";
import LinkBox from "@/features/shared/LinkBox";
import contributorsJson from "@/json/contributors.json";
import dependenciesJson from "@/json/dependencies.json";
import translatorsJson from "@/json/translators.json";
import { SectionTitle } from "@/ui/primitives";
import { Github, Languages, Star, User } from "lucide-react";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

interface Contributor {
    login: string;
    avatar_url: string;
    html_url: string;
}

interface Translator {
    avatarUrl: string | null;
    proofreader: boolean;
    username: string;
}

interface Dependency {
    name: string;
    license: string;
    repository?: string;
}

const contributors: Contributor[] = contributorsJson;
const translators: Translator[] = translatorsJson;
const dependencies: Dependency[] = dependenciesJson;

// remove specific version from dependency list
const dependencyRegex = /(@?.*)@.*/g;

const PersonAvatar: React.FC<{ src: string | null }> = ({ src }) =>
    src !== null ? (
        <img
            alt=""
            className="h-16 w-16 shrink-0 rounded-full"
            loading="lazy"
            src={src}
        />
    ) : (
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-raised text-muted">
            <User className="h-8 w-8" />
        </span>
    );

const AboutPage: React.FC = () => {
    const { i18n, t } = useTranslation();

    usePageMeta({ title: t("pages.about.title") });

    const buildString = useMemo(
        () => new Date(__BUILD_TIME__).toLocaleString(i18n.language, { dateStyle: "full", timeStyle: "long" }),
        [i18n.language],
    );

    return (
        <div className="flex flex-col gap-6 pb-4">
            <h1 className="text-3xl font-bold text-fg">{t("pages.about.title")}</h1>

            <div className="flex flex-col gap-2">
                <LinkBox
                    translationKey="pages.about.main-text"
                    values={{ licenseUrl }}
                />
                <p className="text-sm text-muted">{t("pages.about.build-info", { buildString })}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <a
                    className="inline-flex h-10 select-none items-center gap-2 rounded-lg border border-border bg-raised px-4 text-sm font-medium text-fg transition-colors hover:border-accent/60"
                    href={githubUrl}
                    rel="noreferrer"
                    target="_blank"
                >
                    <Github className="h-4 w-4" />
                    {t("pages.about.source-code")}
                </a>
                <a
                    className="inline-flex h-10 select-none items-center gap-2 rounded-lg border border-border bg-raised px-4 text-sm font-medium text-fg transition-colors hover:border-accent/60"
                    href={originalRepositoryUrl}
                    rel="noreferrer"
                    target="_blank"
                >
                    <Star className="h-4 w-4" />
                    {t("misc.github-repository")}
                </a>
                <a
                    className="inline-flex h-10 select-none items-center gap-2 rounded-lg border border-border bg-raised px-4 text-sm font-medium text-fg transition-colors hover:border-accent/60"
                    href={crowdinLink}
                    rel="noreferrer"
                    target="_blank"
                >
                    <Languages className="h-4 w-4" />
                    {t("pages.home.links.localize")}
                </a>
            </div>

            <section>
                <SectionTitle>{t("pages.about.privacy")}</SectionTitle>
                <p className="text-sm leading-relaxed text-muted">{t("pages.about.privacy-text")}</p>
            </section>

            <section>
                <SectionTitle>{t("pages.about.assets")}</SectionTitle>
                <p className="text-sm leading-relaxed text-muted">{t("pages.about.assets-text")}</p>
            </section>

            <section>
                <SectionTitle>{t("pages.about.contributors")}</SectionTitle>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {contributors.map(contributor => (
                        <a
                            className="card flex items-center gap-4 p-4 transition-colors hover:border-accent/60"
                            href={contributor.html_url}
                            key={contributor.login}
                            rel="noreferrer"
                            target="_blank"
                        >
                            <PersonAvatar src={contributor.avatar_url} />
                            <span className="text-base font-semibold text-fg">{contributor.login}</span>
                        </a>
                    ))}
                </div>
            </section>

            <section>
                <SectionTitle>{t("pages.about.translators")}</SectionTitle>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {translators.map(translator => (
                        <a
                            className="card flex items-center gap-4 p-4 transition-colors hover:border-accent/60"
                            href={`https://crowdin.com/profile/${translator.username}`}
                            key={translator.username}
                            rel="noreferrer"
                            target="_blank"
                        >
                            <PersonAvatar src={translator.avatarUrl} />
                            <span className="text-base font-semibold text-fg">{translator.username}</span>
                        </a>
                    ))}
                </div>
            </section>

            <section>
                <SectionTitle>{t("pages.about.dependencies", { number: dependencies.length })}</SectionTitle>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {dependencies.map(dependency => {
                        const content = (
                            <>
                                <span className="text-sm font-medium text-fg">
                                    {dependency.name.replace(dependencyRegex, "$1")}
                                </span>
                                <span className="text-xs text-muted">{dependency.license}</span>
                            </>
                        );

                        return dependency.repository ? (
                            <a
                                className="card flex flex-col items-center gap-1 p-4 text-center transition-colors hover:border-accent/60"
                                href={dependency.repository}
                                key={dependency.name}
                                rel="noreferrer"
                                target="_blank"
                            >
                                {content}
                            </a>
                        ) : (
                            <div
                                className="card flex flex-col items-center gap-1 p-4 text-center"
                                key={dependency.name}
                            >
                                {content}
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
};

export default AboutPage;
