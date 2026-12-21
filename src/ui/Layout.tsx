import { flagEmoji, getNativeLanguageName, isBetaLanguage, isCommunityLanguage, Language } from "@/i18n";
import { useConfiguration } from "@/state/configuration";
import { useFavorites } from "@/state/favorites";
import {
    BookMarked,
    ExternalLink,
    Github,
    Info,
    Languages,
    Menu,
    Moon,
    Search,
    Settings,
    Sparkles,
    Sun,
    X,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useLocation } from "react-router-dom";

import { discordServerUrl, githubUrl, xTwitterUrl } from "@/constants";
import { crowdinLink } from "@/constants";

interface NavItem {
    to: string;
    label: string;
    icon: React.ReactNode;
    disabled?: boolean;
}

const LanguageMenu: React.FC = () => {
    const { t } = useTranslation();
    const language = useConfiguration(state => state.language) ?? Language.English;
    const setLanguage = useConfiguration(state => state.setLanguage);

    return (
        <label className="tooltip-host relative flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm">
            <Languages className="h-4 w-4 text-muted" />
            <span className="flex items-center gap-1.5">
                <span aria-hidden>{flagEmoji(language)}</span>
                {getNativeLanguageName(language)}
            </span>
            <select
                aria-label={t("pages.settings.language")}
                className="absolute inset-0 cursor-pointer opacity-0"
                onChange={event => setLanguage(event.target.value as Language)}
                value={language}
            >
                {Object.values(Language).map(lang => (
                    <option key={lang} value={lang}>
                        {`${getNativeLanguageName(lang)}${isBetaLanguage(lang) ? " (beta)" : ""}${
                            isCommunityLanguage(lang) ? " (community)" : ""
                        }`}
                    </option>
                ))}
            </select>
        </label>
    );
};

