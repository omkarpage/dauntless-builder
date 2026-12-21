import { discordServerUrl, xTwitterUrl } from "@/constants";
import { useConfiguration } from "@/state/configuration";
import { useFavorites } from "@/state/favorites";
import {
    BookMarked,
    ExternalLink,
    Info,
    Menu,
    Search,
    Settings,
    X,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { NavLink, useLocation } from "react-router-dom";

import { crowdinLink } from "@/constants";

interface NavItem {
    to: string;
    label: string;
    icon: React.ReactNode;
    disabled?: boolean;
}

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
                    <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                        {navItems.map(item => renderNavItem(item, true))}
                    </nav>

                    <div className="ml-auto flex items-center gap-2">
                        {devMode && (
                            <span className="rounded-md bg-error/15 px-2 py-1 text-xs font-semibold text-error">
                                DEV
                            </span>
                        )}
                        <button
                            aria-label="Menu"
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

                        <div className="mt-auto flex flex-col gap-1 border-t border-border pt-4">
                            {[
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