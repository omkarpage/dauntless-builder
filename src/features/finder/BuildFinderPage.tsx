import { BuildModel } from "@/data/BuildModel";
import { ItemType } from "@/data/ItemType";
import { FinderItemDataOptions } from "@/data/find-builds";
import { Perk } from "@/data/Perks";
import { findByKebabCaseName } from "@/data/Weapon";
import FinderBuildList from "@/features/finder/FinderBuildList";
import FinderDevMenu from "@/features/finder/FinderDevMenu";
import FinderItemPreselect from "@/features/finder/FinderItemPreselect";
import FinderPerkPicker from "@/features/finder/FinderPerkPicker";
import { AvailablePerkCheckResult, determineAvailablePerks, searchBuilds } from "@/features/finder/finder-search";
import WeaponTypeSelector from "@/features/shared/WeaponTypeSelector";
import { usePageMeta } from "@/hooks/page-meta";
import { useConfiguration } from "@/state/configuration";
import { finderConfigString, useBuildFinder } from "@/state/finder";
import { Checkbox } from "@/ui/inputs";
import { SectionTitle, Spinner } from "@/ui/primitives";
import kebabCase from "just-kebab-case";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";

const buildLimit = 200;

const BuildFinderPage: React.FC = () => {
    const { t } = useTranslation();
    const params = useParams();

    usePageMeta({ title: t("pages.build-finder.title") });

    const finder = useBuildFinder();
    const finderPerkMatchingEnabled = useConfiguration(state => state.finderPerkMatchingEnabled);
    const setFinderPerkMatching = useConfiguration(state => state.setFinderPerkMatching);

    const {
        weaponType,
        selectedPerks,
        removeExotics,
        removeLegendary,
        pickerWeapon,
        pickerHead,
        pickerTorso,
        pickerArms,
        pickerLegs,
    } = finder;

    const finderOptions: FinderItemDataOptions = useMemo(
        () => ({ pickerArms, pickerHead, pickerLegs, pickerTorso, pickerWeapon, removeExotics, removeLegendary }),
        [removeExotics, removeLegendary, pickerWeapon, pickerHead, pickerTorso, pickerArms, pickerLegs],
    );

    const totalPerkCount = useMemo(() => Object.values(selectedPerks).reduce((sum, n) => sum + n, 0), [selectedPerks]);
    const finderConfig = finderConfigString(finder);

    // URL -> state
    useEffect(() => {
        if (params.finderConfig) {
            try {
                // the config string resets everything else, so it has to be applied
                // before the weapon type from the URL path
                useBuildFinder.getState().applyFinderConfigString(params.finderConfig);
            } catch {
                // keep the current state when the config cannot be decoded
            }
        }

        if (params.weaponType) {
            const urlWeaponType = findByKebabCaseName(params.weaponType);
            if (urlWeaponType) {
                useBuildFinder.getState().setBuildFinderWeaponType(urlWeaponType);
            }
        }
    }, [params.weaponType, params.finderConfig]);

    // state -> URL
    useEffect(() => {
        const state = useBuildFinder.getState();
        history.replaceState(
            {},
            "",
            `${import.meta.env.BASE_URL}b/finder/${kebabCase(state.weaponType)}/${finderConfigString(state)}`,
        );
    }, [weaponType, finderConfig]);

    const [builds, setBuilds] = useState<BuildModel[] | null>(null);
    const [isSearchingBuilds, setIsSearchingBuilds] = useState(true);

    // build search
    useEffect(() => {
        let cancelled = false;
        setIsSearchingBuilds(true);
        setBuilds(null);

        searchBuilds(weaponType, selectedPerks, buildLimit, finderOptions).then(result => {
            if (cancelled) {
                return;
            }
            setBuilds(result);
            setIsSearchingBuilds(false);
        });

        return () => {
            cancelled = true;
        };
    }, [weaponType, selectedPerks, finderOptions]);

    const [canPerkBeAdded, setCanPerkBeAdded] = useState<AvailablePerkCheckResult | null>(null);
    const [isDeterminingSelectablePerks, setIsDeterminingSelectablePerks] = useState(false);

    // smart perk selection
    useEffect(() => {
        if (!finderPerkMatchingEnabled) {
            setCanPerkBeAdded(null);
            setIsDeterminingSelectablePerks(false);
            return;
        }

        if (builds === null) {
            // the availability can only be determined from search results
            setCanPerkBeAdded(null);
            setIsDeterminingSelectablePerks(true);
            return;
        }

        let cancelled = false;
        setCanPerkBeAdded(null);
        setIsDeterminingSelectablePerks(true);

        determineAvailablePerks(builds, selectedPerks, finderOptions, weaponType).then(result => {
            if (cancelled) {
                return;
            }
            setCanPerkBeAdded(result);
            setIsDeterminingSelectablePerks(false);
        });

        return () => {
            cancelled = true;
        };
    }, [finderPerkMatchingEnabled, builds, selectedPerks, finderOptions, weaponType]);

    const canAddPerk = useCallback(
        (perk: Perk): boolean => {
            if (totalPerkCount >= 36 || selectedPerks[perk.name] >= 6) {
                return false;
            }

            if (!finderPerkMatchingEnabled) {
                return !isDeterminingSelectablePerks && !isSearchingBuilds;
            }

            return canPerkBeAdded?.[perk.name] ?? false;
        },
        [
            totalPerkCount,
            selectedPerks,
            finderPerkMatchingEnabled,
            isDeterminingSelectablePerks,
            isSearchingBuilds,
            canPerkBeAdded,
        ],
    );

    return (
        <div className="flex flex-col gap-4 pb-4">
            <h1 className="text-3xl font-bold text-fg">{t("pages.build-finder.title")}</h1>

            <WeaponTypeSelector
                onChange={type => {
                    finder.setBuildFinderWeaponType(type);
                    finder.setPicker(ItemType.Weapon, null);
                }}
                value={weaponType}
            />

            <div className="flex flex-col gap-2">
                <SectionTitle>{t("pages.build-finder.filter-title")}</SectionTitle>
                <Checkbox
                    checked={removeExotics}
                    label={t("pages.build-finder.remove-exotics")}
                    onChange={checked => finder.setRemoveExotics(checked)}
                />
                <Checkbox
                    checked={removeLegendary}
                    label={t("pages.build-finder.remove-legendary")}
                    onChange={checked => finder.setRemoveLegendary(checked)}
                />
            </div>

            <FinderItemPreselect />

            <div className="flex flex-col gap-2">
                <SectionTitle>{t("pages.build-finder.options-title")}</SectionTitle>
                <Checkbox
                    checked={finderPerkMatchingEnabled}
                    label={t("pages.build-finder.perk-matching-enabled")}
                    onChange={setFinderPerkMatching}
                />
            </div>

            <FinderDevMenu builds={builds ?? []} />

            <FinderPerkPicker
                canAddPerk={canAddPerk}
                disabled={isDeterminingSelectablePerks}
            />

            {isDeterminingSelectablePerks || isSearchingBuilds ? (
                <div className="flex justify-center py-4">
                    <Spinner size={32} />
                </div>
            ) : null}

            {Object.keys(selectedPerks).length > 0 && !isDeterminingSelectablePerks && !isSearchingBuilds ? (
                <FinderBuildList builds={builds ?? []} />
            ) : null}
        </div>
    );
};

export default BuildFinderPage;
