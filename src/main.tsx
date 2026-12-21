import App from "@/App";
import "@/i18n";
import React from "react";
import { createRoot } from "react-dom/client";

import "./index.css";

const container = document.querySelector<HTMLElement>("#app");

if (container) {
    createRoot(container).render(
        <React.StrictMode>
            <App />
        </React.StrictMode>,
    );
}