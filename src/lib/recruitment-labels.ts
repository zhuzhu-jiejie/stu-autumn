import type {
  ExperienceLevel,
  IdentityType,
  ApplicationStatus,
  RecruitmentSeason,
  RecruitmentType,
  RecruitingExperienceType,
  TargetAudience,
  WorkMode,
} from "@prisma/client";

export const recruitmentTypeLabels: Record<RecruitmentType, string> = {
  CAMPUS: "校招",
  AUTUMN: "秋招",
  SPRING: "春招",
  INTERNSHIP: "实习",
  SOCIAL: "社招",
  SUPPLEMENTARY: "补录",
  REFERRAL: "内推",
};

export const applicationStatusLabels: Record<ApplicationStatus, string> = {
  INTERESTED: "感兴趣",
  SAVED: "已收藏",
  PREPARING: "准备中",
  APPLIED: "已投递",
  WRITTEN_TEST: "笔试",
  INTERVIEW: "面试",
  OFFER: "Offer",
  REJECTED: "已拒",
  WITHDRAWN: "已放弃",
  ENDED: "已结束",
};

export const targetAudienceLabels: Record<TargetAudience, string> = {
  STUDENT: "在校生",
  FRESH_GRADUATE: "应届生",
  INTERN: "实习生",
  JUNIOR_PROFESSIONAL: "0-3 年新人",
  ANY: "不限",
};

export const experienceLevelLabels: Record<ExperienceLevel, string> = {
  NO_EXPERIENCE: "无经验",
  ZERO_TO_ONE: "0-1 年",
  ONE_TO_THREE: "1-3 年",
  ANY: "不限",
};

export const recruitmentSeasonLabels: Record<RecruitmentSeason, string> = {
  AUTUMN: "秋招",
  SPRING: "春招",
  SUMMER_INTERNSHIP: "暑期实习",
  DAILY: "日常招聘",
  ANY: "不限",
};

export const workModeLabels: Record<WorkMode, string> = {
  FULL_TIME: "全职",
  INTERNSHIP: "实习",
  REMOTE: "远程",
  HYBRID: "混合",
  ONSITE: "现场",
};

export const identityTypeLabels: Record<IdentityType, string> = {
  STUDENT: "在校生",
  FRESH_GRADUATE: "应届生",
  INTERN: "实习生",
  JUNIOR_PROFESSIONAL: "0-3 年职场新人",
};

export const recruitingExperienceTypeLabels: Record<RecruitingExperienceType, string> = {
  WRITTEN_TEST: "笔试经验",
  INTERVIEW: "面试经验",
  INTERNSHIP: "实习经验",
  SOCIAL_RECRUITMENT: "社招经验",
  REFERRAL: "内推经验",
  TRANSFER: "转岗经验",
  OFFER_REVIEW: "Offer 复盘",
  ONBOARDING: "入职体验",
};

export const campusRecruitmentTypes: RecruitmentType[] = [
  "CAMPUS",
  "AUTUMN",
  "SPRING",
  "SUPPLEMENTARY",
];

export const internshipRecruitmentTypes: RecruitmentType[] = ["INTERNSHIP"];
export const socialRecruitmentTypes: RecruitmentType[] = ["SOCIAL", "REFERRAL"];
