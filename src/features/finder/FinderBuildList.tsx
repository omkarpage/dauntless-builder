import { BuildModel } from "@/data/BuildModel";
import BuildCard from "@/features/shared/BuildCard";
import { SectionTitle } from "@/ui/primitives";
import React from "react";
import { useTranslation } from "react-i18next";

const buildDisplayLimit = 50;

interface FinderBuildListProps {
    builds: BuildModel[];
}

const FinderBuildList: React.FC<FinderBuildListProps> = ({ builds }) => {
    const { t } = useTranslation();

    return (
        <div className="flex flex-col gap-4">
            <SectionTitle>
                {t("pages.build-finder.builds-title", { num: Math.min(builds.length, buildDisplayLimit) })}
            </SectionTitle>

            {builds.slice(0, buildDisplayLimit).map((build, index) => (
                <div
                    className="content-auto"
                    key={index}
                >
                    <BuildCard build={build} />
                </div>
            ))}
        </div>
    );
};

export default React.memo(FinderBuildList);
