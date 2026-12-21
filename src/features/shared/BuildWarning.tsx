import { BuildFlags, BuildModel } from "@/data/BuildModel";
import { Alert } from "@/ui/primitives";
import React from "react";
import { useTranslation } from "react-i18next";

export interface BuildWarningProps {
    build: BuildModel;
}

const BuildWarning: React.FC<BuildWarningProps> = ({ build }) => {
    const { t } = useTranslation();

    if (build.hasFlag(BuildFlags.UpgradedBuild)) {
        return (
            <div className="mb-4">
                <Alert tone="warning">{t("components.build-warning.upgraded-build")}</Alert>
            </div>
        );
    }

    if (build.hasFlag(BuildFlags.InvalidBuild)) {
        return (
            <div className="mb-4">
                <Alert tone="error">{t("components.build-warning.invalid-build")}</Alert>
            </div>
        );
    }

    return null;
};

export default React.memo(BuildWarning);
