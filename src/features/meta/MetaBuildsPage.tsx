import { findByKebabCaseName } from "@/data/Weapon";
import MetaBuildsCategory from "@/features/meta/MetaBuildsCategory";
import { buildCategories, createMetaBuilds, metaCategoryCount, trialsCategoryName } from "@/features/meta/meta-builds-data";
import LinkBox from "@/features/shared/LinkBox";
import WeaponTypeSelector from "@/features/shared/WeaponTypeSelector";
import { useCache } from "@/hooks/cache";
import { usePageMeta } from "@/hooks/page-meta";
import { useMetaBuilds } from "@/state/meta-builds";
import { Alert } from "@/ui/primitives";
import Tabs from "@/ui/Tabs";
import metaBuildsJson from "@json/meta-builds.json";
import trialsBuildsJson from "@json/trials-builds.json";
import kebabCase from "just-kebab-case";
import React, { useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";

const officialDiscordInvite = "https://discord.com/invite/dauntless";
const metaSpreadsheetLink = "https://bit.ly/DauntlessMeta";

const MetaBuildsPage: React.FC = () => {
    const { t } = useTranslation();
    const params = useParams();

    const weaponType = useMetaBuilds(state => state.weaponType);
    const buildCategoryIndex = useMetaBuilds(state => state.buildCategoryIndex);
    const showNote = useMetaBuilds(state => state.showNote);
    const setMetaBuildsWeaponType = useMetaBuilds(state => state.setMetaBuildsWeaponType);
    const setBuildCategoryIndex = useMetaBuilds(state => state.setBuildCategoryIndex);
    const removeNote = useMetaBuilds(state => state.removeNote);

    usePageMeta({ title: t("pages.metabuilds.title") });

    const builds = useCache("metabuilds-builds", createMetaBuilds, [metaBuildsJson, trialsBuildsJson]);

    // URL -> state
    useEffect(() => {
        if (params.weaponType) {
            const urlWeaponType = findByKebabCaseName(params.weaponType);
            if (urlWeaponType) {
                setMetaBuildsWeaponType(urlWeaponType);
            }
        }

        if (params.category) {
            const urlCategoryIndex = buildCategories.findIndex(category => kebabCase(category) === params.category);
            if (urlCategoryIndex >= 0) {
                setBuildCategoryIndex(urlCategoryIndex);
            }
        }
    }, [params.weaponType, params.category, setMetaBuildsWeaponType, setBuildCategoryIndex]);

    // state -> URL
    useEffect(() => {
        const category = buildCategories[buildCategoryIndex];

        if (!category) {
            return;
        }

        const weapon = kebabCase(weaponType.toString());
        history.replaceState({}, "", `${import.meta.env.BASE_URL}b/meta/${weapon}/${kebabCase(category)}`);
    }, [weaponType, buildCategoryIndex]);

    const buildsForWeapon = useMemo(() => builds[weaponType], [builds, weaponType]);

    const hasBuilds = useCallback(
        (category: string): boolean =>
            category in buildsForWeapon && buildsForWeapon[category].builds.length > 0,
        [buildsForWeapon],
    );

    const currentCategory = useMemo(
        () => buildCategories[buildCategoryIndex] ?? null,
        [buildCategoryIndex],
    );

    // some weapon types do not have access to all categories
    useEffect(() => {
        if (currentCategory !== null && hasBuilds(currentCategory)) {
            return;
        }

        for (let i = 0; i < metaCategoryCount; i++) {
            const category = buildCategories[i];

            if (hasBuilds(category)) {
                setBuildCategoryIndex(i);
                return;
            }
        }
    }, [currentCategory, hasBuilds, setBuildCategoryIndex]);

    return (
        <div className="space-y-4">
            <h1 className="text-3xl font-bold text-fg">{t("pages.metabuilds.title")}</h1>

            {showNote ? (
                <Alert
                    onClose={removeNote}
                    tone="info"
                >
                    <LinkBox
                        translationKey="pages.metabuilds.note"
                        values={{
                            officialDiscordServer: officialDiscordInvite,
                            spreadsheetLink: metaSpreadsheetLink,
                        }}
                    />
                </Alert>
            ) : null}

            <WeaponTypeSelector
                onChange={setMetaBuildsWeaponType}
                value={weaponType}
            />

            <Tabs
                activeKey={currentCategory ?? ""}
                onChange={key => setBuildCategoryIndex(buildCategories.indexOf(key))}
                tabs={buildCategories.map(category => ({
                    key: category,
                    label:
                        category === trialsCategoryName
                            ? t("pages.trials.title")
                            : t(`pages.metabuilds.generated.categories.${category}.name`, { defaultValue: category }),
                    disabled: !hasBuilds(category),
                }))}
            />

            {currentCategory !== null && currentCategory in buildsForWeapon ? (
                <MetaBuildsCategory
                    category={buildsForWeapon[currentCategory]}
                    key={currentCategory}
                />
            ) : null}
        </div>
    );
};

export default MetaBuildsPage;
