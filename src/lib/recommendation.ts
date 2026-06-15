import {
  experienceLevelLabels,
  recruitmentTypeLabels,
  targetAudienceLabels,
  workModeLabels,
} from "./recruitment-labels";

type RecommendationUser = {
  major: string;
  degree: string;
  targetIndustries: string[];
  targetCities: string[];
  skills: string[];
  identityType?: string | null;
  workYears?: number | null;
  targetRecruitmentTypes?: string[];
  preferredWorkModes?: string[];
  availableStartDate?: Date | null;
};

type RecommendationJob = {
  status: string;
  industry: string;
  cities: string[];
  degreeRequirement: string;
  majorRequirements: string[];
  skillKeywords: string[];
  recruitmentType?: string | null;
  targetAudience?: string | null;
  experienceLevel?: string | null;
  workMode?: string | null;
  availableStartDate?: Date | null;
  deadline?: Date | null;
};

type ScoreJobInput = {
  user: RecommendationUser;
  job: RecommendationJob;
};

type ScoreJobResult = {
  score: number;
  reasons: string[];
  gaps: string[];
};

const CLOSED_STATUSES = new Set(["CLOSED", "NOT_OPEN"]);

export function scoreJobForUser({ user, job }: ScoreJobInput): ScoreJobResult {
  const reasons: string[] = [];
  const gaps: string[] = [];
  let score = 0;

  if (matchesMajor(user.major, job.majorRequirements)) {
    score += 30;
    reasons.push("专业匹配");
  } else {
    gaps.push("专业要求可能不匹配");
  }

  const matchedSkillCount = countOverlap(user.skills, job.skillKeywords);
  if (matchedSkillCount > 0) {
    score += Math.min(20, matchedSkillCount * 10);
    reasons.push("技能匹配");
  } else {
    gaps.push("技能关键词重合较少");
  }

  if (user.targetIndustries.includes(job.industry)) {
    score += 15;
    reasons.push("行业匹配");
  }

  if (countOverlap(user.targetCities, job.cities) > 0) {
    score += 15;
    reasons.push("城市匹配");
  } else {
    gaps.push("城市偏好可能不匹配");
  }

  if (canUndergraduateApply(user.degree, job.degreeRequirement)) {
    score += 10;
    reasons.push("学历可投");
  } else {
    score -= 55;
    gaps.push("学历要求可能不匹配");
  }

  score += scoreRecruitmentType(user, job, reasons, gaps);
  score += scoreTargetAudience(user, job, reasons, gaps);
  score += scoreExperienceLevel(user, job, reasons, gaps);
  score += scoreWorkMode(user, job, reasons, gaps);

  if (isOpenAndCurrent(job)) {
    score += 10;
    reasons.push("岗位仍在开放");
  } else {
    score -= 70;
    gaps.push("岗位已截止或未开放");
  }

  return {
    score: clamp(score, 0, 100),
    reasons,
    gaps,
  };
}

function scoreRecruitmentType(
  user: RecommendationUser,
  job: RecommendationJob,
  reasons: string[],
  gaps: string[]
) {
  if (!job.recruitmentType || !user.targetRecruitmentTypes?.length) {
    return 0;
  }

  if (user.targetRecruitmentTypes.includes(job.recruitmentType)) {
    const label = labelFor(recruitmentTypeLabels, job.recruitmentType);
    reasons.push(`匹配你的招聘类型偏好：${label}`);
    return 18;
  }

  gaps.push("招聘类型不在你的优先范围内");
  return -18;
}

function scoreTargetAudience(
  user: RecommendationUser,
  job: RecommendationJob,
  reasons: string[],
  gaps: string[]
) {
  if (!job.targetAudience || !user.identityType) {
    return 0;
  }

  if (job.targetAudience === "ANY" || identityMatchesAudience(user.identityType, job.targetAudience)) {
    const label = labelFor(targetAudienceLabels, job.targetAudience);
    reasons.push(`目标人群匹配：${label}`);
    return 14;
  }

  gaps.push("目标人群可能不匹配");
  return -14;
}

function scoreExperienceLevel(
  user: RecommendationUser,
  job: RecommendationJob,
  reasons: string[],
  gaps: string[]
) {
  if (!job.experienceLevel) {
    return 0;
  }

  if (experienceMatches(user.workYears, job.experienceLevel)) {
    const label = labelFor(experienceLevelLabels, job.experienceLevel);
    reasons.push(`经验要求匹配：${label}`);
    return 12;
  }

  gaps.push("经验年限可能不匹配");
  return -10;
}

function scoreWorkMode(user: RecommendationUser, job: RecommendationJob, reasons: string[], gaps: string[]) {
  if (!job.workMode || !user.preferredWorkModes?.length) {
    return 0;
  }

  if (user.preferredWorkModes.includes(job.workMode)) {
    const label = labelFor(workModeLabels, job.workMode);
    reasons.push(`工作方式匹配：${label}`);
    return 8;
  }

  gaps.push("工作方式不在你的偏好内");
  return -8;
}

function identityMatchesAudience(identityType: string, targetAudience: string) {
  if (targetAudience === "STUDENT") return identityType === "STUDENT";
  if (targetAudience === "FRESH_GRADUATE") return identityType === "FRESH_GRADUATE";
  if (targetAudience === "INTERN") return identityType === "INTERN" || identityType === "STUDENT";
  if (targetAudience === "JUNIOR_PROFESSIONAL") return identityType === "JUNIOR_PROFESSIONAL";
  return false;
}

function experienceMatches(workYears: number | null | undefined, experienceLevel: string) {
  const years = workYears ?? 0;

  if (experienceLevel === "ANY") return true;
  if (experienceLevel === "NO_EXPERIENCE") return years === 0;
  if (experienceLevel === "ZERO_TO_ONE") return years >= 0 && years <= 1;
  if (experienceLevel === "ONE_TO_THREE") return years >= 1 && years <= 3;

  return false;
}

function matchesMajor(userMajor: string, requirements: string[]) {
  return requirements.some((requirement) => {
    if (requirement.includes("不限")) {
      return true;
    }

    return requirement.includes(userMajor) || userMajor.includes(requirement);
  });
}

function canUndergraduateApply(userDegree: string, degreeRequirement: string) {
  if (!userDegree.includes("本科")) {
    return true;
  }

  return degreeRequirement.includes("本科") || degreeRequirement.includes("不限");
}

function isOpenAndCurrent(job: RecommendationJob) {
  if (CLOSED_STATUSES.has(job.status)) {
    return false;
  }

  if (!job.deadline) {
    return true;
  }

  return job.deadline.getTime() > Date.now();
}

function countOverlap(left: string[], right: string[]) {
  const normalizedRight = right.map((item) => item.toLowerCase());

  return left.filter((item) => normalizedRight.includes(item.toLowerCase())).length;
}

function labelFor(labels: Record<string, string>, value: string) {
  return labels[value] ?? value;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
