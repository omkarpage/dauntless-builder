import Layout from "@/ui/Layout";
import React, { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { runBackgroundMigrations } from "@/state/background-tasks";

import AboutPage from "@/features/about/AboutPage";
import BuildPage from "@/features/build/BuildPage";
import NewBuildPage from "@/features/build/NewBuildPage";
import BuildFinderPage from "@/features/finder/BuildFinderPage";
import FavoritesPage from "@/features/favorites/FavoritesPage";
import HomePage from "@/features/home/HomePage";
import NotFoundPage from "@/features/misc/NotFoundPage";
import MetaBuildsPage from "@/features/meta/MetaBuildsPage";
import SettingsPage from "@/features/settings/SettingsPage";

const App: React.FC = () => {
    useEffect(() => {
        runBackgroundMigrations();
    }, []);

    return (
        <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Layout>
            <Routes>
                <Route element={<HomePage />} path="/" />
                <Route element={<Navigate replace to="/b/new" />} path="/b" />
                <Route element={<NewBuildPage />} path="/b/new" />
                <Route element={<BuildFinderPage />} path="/b/finder">
                    <Route element={<BuildFinderPage />} path=":weaponType">
                        <Route element={<BuildFinderPage />} path=":finderConfig" />
                    </Route>
                </Route>
                <Route element={<MetaBuildsPage />} path="/b/meta">
                    <Route element={<MetaBuildsPage />} path=":weaponType">
                        <Route element={<MetaBuildsPage />} path=":category" />
                    </Route>
                </Route>
                <Route element={<BuildPage />} path="/b/:buildId" />
                <Route element={<FavoritesPage />} path="/favorites" />
                <Route element={<AboutPage />} path="/about" />
                <Route element={<SettingsPage />} path="/settings" />
                <Route element={<NotFoundPage />} path="*" />
            </Routes>
            </Layout>
        </BrowserRouter>
    );
};

export default App;