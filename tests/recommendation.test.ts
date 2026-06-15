import { describe, expect, test } from "vitest";
import { scoreJobForUser } from "../src/lib/recommendation";

const baseUser = {
  major: "软件工程",
  degree: "本科",
  targetIndustries: ["互联网 / 软件", "金融 / 银行 / 证券"],
  targetCities: ["上海", "深圳"],
  skills: ["Java", "数据库", "React"]
};

const baseJob = {
  status: "OPEN",
  industry: "互联网 / 软件",
  cities: ["上海", "杭州"],
  degreeRequirement: "本科及以上",
  majorRequirements: ["计算机", "软件工程"],
  skillKeywords: ["Java", "Spring", "数据库"],
  deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10)
};

describe("scoreJobForUser", () => {
  test("prioritizes open undergraduate jobs matching major and city", () => {
    const result = scoreJobForUser({
      user: baseUser,
      job: baseJob
    });

    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.reasons).toContain("专业匹配");
    expect(result.reasons).toContain("城市匹配");
    expect(result.reasons).toContain("技能匹配");
    expect(result.gaps).not.toContain("岗位已截止或未开放");
  });

  test("penalizes closed or expired jobs", () => {
    const result = scoreJobForUser({
      user: baseUser,
      job: {
        ...baseJob,
        status: "CLOSED",
        deadline: new Date(Date.now() - 1000 * 60 * 60)
      }
    });

    expect(result.score).toBeLessThan(70);
    expect(result.gaps).toContain("岗位已截止或未开放");
  });

  test("adds a gap when undergraduate users cannot apply", () => {
    const result = scoreJobForUser({
      user: baseUser,
      job: {
        ...baseJob,
        degreeRequirement: "硕士及以上"
      }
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
        skills: []
      },
      job: {
        ...baseJob,
        status: "CLOSED",
        industry: "医药 / 生物 / 化工",
        cities: ["北京"],
        degreeRequirement: "博士",
        majorRequirements: ["药学"],
        skillKeywords: ["临床研究"],
        deadline: new Date(Date.now() - 1000 * 60 * 60)
      }
    });

    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });
});
