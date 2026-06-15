import { describe, expect, test } from "vitest";
import { createMockAiAdvice } from "../src/lib/mock-ai";

describe("createMockAiAdvice", () => {
  test("returns structured advice from job and user context", () => {
    const advice = createMockAiAdvice({
      matchScore: 86,
      reasons: ["专业匹配", "技能匹配"],
      gaps: ["高并发项目经验不足"],
      jobDescription: "负责 Java 后端服务开发，参与数据库设计和系统稳定性建设。",
      userSkills: ["Java", "数据库"]
    });

    expect(advice.matchPercentage).toBe(86);
    expect(advice.strengths).toContain("专业匹配");
    expect(advice.gaps).toContain("高并发项目经验不足");
    expect(advice.resumeAdvice.length).toBeGreaterThan(0);
    expect(advice.preparationPlan.length).toBeGreaterThan(0);
    expect(advice.disclaimer).toContain("参考建议");
  });

  test("uses safe fallback when job description is missing", () => {
    const advice = createMockAiAdvice({
      matchScore: 52,
      reasons: [],
      gaps: [],
      jobDescription: "",
      userSkills: []
    });

    expect(advice.matchPercentage).toBe(52);
    expect(advice.strengths).toContain("岗位 JD 暂缺，暂不生成具体能力判断");
    expect(advice.gaps).toContain("补充岗位 JD 后再生成更准确的建议");
    expect(advice.resumeAdvice).toEqual(["先完善个人画像、项目经历和技能关键词。"]);
  });
});
