import type { RecruitmentType, SourceType } from "@prisma/client";

type ApplicationSnapshotJob = {
  title: string;
  recruitmentType: RecruitmentType;
  sourceUrl: string;
  sourceType: SourceType;
  company: {
    name: string;
  };
};

export function buildApplicationSourceSnapshot(job: ApplicationSnapshotJob) {
  return {
    jobTitle: job.title,
    companyName: job.company.name,
    recruitmentType: job.recruitmentType,
    sourceUrl: job.sourceUrl,
    sourceType: job.sourceType,
    capturedAt: new Date().toISOString(),
  };
}
