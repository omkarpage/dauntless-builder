/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{ts,tsx}"],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                // theme-aware tokens resolved from CSS variables
                bg: "rgb(var(--bg) / <alpha-value>)",
                surface: "rgb(var(--surface) / <alpha-value>)",
                raised: "rgb(var(--raised) / <alpha-value>)",
                border: "rgb(var(--border) / <alpha-value>)",
                fg: "rgb(var(--fg) / <alpha-value>)",
                muted: "rgb(var(--muted) / <alpha-value>)",
                accent: "rgb(var(--accent) / <alpha-value>)",
                "accent-fg": "rgb(var(--accent-fg) / <alpha-value>)",
                success: "rgb(var(--success) / <alpha-value>)",
                warning: "rgb(var(--warning) / <alpha-value>)",
                error: "rgb(var(--error) / <alpha-value>)",
                // element colours (game data)
                blaze: "#ff7847",
                frost: "#6ec6ff",
                terra: "#7dd66d",
                shock: "#f4d44d",
                radiant: "#f5e9c9",
                umbral: "#b47dff",
            },
            fontFamily: {
                sans: [
                    "Inter",
                    "ui-sans-serif",
                    "system-ui",
                    "-apple-system",
                    "Segoe UI",
                    "Roboto",
                    "sans-serif",
                ],
            },
            boxShadow: {
                card: "0 1px 2px rgb(0 0 0 / 0.15), 0 4px 14px -6px rgb(0 0 0 / 0.25)",
                pop: "0 8px 30px -6px rgb(0 0 0 / 0.45)",
            },
        },
    },
    plugins: [],
};