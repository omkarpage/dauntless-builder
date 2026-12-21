import InputDialog from "@/features/shared/InputDialog";
import BuildCard from "@/features/shared/BuildCard";
import { usePageMeta } from "@/hooks/page-meta";
import { Favorite, useFavorites } from "@/state/favorites";
import { Button, Card, EmptyState, IconButton } from "@/ui/primitives";
import { ChevronDown, ChevronUp, Pencil, Star, Trash2 } from "lucide-react";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const FavoritesPage: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const favorites = useFavorites(state => state.favorites);
    const removeFavoriteByBuildId = useFavorites(state => state.removeFavoriteByBuildId);
    const updateFavorite = useFavorites(state => state.updateFavorite);
    const moveUpByBuildId = useFavorites(state => state.moveUpByBuildId);
    const moveDownByBuildId = useFavorites(state => state.moveDownByBuildId);

    const [currentFavorite, setCurrentFavorite] = useState<Favorite | null>(null);

    usePageMeta({ title: t("pages.favorites.title") });

    return (
        <div className="space-y-4">
            <h1 className="text-3xl font-bold text-fg">{t("pages.favorites.title")}</h1>

            {favorites.length === 0 ? (
                <Card>
                    <EmptyState
                        icon={<Star className="h-10 w-10" />}
                        title={t("pages.favorites.title")}
                    >
                        <Button
                            onClick={() => navigate("/b/new")}
                            variant="primary"
                        >
                            {t("pages.newbuild.title")}
                        </Button>
                    </EmptyState>
                </Card>
            ) : (
                <div className="space-y-3">
                    {favorites.map((favorite, index) => (
                        <div
                            className="flex items-center gap-2"
                            key={favorite.buildId}
                        >
                            <div className="flex flex-col gap-1">
                                <IconButton
                                    disabled={index === 0}
                                    label="Move up"
                                    onClick={() => moveUpByBuildId(favorite.buildId)}
                                >
                                    <ChevronUp className="h-4 w-4" />
                                </IconButton>
                                <IconButton
                                    disabled={index === favorites.length - 1}
                                    label="Move down"
                                    onClick={() => moveDownByBuildId(favorite.buildId)}
                                >
                                    <ChevronDown className="h-4 w-4" />
                                </IconButton>
                            </div>

                            <div className="min-w-0 flex-1">
                                <BuildCard
                                    buildId={favorite.buildId}
                                    title={favorite.name}
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <IconButton
                                    label="Rename"
                                    onClick={() => setCurrentFavorite(favorite)}
                                >
                                    <Pencil className="h-4 w-4" />
                                </IconButton>
                                <IconButton
                                    label="Delete"
                                    onClick={() => removeFavoriteByBuildId(favorite.buildId)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </IconButton>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {currentFavorite !== null ? (
                <InputDialog
                    defaultInput={currentFavorite.name}
                    label={t("pages.favorites.build-name")}
                    onClose={() => setCurrentFavorite(null)}
                    onConfirm={name => {
                        updateFavorite({ ...currentFavorite, name });
                        setCurrentFavorite(null);
                    }}
                    open
                    title={t("pages.favorites.edit-name")}
                />
            ) : null}
        </div>
    );
};

export default FavoritesPage;
