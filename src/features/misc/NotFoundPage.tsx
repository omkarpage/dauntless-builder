import { usePageMeta } from "@/hooks/page-meta";
import { assetUrl } from "@/utils/asset-url";
import React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const NotFoundPage: React.FC = () => {
    const { t } = useTranslation();

    usePageMeta({ title: t("pages.404.not-found") });

    return (
        <div className="relative min-h-[50vh]">
            <h1 className="text-3xl font-bold text-fg">{t("pages.404.not-found")}</h1>

            <Link
                className="mt-4 inline-flex items-center gap-2 text-accent underline"
                to="/b/new"
            >
                {t("drawer.new-build")}
            </Link>

            <img
                alt="Sad hoots"
                className="pointer-events-none absolute bottom-0 right-0 max-w-[70%]"
                src={assetUrl("/assets/sadhoots.png")}
            />
        </div>
    );
};

export default NotFoundPage;
