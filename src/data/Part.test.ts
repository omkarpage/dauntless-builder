import { partBuildIdentifier, PartType } from "@/data/Part";

describe("part build identifier", () => {
    it("should return grips", () => {
        expect(partBuildIdentifier(PartType.Grip)).toBe("grips");
    });
});
