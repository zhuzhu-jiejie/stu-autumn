type MockAiInput = {
  matchScore: number;
  reasons: string[];
  gaps: string[];
  jobDescription: string;
  userSkills: string[];
};

type MockAiAdvice = {
  matchPercentage: number;
  strengths: string[];
  gaps: string[];
  resumeAdvice: string[];
  preparationPlan: string[];
  disclaimer: string;
};

export function createMockAiAdvice(input: MockAiInput): MockAiAdvice {
  const matchPercentage = clamp(Math.round(input.matchScore), 0, 100);

  if (input.jobDescription.trim().length === 0) {
    return {
      matchPercentage,
      strengths: ["岗位 JD 暂缺，暂不生成具体能力判断"],
      gaps: ["补充岗位 JD 后再生成更准确的建议"],
      resumeAdvice: ["先完善个人画像、项目经历和技能关键词。"],
      preparationPlan: ["收藏岗位并等待官网或管理员补充 JD。"],
      disclaimer: "AI 输出为参考建议，不代表企业真实筛选标准。"
    };
  }

  const skills = input.userSkills.length > 0 ? input.userSkills.join("、") : "已有技能";

  return {
    matchPercentage,
    strengths: input.reasons.length > 0 ? input.reasons : ["已有画像与岗位存在部分匹配"],
    gaps: input.gaps.length > 0 ? input.gaps : ["继续补充项目量化结果和面试案例"],
    resumeAdvice: [
      `简历项目描述优先突出 ${skills} 与岗位职责的关联。`,
      "每段经历补充背景、行动、结果和可量化指标。",
      "把课程、实习或项目关键词与岗位 JD 中的核心能力对齐。"
    ],
    preparationPlan: [
      "第 1-2 天整理岗位 JD 关键词和企业业务线。",
      "第 3-5 天复盘相关项目，准备 2 个可展开讲述的案例。",
      "第 6-7 天进行笔试题型或面试问题专项练习。"
    ],
    disclaimer: "AI 输出为参考建议，不代表企业真实筛选标准。"
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
