import { ElementalType } from "@/data/ElementalType";
import BuildCard from "@/features/shared/BuildCard";
import { BuildCategory, BuildCategoryBuild, trialsCategoryName } from "@/features/meta/meta-builds-data";
import { SectionTitle } from "@/ui/primitives";
import { ArrowRight } from "lucide-react";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

const elementGroups: (ElementalType | null)[] = [
    ElementalType.Blaze,
    ElementalType.Frost,
    ElementalType.Terra,
    ElementalType.Shock,
    ElementalType.Radiant,
    ElementalType.Umbral,
    null,
];

interface BuildsByElementProps {
    builds: BuildCategoryBuild[];
    isTrials: boolean;
}

const BuildsByElement: React.FC<BuildsByElementProps> = ({ builds, isTrials }) => {
    const { t } = useTranslation();

    return (
        <>
            {elementGroups.map(element => {
                const groupedBuilds = builds.filter(build => build.vsElement === element);

                if (groupedBuilds.length === 0) {
                    return null;
                }

                return (
                    <div key={element ?? "ungrouped"}>
                        {element !== null ? (
                            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                                {t(`pages.metabuilds.vsElement.${element}`)}
                            </h4>
                        ) : null}

                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {groupedBuilds.map((build, index) => (
                                <BuildCard
                                    buildId={build.buildId}
                                    key={`${build.buildId}-${index}`}
                                    title={
                                        isTrials
                                            ? undefined
                                            : t(`pages.metabuilds.generated.buildTitles.${build.title}`, {
                                                defaultValue: build.title,
                                            })
                                    }
                                />
                            ))}
                        </div>
                    </div>
                );
            })}
        </>
    );
};

export interface MetaBuildsCategoryProps {
    category: BuildCategory;
}

const MetaBuildsCategory: React.FC<MetaBuildsCategoryProps> = ({ category }) => {
    const { t } = useTranslation();

    const isTrials = category.name === trialsCategoryName;

    const subcategories = useMemo(
        () =>
            category.builds
                .map(build => build.subcategory)
                .filter((subcategory): subcategory is string => subcategory !== null)
                .filter((value, index, self) => self.indexOf(value) === index),
        [category],
    );

    return (
        <div className="mt-4 space-y-6">
            <p className="text-sm text-muted">
                {isTrials
                    ? t("pages.trials.description")
                    : t(`pages.metabuilds.generated.categories.${category.name}.description`, { defaultValue: "" })}
            </p>

            {subcategories.length > 0 ? (
                <>
                    {subcategories.map(subcategory => (
                        <section key={subcategory}>
                            <SectionTitle>
                                {isTrials
                                    ? t(`terms.behemoths.${subcategory}`, { defaultValue: subcategory })
                                    : t(`pages.metabuilds.subcategories.${subcategory}`, { defaultValue: subcategory })}
                            </SectionTitle>

                            {subcategory in category.subcategoryDescription ? (
                                isTrials ? (
                                    Array.from(
                                        { length: Number(category.subcategoryDescription[subcategory]) },
                                        (_, index) => (
                                            <p
                                                className="mb-2 flex items-start gap-2 text-sm text-muted"
                                                key={index}
                                            >
                                                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0" />
                                                {t(`pages.trials.generated.tips.${subcategory}.${index}`)}
                                            </p>
                                        ),
                                    )
                                ) : (
                                    <p className="mb-3 text-sm text-muted">
                                        {t(
                                            `pages.metabuilds.generated.categories.${category.name}.subcategoryDescription.${subcategory}`,
                                            { defaultValue: "" },
                                        )}
                                    </p>
                                )
                            ) : null}

                            <BuildsByElement
                                builds={category.builds.filter(build => build.subcategory === subcategory)}
                                isTrials={isTrials}
                            />
                        </section>
                    ))}

                    {category.builds.some(build => build.subcategory === null) ? (
                        <BuildsByElement
                            builds={category.builds.filter(build => build.subcategory === null)}
                            isTrials={isTrials}
                        />
                    ) : null}
                </>
            ) : (
                <BuildsByElement
                    builds={category.builds}
                    isTrials={isTrials}
                />
            )}
        </div>
    );
};

export default MetaBuildsCategory;
