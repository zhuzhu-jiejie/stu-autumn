type RecommendationUser = {
  major: string;
  degree: string;
  targetIndustries: string[];
  targetCities: string[];
  skills: string[];
};

type RecommendationJob = {
  status: string;
  industry: string;
  cities: string[];
  degreeRequirement: string;
  majorRequirements: string[];
  skillKeywords: string[];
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
    score -= 15;
    gaps.push("学历要求可能不匹配");
  }

  if (isOpenAndCurrent(job)) {
    score += 10;
    reasons.push("岗位仍在开放");
  } else {
    score -= 30;
    gaps.push("岗位已截止或未开放");
  }

  return {
    score: clamp(score, 0, 100),
    reasons,
    gaps
  };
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

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