const ThemeToggle: React.FC = () => {
    const lightModeEnabled = useConfiguration(state => state.lightModeEnabled);
    const setLightModeEnabled = useConfiguration(state => state.setLightModeEnabled);
    const { t } = useTranslation();

    return (
        <button
            aria-label={t("pages.settings.enable-light-mode")}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:text-fg"
            onClick={() => setLightModeEnabled(!lightModeEnabled)}
            type="button"
        >
            {lightModeEnabled ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
    );
};

const Layout: React.FC<React.PropsWithChildren> = ({ children }) => {
    const { t } = useTranslation();
    const location = useLocation();
    const lightModeEnabled = useConfiguration(state => state.lightModeEnabled);
    const devMode = useConfiguration(state => state.devMode);
    const favorites = useFavorites(state => state.favorites);
    const [drawerOpen, setDrawerOpen] = useState(false);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", !lightModeEnabled);
    }, [lightModeEnabled]);

    useEffect(() => {
        setDrawerOpen(false);
    }, [location.pathname]);

    const navItems: NavItem[] = [
        { icon: <Sparkles className="h-4 w-4" />, label: t("pages.home.title"), to: "/" },
        { icon: <Menu className="h-4 w-4 rotate-90" />, label: t("drawer.new-build"), to: "/b/new" },
        { icon: <Search className="h-4 w-4" />, label: t("drawer.build-finder"), to: "/b/finder" },
        { icon: <BookMarked className="h-4 w-4" />, label: t("drawer.meta-builds"), to: "/b/meta" },
        {
            disabled: favorites.length === 0,
            icon: <BookMarked className="h-4 w-4" />,
            label: t("drawer.my-builds"),
            to: "/favorites",
        },
    ];

    const renderNavItem = (item: NavItem, onDark: boolean) => (
        <NavLink
            className={({ isActive }) =>
                [
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive ? "bg-accent/15 text-accent" : onDark ? "text-fg hover:bg-raised" : "text-muted hover:bg-raised hover:text-fg",
                    item.disabled ? "pointer-events-none opacity-40" : "",
                ].join(" ")
            }
            key={item.to}
            to={item.to}
        >
            {item.icon}
            {item.label}
        </NavLink>
    );

    return (
        <div className="flex min-h-full flex-col">
            <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur">
                <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-3 px-4">
                    <Link className="flex items-center gap-2.5" to="/">
                        <img alt="" className="h-8 w-8 rounded-lg" src={`${import.meta.env.BASE_URL}assets/icon.png`} />
                        <span className="hidden text-base font-semibold tracking-tight sm:block">{t("app-name")}</span>
                    </Link>

                    <nav className="ml-2 hidden items-center gap-1 lg:flex">
                        {navItems.map(item => renderNavItem(item, true))}
                    </nav>

                    <div className="ml-auto flex items-center gap-2">
                        {devMode && (
                            <span className="rounded-md bg-error/15 px-2 py-1 text-xs font-semibold text-error">
                                DEV
                            </span>
                        )}
                        <div className="hidden sm:block">
                            <LanguageMenu />
                        </div>
                        <ThemeToggle />
                        <a
                            aria-label="GitHub"
                            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:text-fg sm:flex"
                            href={githubUrl}
                            rel="noreferrer"
                            target="_blank"
                        >
                            <Github className="h-4 w-4" />
                        </a>
                        <button
                            aria-label={"Menu"}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface lg:hidden"
                            onClick={() => setDrawerOpen(!drawerOpen)}
                            type="button"
                        >
                            {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                        </button>
                    </div>
                </div>
            </header>

            {drawerOpen && (
                <div className="fixed inset-0 z-30 lg:hidden">
                    <div
                        aria-hidden
                        className="absolute inset-0 bg-black/50"
                        onClick={() => setDrawerOpen(false)}
                    />
                    <nav className="absolute right-0 top-14 flex h-[calc(100%-3.5rem)] w-72 flex-col gap-1 overflow-y-auto border-l border-border bg-bg p-4 shadow-pop">
                        {navItems.map(item => renderNavItem(item, false))}
                        {renderNavItem({ icon: <Info className="h-4 w-4" />, label: t("drawer.about"), to: "/about" }, false)}
                        {renderNavItem(
                            { icon: <Settings className="h-4 w-4" />, label: t("drawer.settings"), to: "/settings" },
                            false,
                        )}

                        <div className="mt-4 sm:hidden">
                            <LanguageMenu />
                        </div>

                        <div className="mt-auto flex flex-col gap-1 border-t border-border pt-4">
                            {[
                                { href: githubUrl, label: "GitHub" },
                                { href: discordServerUrl, label: "Discord" },
                                { href: xTwitterUrl, label: "X / Twitter" },
                                { href: crowdinLink, label: t("pages.home.links.localize") },
                            ].map(link => (
                                <a
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-raised hover:text-fg"
                                    href={link.href}
                                    key={link.label}
                                    rel="noreferrer"
                                    target="_blank"
                                >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    {link.label}
                                </a>
                            ))}
                        </div>
                    </nav>
                </div>
            )}

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-8">{children}</main>

            <footer className="border-t border-border bg-surface">
                <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        Dauntless Builder - {t("pages.home.welcome-text")}
                    </p>
                    <div className="flex flex-wrap items-center gap-4">
                        <Link className="hover:text-fg" to="/about">
                            {t("drawer.about")}
                        </Link>
                        <Link className="hover:text-fg" to="/settings">
                            {t("drawer.settings")}
                        </Link>
                        <a className="hover:text-fg" href={githubUrl} rel="noreferrer" target="_blank">
                            GitHub
                        </a>
                        <a className="hover:text-fg" href={discordServerUrl} rel="noreferrer" target="_blank">
                            Discord
                        </a>
                    </div>
                </div>
            </footer>

            <Toaster
                position="bottom-center"
                toastOptions={{
                    style: {
                        background: "rgb(var(--raised))",
                        border: "1px solid rgb(var(--border))",
                        color: "rgb(var(--fg))",
                    },
                }}
            />
        </div>
    );
};

export default Layout;