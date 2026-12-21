import { BuildModel } from "@/data/BuildModel";
import InputDialog from "@/features/shared/InputDialog";
import { useBuild } from "@/state/build";
import { isBuildInFavorites, useFavorites } from "@/state/favorites";
import { Button } from "@/ui/primitives";
import { buildIdRegex } from "@/utils/build-id";
import { defaultBuildName } from "@/utils/default-build-name";
import { Bookmark, BookmarkCheck, Copy, Undo2 } from "lucide-react";
import React, { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";

const BuildMenu: React.FC = () => {
    const { t } = useTranslation();
    const location = useLocation();

    const buildId = useBuild(state => state.build);
    const lastEditedBuild = useBuild(state => state.lastEditedBuild);
    const favorites = useFavorites(state => state.favorites);
    const addFavorite = useFavorites(state => state.addFavorite);
    const removeFavoriteByBuildId = useFavorites(state => state.removeFavoriteByBuildId);

    const [inputDialogOpen, setInputDialogOpen] = useState(false);

    const build = useMemo(() => BuildModel.deserialize(buildId), [buildId]);

    const isUserEditedBuild = lastEditedBuild === buildId;
    const isFavorite = isBuildInFavorites(favorites, buildId);
    const isCopyToClipboardEnabled = typeof navigator !== "undefined" && navigator.clipboard !== undefined;

    if (buildIdRegex.exec(location.pathname) === null) {
        return null;
    }

    const shareUrl = (): string => {
        if (buildIdRegex.test(location.pathname)) {
            return window.location.href;
        }

        const baseUrl = import.meta.env.BASE_URL.endsWith("/")
            ? import.meta.env.BASE_URL
            : `${import.meta.env.BASE_URL}/`;
        return `${window.location.origin}${baseUrl}b/${buildId}`;
    };

    const handleCopyToClipboardClicked = async () => {
        await navigator.clipboard.writeText(shareUrl());
        toast.success(t("components.build-menu.copied-to-clipboard"));
    };

    const handleSaveToFavorites = (name: string) => {
        addFavorite({ buildId, name });
        toast.success(t("components.build-menu.added-build-to-favorites", { name }));
        setInputDialogOpen(false);
    };

    return (
        <div className="card mb-4 flex flex-wrap items-center gap-2 p-2">
            {isUserEditedBuild ? null : (
                <Link
                    className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium text-fg transition-colors hover:bg-raised"
                    title={t("components.build-menu.open-last-edited-build")}
                    to={`/b/${lastEditedBuild ?? ""}`}
                >
                    <Undo2 className="h-4 w-4" />
                    {t("components.build-menu.open-last-edited-build")}
                </Link>
            )}

            <Button
                onClick={() => {
                    if (isFavorite) {
                        const name =
                            favorites.find(favorite => favorite.buildId === buildId)?.name ?? defaultBuildName(build);
                        removeFavoriteByBuildId(buildId);
                        toast.success(t("components.build-menu.remove-build-from-favorites", { name }));
                        return;
                    }

                    setInputDialogOpen(true);
                }}
                startIcon={
                    isFavorite ? (
                        <BookmarkCheck className="h-4 w-4" />
                    ) : (
                        <Bookmark className="h-4 w-4" />
                    )
                }
                title={isFavorite ? t("components.build-menu.unfavorite-build") : t("components.build-menu.favorite-build")}
                variant="secondary"
            >
                {isFavorite ? t("components.build-menu.unfavorite-build") : t("components.build-menu.favorite-build")}
            </Button>

            {isCopyToClipboardEnabled ? (
                <Button
                    onClick={handleCopyToClipboardClicked}
                    startIcon={<Copy className="h-4 w-4" />}
                    title={t("components.build-menu.copy-to-clipboard")}
                    variant="secondary"
                >
                    {t("components.build-menu.copy-to-clipboard")}
                </Button>
            ) : null}

            <InputDialog
                defaultInput={defaultBuildName(build)}
                label={t("components.build-menu.build-name")}
                onClose={() => setInputDialogOpen(false)}
                onConfirm={handleSaveToFavorites}
                open={inputDialogOpen}
                title={t("components.build-menu.set-build-name")}
            />
        </div>
    );
};

export default BuildMenu;
