import { BuildModel } from "@/data/BuildModel";
import InputDialog from "@/features/shared/InputDialog";
import { useConfiguration } from "@/state/configuration";
import { AssignedPerkValue, useBuildFinder } from "@/state/finder";
import { Button, Card, SectionTitle } from "@/ui/primitives";
import log from "@/utils/logger";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

interface FinderDevMenuProps {
    builds: BuildModel[];
}

const FinderDevMenu: React.FC<FinderDevMenuProps> = ({ builds }) => {
    const { t } = useTranslation();

    const [inputDialogOpen, setInputDialogOpen] = useState(false);

    const devMode = useConfiguration(state => state.devMode);
    const selectedPerks = useBuildFinder(state => state.selectedPerks);
    const setPerkValue = useBuildFinder(state => state.setPerkValue);
    const clearPerks = useBuildFinder(state => state.clearPerks);

    if (!devMode) {
        return null;
    }

    return (
        <Card className="flex flex-col gap-2 p-4">
            <SectionTitle>{t("pages.build-finder.dev-options-title")}</SectionTitle>

            <div>
                <Button onClick={() => setInputDialogOpen(true)}>{t("pages.build-finder.dev-set-perks")}</Button>
            </div>

            <div className="text-sm text-muted">
                <div>{t("pages.build-finder.dev-number-of-perks", { num: Object.keys(selectedPerks).length })}</div>
                <div>{t("pages.build-finder.dev-number-of-builds", { num: builds.length })}</div>
            </div>

            <pre className="overflow-x-auto rounded-lg border border-border bg-raised p-2 text-xs text-muted">
                <code>{JSON.stringify(selectedPerks, null, "    ")}</code>
            </pre>

            <InputDialog
                multiline
                onClose={() => setInputDialogOpen(false)}
                onConfirm={input => {
                    clearPerks();
                    try {
                        const json = JSON.parse(input) as AssignedPerkValue;
                        for (const [perkName, value] of Object.entries(json)) {
                            setPerkValue({ perkName, value });
                        }
                    } catch (error) {
                        log.error("Could not set perk values", { error });
                    }
                    setInputDialogOpen(false);
                }}
                open={inputDialogOpen}
                title={t("pages.build-finder.dev-set-perks")}
            />
        </Card>
    );
};

export default React.memo(FinderDevMenu);
