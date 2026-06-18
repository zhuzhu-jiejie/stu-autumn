import Link from "next/link";
import type { ExperienceLevel, RecruitmentType, TargetAudience, WorkMode } from "@prisma/client";
import {
  experienceLevelLabels,
  recruitmentTypeLabels,
  targetAudienceLabels,
  workModeLabels,
} from "@/lib/recruitment-labels";
import { CompanyTypeBadge, StatusBadge } from "./status-badge";

type JobCardProps = {
  job: {
    id: string;
    title: string;
    jobFamily: string;
    cities: string[];
    degreeRequirement: string;
    majorRequirements: string[];
    status: string;
    recruitmentType?: RecruitmentType;
    targetAudience?: TargetAudience;
    experienceLevel?: ExperienceLevel;
    workMode?: WorkMode;
    deadline: Date | null;
    company: {
      name: string;
      industry: string;
      companyType: string;
    };
  };
  matchScore?: number;
};

export function JobCard({ job, matchScore }: JobCardProps) {
  return (
    <article className="job-card">
      <div className="job-card-main">
        <div>
          <Link href={`/jobs/${job.id}`} className="job-title">
            {job.title}
          </Link>
          <p>
            {job.company.name} / {job.company.industry}
          </p>
        </div>
        {typeof matchScore === "number" ? <strong className="match-score">{matchScore}%</strong> : null}
      </div>
      <div className="badge-row">
        <CompanyTypeBadge companyType={job.company.companyType} />
        <StatusBadge status={job.status} />
        {job.recruitmentType ? <span className="type-badge">{recruitmentTypeLabels[job.recruitmentType]}</span> : null}
        {job.targetAudience ? <span className="type-badge">{targetAudienceLabels[job.targetAudience]}</span> : null}
        {job.experienceLevel ? <span className="type-badge">{experienceLevelLabels[job.experienceLevel]}</span> : null}
        {job.workMode ? <span className="type-badge">{workModeLabels[job.workMode]}</span> : null}
      </div>
      <dl className="company-facts">
        <div>
          <dt>城市</dt>
          <dd>{job.cities.join(" / ")}</dd>
        </div>
        <div>
          <dt>学历</dt>
          <dd>{job.degreeRequirement}</dd>
        </div>
        <div>
          <dt>专业</dt>
          <dd>{job.majorRequirements.slice(0, 2).join(" / ")}</dd>
        </div>
        <div>
          <dt>截止</dt>
          <dd>{job.deadline ? job.deadline.toLocaleDateString("zh-CN") : "未公布"}</dd>
        </div>
      </dl>
    </article>
  );
}
