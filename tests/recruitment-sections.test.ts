import { describe, expect, it } from "vitest";
import {
  campusRecruitmentTypes,
  internshipRecruitmentTypes,
  recruitmentTypeLabels,
  socialRecruitmentTypes,
} from "../src/lib/recruitment-labels";
import { pickEnumValue } from "../src/lib/security";

describe("recruitment labels", () => {
  it("keeps autumn and spring under campus recruitment", () => {
    expect(campusRecruitmentTypes).toEqual(
      expect.arrayContaining(["CAMPUS", "AUTUMN", "SPRING"])
    );
  });

  it("keeps internship and junior social recruitment separated", () => {
    expect(internshipRecruitmentTypes).toEqual(["INTERNSHIP"]);
    expect(socialRecruitmentTypes).toEqual(["SOCIAL", "REFERRAL"]);
  });

  it("has user-facing labels for all current recruitment types", () => {
    expect(recruitmentTypeLabels.AUTUMN).toBe("秋招");
    expect(recruitmentTypeLabels.SPRING).toBe("春招");
    expect(recruitmentTypeLabels.SOCIAL).toBe("社招");
  });
});

describe("enum query safety", () => {
  it("keeps known enum values", () => {
    expect(pickEnumValue("AUTUMN", ["AUTUMN", "SPRING"])).toBe("AUTUMN");
  });

  it("ignores unknown enum values", () => {
    expect(pickEnumValue("AUTUMN' OR 1=1", ["AUTUMN", "SPRING"])).toBeUndefined();
  });
});
