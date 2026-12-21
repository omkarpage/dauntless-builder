import { WeaponType } from "@/data/Weapon";
import { SectionTitle } from "@/ui/primitives";
import { assetUrl } from "@/utils/asset-url";
import React from "react";
import { useTranslation } from "react-i18next";

export interface WeaponTypeSelectorProps {
    value: WeaponType;
    onChange: (weaponType: WeaponType) => void;
}

const WeaponTypeSelector: React.FC<WeaponTypeSelectorProps> = ({ value, onChange }) => {
    const { t } = useTranslation();

    return (
        <div>
            <SectionTitle>{t("terms.weapon")}</SectionTitle>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {Object.keys(WeaponType).map(key => {
                    const weaponType = WeaponType[key as keyof typeof WeaponType];
                    const isSelected = weaponType === value;

                    return (
                        <button
                            className={`card flex items-center gap-3 p-2 text-left transition-colors
                                ${isSelected ? "ring-2 ring-accent" : "hover:border-accent/60"}`}
                            disabled={isSelected}
                            key={key}
                            onClick={() => onChange(weaponType)}
                            type="button"
                        >
                            <img
                                alt={t(`terms.weapon-types.${key}`)}
                                className="h-8 w-8"
                                height={32}
                                src={assetUrl(`/assets/icons/generic/${key}.png`)}
                                width={32}
                            />
                            <span className="text-sm font-medium text-fg">{t(`terms.weapon-types.${key}`)}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default WeaponTypeSelector;
