import { Armour } from "@/data/Armour";
import { BuildModel, findPartSlotName } from "@/data/BuildModel";
import { isExotic } from "@/data/ItemRarity";
import { ItemType } from "@/data/ItemType";
import { Part, PartType } from "@/data/Part";
import { UniqueEffect } from "@/data/UniqueEffect";
import { Weapon, WeaponType } from "@/data/Weapon";
import BondWeaponPicker from "@/features/shared/BondWeaponPicker";
import BuildMenu from "@/features/shared/BuildMenu";
import BuildWarning from "@/features/shared/BuildWarning";
import CellPicker from "@/features/shared/CellPicker";
import ItemPicker, { ItemPickerItem } from "@/features/shared/ItemPicker";
import { itemCellTypes } from "@/features/shared/ItemSelectDialog";
import PartPicker from "@/features/shared/PartPicker";
import PerkList, { perkData } from "@/features/shared/PerkList";
import { OmnicellCard, UniqueEffectCard } from "@/features/shared/cards";
import { usePageMeta } from "@/hooks/page-meta";
import { useBuild } from "@/state/build";
import { useConfiguration } from "@/state/configuration";
import { useBuildFinder } from "@/state/finder";
import { Button } from "@/ui/primitives";
import { assetUrl } from "@/utils/asset-url";
import { defaultBuildName } from "@/utils/default-build-name";
import { Search } from "lucide-react";
import React, { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { match } from "ts-pattern";

type CellField = "weaponCell1" | "weaponCell2" | "headCell" | "torsoCell" | "armsCell" | "legsCell" | "lanternCell";

const activeUniqueEffects = (item: Weapon | Armour | null, powerSurged: boolean): UniqueEffect[] =>
    (item?.unique_effects ?? []).filter(ue => (ue.powerSurged !== undefined ? ue.powerSurged === powerSurged : true));

const metaDescription = (build: BuildModel): string => {
    const result =
        "⚔️ " +
        [
            build.data.head?.name,
            build.data.torso?.name,
            build.data.arms?.name,
            build.data.legs?.name,
            ...perkData(build)
                .filter(perk => perk.count >= 4)
                .map(perk => `+${perk.count} ${perk.name}`),
        ]
            .filter(part => !!part)
            .join(", ");

    if (result.length < 10) {
        return "Create and share Dauntless builds with your friends!";
    }

    if (result.length > 140) {
        return result.substring(0, 137) + "...";
    }

    return result;
};

const BuildPage: React.FC = () => {
    const { buildId } = useParams();
    const { t } = useTranslation();
    const navigate = useNavigate();

    const storedBuildId = useBuild(state => state.build);
    const devMode = useConfiguration(state => state.devMode);

    const build = useMemo(() => BuildModel.deserialize(storedBuildId), [storedBuildId]);

    const isValidBuildId = buildId !== undefined && BuildModel.isValid(buildId);

    useEffect(() => {
        if (!isValidBuildId || buildId === undefined) {
            return;
        }
        // legacy ids are upgraded on import
        useBuild.getState().setBuildId(BuildModel.tryDeserialize(buildId).serialize());
    }, [buildId, isValidBuildId]);

    useEffect(() => {
        if (!isValidBuildId) {
            return;
        }
        // canonicalize the URL after every change, it doubles as the share link
        history.replaceState({}, "", `${import.meta.env.BASE_URL}b/${useBuild.getState().build}`);
    }, [storedBuildId, isValidBuildId]);

    useEffect(() => {
        if (!isValidBuildId) {
            navigate("/b/new", { replace: true });
        }
    }, [isValidBuildId, navigate]);

    const buildName = defaultBuildName(build);

    usePageMeta({
        description: metaDescription(build),
        image: build.data.weapon?.icon
            ? assetUrl(build.data.weapon.icon)
            : build.data.omnicell?.icon
                ? assetUrl(build.data.omnicell.icon)
                : `${import.meta.env.BASE_URL}assets/icon.png`,
        title: buildName,
    });

    if (!isValidBuildId) {
        return null;
    }

    const onItemSelected = (itemType: ItemType) => (item: ItemPickerItem, isPowerSurged: boolean) =>
        useBuild.getState().updateBuild(
            match(itemType)
                .with(ItemType.Weapon, () => ({ weaponName: item?.name ?? null, weaponSurged: isPowerSurged }))
                .with(ItemType.Head, () => ({ headName: item?.name ?? null, headSurged: isPowerSurged }))
                .with(ItemType.Torso, () => ({ torsoName: item?.name ?? null, torsoSurged: isPowerSurged }))
                .with(ItemType.Arms, () => ({ armsName: item?.name ?? null, armsSurged: isPowerSurged }))
                .with(ItemType.Legs, () => ({ legsName: item?.name ?? null, legsSurged: isPowerSurged }))
                .with(ItemType.Lantern, () => ({ lantern: item?.name ?? null }))
                .with(ItemType.Omnicell, () => ({ omnicell: item?.name ?? null }))
                .otherwise(() => ({})),
        );

    const onCellSelected = (field: CellField) => (variantName: string | null) =>
        useBuild.getState().updateBuild({ [field]: variantName });

    const onPartSelected = (partType: PartType) => (part: Part | null) => {
        const weapon = build.data.weapon;
        if (weapon === null) {
            return;
        }

        const slotName = findPartSlotName(weapon.type, partType);
        if (slotName === null) {
            return;
        }

        useBuild.getState().updateBuild({ [slotName]: part?.name ?? null });
    };

    const cellPickers = (item: ItemPickerItem, fields: CellField[]) => {
        const pickers = itemCellTypes(item).map((cellSlot, index) => {
            const field = fields[index];
            if (field === undefined) {
                return null;
            }

            return (
                <CellPicker
                    cellSlot={cellSlot}
                    key={field}
                    onSelect={onCellSelected(field)}
                    selected={build[field]}
                />
            );
        });

        return pickers.length > 0 ? pickers : undefined;
    };

    const onCopyBuildToFinderClicked = () => {
        const finder = useBuildFinder.getState();

        finder.clearPerks();
        [ItemType.Weapon, ItemType.Head, ItemType.Torso, ItemType.Arms, ItemType.Legs].forEach(itemType =>
            finder.setPicker(itemType, null),
        );

        const weapon = build.data.weapon;
        if (weapon !== null) {
            finder.setBuildFinderWeaponType(weapon.type);

            if (isExotic(weapon)) {
                finder.setRemoveExotics(false);
            }

            if (weapon.bond) {
                finder.setRemoveLegendary(false);
            }
        }

        for (const perk of perkData(build)) {
            finder.setPerkValue({ perkName: perk.name, value: perk.count <= 3 ? 3 : 6 });
        }

        navigate("/b/finder");
    };

    return (
        <>
            {buildName !== "" ? (
                <h1 className="mb-4 text-2xl font-semibold text-fg">{buildName}</h1>
            ) : null}

            <BuildMenu />

            <div className="grid grid-cols-1 gap-6 pb-10 lg:grid-cols-4">
                <div className="flex flex-col gap-2 lg:col-span-3">
                    <ItemPicker
                        build={build}
                        componentsBelow={<OmnicellCard omnicell={build.data.omnicell} />}
                        itemType={ItemType.Omnicell}
                        onSelected={onItemSelected(ItemType.Omnicell)}
                    />

                    <ItemPicker
                        build={build}
                        componentsBelow={
                            <>
                                {activeUniqueEffects(build.data.weapon, build.weaponSurged).map((ue, index) => (
                                    <UniqueEffectCard
                                        key={`weapon-${ue.name}-${index}`}
                                        powerSurged={ue.powerSurged}
                                        uniqueEffect={ue}
                                    />
                                ))}

                                {build.data.weapon?.bond
                                    ? activeUniqueEffects(build.data.bondWeapon, build.weaponSurged).map((ue, index) => (
                                          <UniqueEffectCard
                                              key={`bond-${ue.name}-${index}`}
                                              powerSurged={ue.powerSurged}
                                              uniqueEffect={ue}
                                          />
                                      ))
                                    : null}

                                <BondWeaponPicker
                                    build={build}
                                    onSelected={weapon =>
                                        useBuild.getState().updateBuild({ bondWeapon: weapon?.name ?? null })
                                    }
                                />

                                {build.data.weapon !== null && !isExotic(build.data.weapon) ? (
                                    build.data.weapon.type === WeaponType.Repeater ? (
                                        <>
                                            <PartPicker
                                                build={build}
                                                onSelected={onPartSelected(PartType.Chamber)}
                                                partType={PartType.Chamber}
                                            />
                                            <PartPicker
                                                build={build}
                                                onSelected={onPartSelected(PartType.Grip)}
                                                partType={PartType.Grip}
                                            />
                                        </>
                                    ) : (
                                        <PartPicker
                                            build={build}
                                            onSelected={onPartSelected(PartType.Special)}
                                            partType={PartType.Special}
                                        />
                                    )
                                ) : null}

                                <PartPicker
                                    build={build}
                                    onSelected={onPartSelected(PartType.Mod)}
                                    partType={PartType.Mod}
                                />
                            </>
                        }
                        componentsOnSide={cellPickers(build.data.weapon, ["weaponCell1", "weaponCell2"])}
                        itemType={ItemType.Weapon}
                        onSelected={onItemSelected(ItemType.Weapon)}
                    />

                    <ItemPicker
                        build={build}
                        componentsBelow={activeUniqueEffects(build.data.head, build.headSurged).map((ue, index) => (
                            <UniqueEffectCard
                                key={`${ue.name}-${index}`}
                                powerSurged={ue.powerSurged}
                                uniqueEffect={ue}
                            />
                        ))}
                        componentsOnSide={cellPickers(build.data.head, ["headCell"])}
                        itemType={ItemType.Head}
                        onSelected={onItemSelected(ItemType.Head)}
                    />

                    <ItemPicker
                        build={build}
                        componentsBelow={activeUniqueEffects(build.data.torso, build.torsoSurged).map((ue, index) => (
                            <UniqueEffectCard
                                key={`${ue.name}-${index}`}
                                powerSurged={ue.powerSurged}
                                uniqueEffect={ue}
                            />
                        ))}
                        componentsOnSide={cellPickers(build.data.torso, ["torsoCell"])}
                        itemType={ItemType.Torso}
                        onSelected={onItemSelected(ItemType.Torso)}
                    />

                    <ItemPicker
                        build={build}
                        componentsBelow={activeUniqueEffects(build.data.arms, build.armsSurged).map((ue, index) => (
                            <UniqueEffectCard
                                key={`${ue.name}-${index}`}
                                powerSurged={ue.powerSurged}
                                uniqueEffect={ue}
                            />
                        ))}
                        componentsOnSide={cellPickers(build.data.arms, ["armsCell"])}
                        itemType={ItemType.Arms}
                        onSelected={onItemSelected(ItemType.Arms)}
                    />

                    <ItemPicker
                        build={build}
                        componentsBelow={activeUniqueEffects(build.data.legs, build.legsSurged).map((ue, index) => (
                            <UniqueEffectCard
                                key={`${ue.name}-${index}`}
                                powerSurged={ue.powerSurged}
                                uniqueEffect={ue}
                            />
                        ))}
                        componentsOnSide={cellPickers(build.data.legs, ["legsCell"])}
                        itemType={ItemType.Legs}
                        onSelected={onItemSelected(ItemType.Legs)}
                    />

                    <ItemPicker
                        build={build}
                        componentsOnSide={cellPickers(build.data.lantern, ["lanternCell"])}
                        itemType={ItemType.Lantern}
                        onSelected={onItemSelected(ItemType.Lantern)}
                    />
                </div>

                <aside className="flex flex-col gap-4 lg:col-span-1">
                    <BuildWarning build={build} />

                    <PerkList />

                    <Button
                        className="w-full"
                        onClick={onCopyBuildToFinderClicked}
                        startIcon={<Search className="h-4 w-4" />}
                        variant="secondary"
                    >
                        {t("pages.build.copy-build-to-finder")}
                    </Button>

                    {devMode ? (
                        <pre className="card overflow-x-auto p-4 text-xs text-muted">
                            <code>{JSON.stringify(build, null, "    ")}</code>
                        </pre>
                    ) : null}
                </aside>
            </div>
        </>
    );
};

export default BuildPage;
