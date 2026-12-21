import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// GitHub Pages project site lives under /dauntless-builder/
const base = process.env.VITE_BASE ?? "/dauntless-builder/";

export default defineConfig({
    base,
    plugins: [
        react(),
        VitePWA({
            includeAssets: ["assets/icon.png", "robots.txt", "404.html"],
            manifest: {
                name: "Dauntless Builder",
                short_name: "Dauntless Builder",
                description: "Create and share Dauntless builds with your friends!",
                theme_color: "#0e1116",
                background_color: "#0e1116",
                display: "standalone",
                start_url: base,
                categories: ["games", "utilities"],
                icons: [
                    {
                        src: `${base}assets/icon.png`,
                        sizes: "any",
                        type: "image/png",
                        purpose: "any",
                    },
                ],
                shortcuts: [
                    {
                        description: "Create a new build!",
                        name: "New Build",
                        url: `${base}b/new`,
                    },
                    {
                        description: "Know what perks you want? Find a fitting build right here!",
                        name: "Build Finder",
                        url: `${base}b/finder`,
                    },
                    {
                        description: "The best builds made by the community!",
                        name: "Meta Builds",
                        url: `${base}b/meta`,
                    },
                ],
            },
            registerType: "autoUpdate",
            workbox: {
                cleanupOutdatedCaches: true,
                clientsClaim: true,
                maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
                navigateFallback: "index.html",
                globPatterns: ["**/*.{js,css,html,ico,svg,woff2}"],
            },
        }),
    ],
    define: {
        __BUILD_TIME__: JSON.stringify(Date.now()),
    },
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "src"),
            "@json": path.resolve(__dirname, "src/json"),
        },
    },
    build: {
        target: "es2020",
        chunkSizeWarningLimit: 1200,
        rollupOptions: {
            output: {
                manualChunks: {
                    vendor: ["react", "react-dom", "react-router-dom"],
                    i18n: ["i18next", "react-i18next", "i18next-browser-languagedetector", "i18next-resources-to-backend"],
                },
            },
        },
    },
    test: {
        environment: "node",
        globals: true,
        include: ["src/**/*.test.ts"],
    },
});