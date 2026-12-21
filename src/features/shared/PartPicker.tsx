import { BuildModel, findPartInBuild } from "@/data/BuildModel";
import { Part, PartType, partTypeData } from "@/data/Part";
import { WeaponType } from "@/data/Weapon";
import { ItemType } from "@/data/ItemType";
import { TagIcons } from "@/features/shared/cards";
import { GenericItemSelectDialog } from "@/features/shared/ItemSelectDialog";
import { assetUrl } from "@/utils/asset-url";
import { partsTranslationIdentifier } from "@/utils/item-translation-identifier";
import { HelpCircle } from "lucide-react";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { match } from "ts-pattern";

export interface PartPickerProps {
    build: BuildModel;
    partType: PartType;
    onSelected: (part: Part | null) => void;
}

const PartPicker: React.FC<PartPickerProps> = ({ build, partType, onSelected }) => {
    const { t } = useTranslation();
    const [dialogOpen, setDialogOpen] = useState(false);

    const weaponType: WeaponType | null = build.data.weapon?.type ?? null;

    const partTypeName = match(partType)
        .with(PartType.Mod, () => t("terms.parts.mod"))
        .with(PartType.Special, () => t("terms.parts.special"))
        .with(PartType.Chamber, () => t("terms.parts.chamber"))
        .with(PartType.Grip, () => t("terms.parts.grip"))
        .run();

    if (weaponType === null) {
        return null;
    }

    const part = findPartInBuild(weaponType, partType, build);

    const partEffects = (item: Part) =>
        item.part_effect.map((_effect, index) => (
            <div
                className="text-sm text-muted"
                key={index}
            >
                {t(
                    partsTranslationIdentifier(weaponType, partType, item.name, "part_effect", index.toString()),
                    item.values,
                )}
            </div>
        ));

    return (
        <>
            {part === null ? (
                <button
                    className="card mb-2 flex w-full items-center gap-4 p-4 text-left transition-colors hover:border-accent/60"
                    onClick={() => setDialogOpen(true)}
                    type="button"
                >
                    <HelpCircle className="h-16 w-16 text-muted" />
                    <div>
                        <div
                            className="mb-1 text-lg font-medium text-fg"
                            dangerouslySetInnerHTML={{
                                __html: t("pages.build.no-x-selected", { name: partTypeName }),
                            }}
                        />
                        <div className="text-sm text-muted">{t("pages.build.click-here-to-select")}</div>
                    </div>
                </button>
            ) : (
                <button
                    className="card mb-2 flex w-full items-center gap-4 p-4 text-left transition-colors hover:border-accent/60"
                    onClick={() => setDialogOpen(true)}
                    type="button"
                >
                    <img
                        alt={t(partsTranslationIdentifier(weaponType, partType, part.name, "name"))}
                        className="h-16 w-16 rounded-full"
                        height={64}
                        src={assetUrl(part.icon ?? "/assets/noicon.png")}
                        width={64}
                    />
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-lg font-medium text-fg">
                            {t(partsTranslationIdentifier(weaponType, partType, part.name, "name"))}
                            <TagIcons tags={part.tags} />
                        </div>
                        {partEffects(part)}
                    </div>
                </button>
            )}

            <GenericItemSelectDialog
                componentsInside={item => {
                    const partItem = item as Part;
                    return (
                        <>
                            <div className="flex items-center gap-2 text-lg font-medium text-fg">
                                {t(partsTranslationIdentifier(weaponType, partType, partItem.name, "name"))}
                                <TagIcons tags={partItem.tags} />
                            </div>
                            {partEffects(partItem)}
                        </>
                    );
                }}
                itemType={ItemType.Part}
                items={Object.values(partTypeData(weaponType, partType))}
                onItemSelected={item => {
                    onSelected(item === null ? null : (item as Part));
                    setDialogOpen(false);
                }}
                onClose={() => setDialogOpen(false)}
                open={dialogOpen}
                title={t("pages.build.part-select-dialog-title")}
            />
        </>
    );
};

export default PartPicker;
