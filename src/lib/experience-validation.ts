import {
  ExperienceResult,
  ExperienceStage,
  IdentityType,
  RecruitingExperienceType,
  RecruitmentType,
} from "@prisma/client";
import { normalizeText, pickEnumValue, requireFields } from "./security";

type RawExperiencePayload = Record<string, unknown>;

export type ValidExperiencePayload = {
  companyId: string;
  jobId: string | null;
  major: string;
  degree: string;
  applicationYear: number;
  batch: string;
  stage: ExperienceStage;
  resultStatus: ExperienceResult;
  experienceType: RecruitingExperienceType;
  candidateType: IdentityType;
  workYears: number | null;
  recruitmentType: RecruitmentType;
  content: string;
  isAnonymous: boolean;
};

export function validateExperiencePayload(raw: RawExperiencePayload): ValidExperiencePayload {
  const payload = {
    companyId: normalizeText(raw.companyId),
    jobId: normalizeText(raw.jobId),
    major: normalizeText(raw.major),
    degree: normalizeText(raw.degree),
    applicationYear: Number(normalizeText(raw.applicationYear)),
    batch: normalizeText(raw.batch),
    stage: pickEnumValue(raw.stage, Object.values(ExperienceStage)),
    resultStatus: pickEnumValue(raw.resultStatus, Object.values(ExperienceResult)),
    experienceType: pickEnumValue(raw.experienceType, Object.values(RecruitingExperienceType)),
    candidateType: pickEnumValue(raw.candidateType, Object.values(IdentityType)),
    workYears: normalizeText(raw.workYears),
    recruitmentType: pickEnumValue(raw.recruitmentType, Object.values(RecruitmentType)),
    content: normalizeText(raw.content),
    isAnonymous: normalizeText(raw.isAnonymous) !== "false",
  };

  requireFields(payload, ["companyId", "major", "degree", "batch", "content"]);

  if (!Number.isInteger(payload.applicationYear)) {
    throw new Error("applicationYear is required");
  }

  if (!payload.stage) {
    throw new Error("stage is invalid");
  }

  if (!payload.resultStatus) {
    throw new Error("resultStatus is invalid");
  }

  if (!payload.experienceType) {
    throw new Error("experienceType is invalid");
  }

  if (!payload.candidateType) {
    throw new Error("candidateType is invalid");
  }

  if (!payload.recruitmentType) {
    throw new Error("recruitmentType is invalid");
  }

  const workYears = payload.workYears.length > 0 ? Number(payload.workYears) : null;
  if (workYears !== null && (!Number.isInteger(workYears) || workYears < 0)) {
    throw new Error("workYears must be a non-negative integer");
  }

  if (payload.candidateType === IdentityType.JUNIOR_PROFESSIONAL && (workYears === null || workYears > 3)) {
    throw new Error("workYears must be between 0 and 3");
  }

  return {
    ...payload,
    jobId: payload.jobId || null,
    stage: payload.stage,
    resultStatus: payload.resultStatus,
    experienceType: payload.experienceType,
    candidateType: payload.candidateType,
    recruitmentType: payload.recruitmentType,
    workYears,
  };
}
