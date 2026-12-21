import { BuildFlags, BuildModel } from "@/data/BuildModel";
import { validateBondWeapon } from "@/data/validators/validate-bond-weapon";
import { validateDoCellSlotsFitInTheirSlots } from "@/data/validators/validate-do-cell-slots-fit-in-their-slots";
import { validateDoItemsEvenExist } from "@/data/validators/validate-do-items-even-exist";
import { validateSubslotsEmpty } from "@/data/validators/validate-subslots-empty";
import { validateWepaonParts } from "@/data/validators/validate-wepaon-parts";

type ValidatorFunc = (build: BuildModel, markBuildInvalidOnFailure: boolean) => BuildModel;

const validators: ValidatorFunc[] = [
    validateDoItemsEvenExist,
    validateSubslotsEmpty,
    validateDoCellSlotsFitInTheirSlots,
    validateWepaonParts,
    validateBondWeapon,
];

export const validateBuild = (build: BuildModel, markBuildInvalidOnFailure = false): BuildModel => {
    for (const validatorFunc of validators) {
        build = validatorFunc(build, markBuildInvalidOnFailure);
    }
    return build;
};

export const markBuildInvalid = (build: BuildModel): BuildModel => {
    build.removeFlag(BuildFlags.UpgradedBuild);
    build.addFlag(BuildFlags.InvalidBuild);
    return build;
};
