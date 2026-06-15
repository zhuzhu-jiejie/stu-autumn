import { describe, expect, test } from "vitest";
import { scoreJobForUser } from "../src/lib/recommendation";

const futureDeadline = () => new Date(Date.now() + 1000 * 60 * 60 * 24 * 10);

const baseUser = {
  major: "软件工程",
  degree: "本科",
  targetIndustries: ["互联网 / 软件", "金融 / 银行 / 证券"],
  targetCities: ["上海", "深圳"],
  skills: ["Java", "数据库", "React"],
  identityType: "FRESH_GRADUATE",
  workYears: 0,
  targetRecruitmentTypes: ["AUTUMN", "SPRING", "INTERNSHIP"],
  preferredWorkModes: ["FULL_TIME", "HYBRID"],
};

const baseJob = {
  status: "OPEN",
  industry: "互联网 / 软件",
  cities: ["上海", "杭州"],
  degreeRequirement: "本科及以上",
  majorRequirements: ["计算机", "软件工程"],
  skillKeywords: ["Java", "Spring", "数据库"],
  recruitmentType: "AUTUMN",
  targetAudience: "FRESH_GRADUATE",
  experienceLevel: "NO_EXPERIENCE",
  workMode: "FULL_TIME",
  deadline: futureDeadline(),
};

describe("scoreJobForUser", () => {
  test("prioritizes open undergraduate jobs matching major and city", () => {
    const result = scoreJobForUser({
      user: baseUser,
      job: baseJob,
    });

    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.reasons).toContain("专业匹配");
    expect(result.reasons).toContain("城市匹配");
    expect(result.reasons).toContain("技能匹配");
    expect(result.gaps).not.toContain("岗位已截止或未开放");
  });

  test("prioritizes autumn jobs for fresh graduates over junior social jobs", () => {
    const autumnResult = scoreJobForUser({
      user: baseUser,
      job: baseJob,
    });
    const socialResult = scoreJobForUser({
      user: baseUser,
      job: {
        ...baseJob,
        recruitmentType: "SOCIAL",
        targetAudience: "JUNIOR_PROFESSIONAL",
        experienceLevel: "ONE_TO_THREE",
      },
    });

    expect(autumnResult.score).toBeGreaterThan(socialResult.score);
    expect(autumnResult.reasons).toContain("匹配你的招聘类型偏好：秋招");
  });

  test("prioritizes internship jobs for intern users", () => {
    const internshipResult = scoreJobForUser({
      user: {
        ...baseUser,
        identityType: "INTERN",
        targetRecruitmentTypes: ["INTERNSHIP"],
        preferredWorkModes: ["INTERNSHIP", "REMOTE"],
      },
      job: {
        ...baseJob,
        recruitmentType: "INTERNSHIP",
        targetAudience: "INTERN",
        experienceLevel: "NO_EXPERIENCE",
        workMode: "INTERNSHIP",
      },
    });
    const fullTimeResult = scoreJobForUser({
      user: {
        ...baseUser,
        identityType: "INTERN",
        targetRecruitmentTypes: ["INTERNSHIP"],
        preferredWorkModes: ["INTERNSHIP", "REMOTE"],
      },
      job: {
        ...baseJob,
        recruitmentType: "AUTUMN",
        targetAudience: "FRESH_GRADUATE",
        workMode: "FULL_TIME",
      },
    });

    expect(internshipResult.score).toBeGreaterThan(fullTimeResult.score);
    expect(internshipResult.reasons).toContain("工作方式匹配：实习");
  });

  test("prioritizes junior social jobs for users with two years of experience", () => {
    const socialResult = scoreJobForUser({
      user: {
        ...baseUser,
        identityType: "JUNIOR_PROFESSIONAL",
        workYears: 2,
        targetRecruitmentTypes: ["SOCIAL", "REFERRAL"],
        preferredWorkModes: ["HYBRID"],
      },
      job: {
        ...baseJob,
        recruitmentType: "SOCIAL",
        targetAudience: "JUNIOR_PROFESSIONAL",
        experienceLevel: "ONE_TO_THREE",
        workMode: "HYBRID",
      },
    });
    const campusResult = scoreJobForUser({
      user: {
        ...baseUser,
        identityType: "JUNIOR_PROFESSIONAL",
        workYears: 2,
        targetRecruitmentTypes: ["SOCIAL", "REFERRAL"],
        preferredWorkModes: ["HYBRID"],
      },
      job: {
        ...baseJob,
        recruitmentType: "AUTUMN",
        targetAudience: "FRESH_GRADUATE",
        experienceLevel: "NO_EXPERIENCE",
        workMode: "FULL_TIME",
      },
    });

    expect(socialResult.score).toBeGreaterThan(campusResult.score);
    expect(socialResult.reasons).toContain("经验要求匹配：1-3 年");
  });

  test("penalizes closed jobs even when recruitment type matches", () => {
    const result = scoreJobForUser({
      user: baseUser,
      job: {
        ...baseJob,
        status: "CLOSED",
        deadline: new Date(Date.now() - 1000 * 60 * 60),
      },
    });

    expect(result.score).toBeLessThan(90);
    expect(result.gaps).toContain("岗位已截止或未开放");
  });

  test("adds a gap when undergraduate users cannot apply", () => {
    const result = scoreJobForUser({
      user: baseUser,
      job: {
        ...baseJob,
        degreeRequirement: "硕士及以上",
      },
    });

    expect(result.score).toBeLessThan(90);
    expect(result.gaps).toContain("学历要求可能不匹配");
  });

  test("clamps score to the 0 to 100 range", () => {
    const result = scoreJobForUser({
      user: {
        ...baseUser,
        targetIndustries: [],
        targetCities: [],
        skills: [],
      },
      job: {
        ...baseJob,
        status: "CLOSED",
        industry: "医药 / 生物 / 化工",
        cities: ["北京"],
        degreeRequirement: "博士",
        majorRequirements: ["药学"],
        skillKeywords: ["临床研究"],
        deadline: new Date(Date.now() - 1000 * 60 * 60),
      },
    });

    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });
});
