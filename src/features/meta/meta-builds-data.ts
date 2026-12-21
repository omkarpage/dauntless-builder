import { BuildModel } from "@/data/BuildModel";
import { ElementalType } from "@/data/ElementalType";
import { WeaponType } from "@/data/Weapon";
import metaBuildsJson from "@json/meta-builds.json";
import trialsBuildsJson from "@json/trials-builds.json";

export const trialsCategoryName = "Trials";

export interface BuildCategoryBuild {
    buildId: string;
    title: string;
    subcategory: string | null;
    vsElement: ElementalType | null;
}

export interface BuildCategory {
    index: number;
    name: string;
    tier: number | null;
    description: string;
    subcategoryDescription: Record<string, string>;
    builds: BuildCategoryBuild[];
}

export type WeaponBuilds = Record<string, BuildCategory>;
export type MetaBuilds = Record<WeaponType, WeaponBuilds>;

interface MetaBuildsCategoryJson {
    index: number;
    name: string;
    tier?: number | null;
    description: string;
    subcategoryDescription?: Record<string, string>;
    builds: {
        buildId: string;
        subcategory?: string | null;
        title: string;
        vsElement?: string | null;
    }[];
}

interface TrialsBehemothJson {
    title: string;
    modifiers: string[];
    consumables: string[];
    tips?: string[];
    builds: string[];
}

// the JSON module types infer heterogeneous unions (optional fields like tier/tips),
// which cannot express the published schema above
const metaBuildsData = metaBuildsJson as unknown as { categories: MetaBuildsCategoryJson[] };
const trialsBuildsData = trialsBuildsJson as unknown as { behemoths: TrialsBehemothJson[] };

const metaCategories = metaBuildsData.categories;
const trialsBehemoths = trialsBuildsData.behemoths;

export const buildCategories: string[] = metaCategories
    .map(category => category.name)
    .concat([trialsCategoryName]);

export const metaCategoryCount = metaCategories.length;

export const createMetaBuilds = (): MetaBuilds => {
    const builds: MetaBuilds = {
        [WeaponType.AetherStrikers]: {},
        [WeaponType.Axe]: {},
        [WeaponType.ChainBlades]: {},
        [WeaponType.Hammer]: {},
        [WeaponType.Repeater]: {},
        [WeaponType.Sword]: {},
        [WeaponType.WarPike]: {},
    };

    for (const category of metaCategories) {
        for (const buildData of category.builds) {
            const build = BuildModel.tryDeserialize(buildData.buildId);

            const weaponType = build.data.weapon?.type;

            if (!weaponType) {
                continue;
            }

            if (!(category.name in builds[weaponType])) {
                builds[weaponType][category.name] = {
                    builds: [],
                    description: category.description,
                    index: category.index,
                    name: category.name,
                    subcategoryDescription: category.subcategoryDescription ?? {},
                    tier: category.tier ?? null,
                };
            }

            builds[weaponType][category.name].builds.push({
                buildId: build.serialize(),
                subcategory: buildData.subcategory ?? null,
                title: buildData.title,
                vsElement: (buildData.vsElement as ElementalType | null) ?? null,
            });
        }
    }

    for (const behemoth of trialsBehemoths) {
        for (const buildId of behemoth.builds) {
            const build = BuildModel.tryDeserialize(buildId);

            const weaponType = build.data.weapon?.type;

            if (!weaponType) {
                continue;
            }

            if (!(trialsCategoryName in builds[weaponType])) {
                const subcategoryDescription: Record<string, string> = {};

                trialsBehemoths.forEach(behemoth => {
                    subcategoryDescription[behemoth.title] = (behemoth.tips?.length ?? 0).toString();
                });

                builds[weaponType][trialsCategoryName] = {
                    builds: [],
                    description: "",
                    index: 99,
                    name: trialsCategoryName,
                    subcategoryDescription,
                    tier: null,
                };
            }

            builds[weaponType][trialsCategoryName].builds.push({
                buildId: build.serialize(),
                subcategory: behemoth.title,
                title: behemoth.title,
                vsElement: null,
            });
        }
    }

    return builds;
};
