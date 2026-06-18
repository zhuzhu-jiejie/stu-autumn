import Link from "next/link";
import type { IdentityType, RecruitingExperienceType, RecruitmentType } from "@prisma/client";
import {
  identityTypeLabels,
  recruitingExperienceTypeLabels,
  recruitmentTypeLabels,
} from "@/lib/recruitment-labels";

type ExperienceCardProps = {
  experience: {
    id: string;
    isAnonymous: boolean;
    major: string;
    degree: string;
    applicationYear: number;
    batch: string;
    stage: string;
    resultStatus: string;
    experienceType: RecruitingExperienceType;
    candidateType: IdentityType;
    workYears: number | null;
    recruitmentType: RecruitmentType;
    content: string;
    helpfulCount: number;
    company: {
      id: string;
      name: string;
    };
    job: {
      id: string;
      title: string;
    } | null;
  };
};

const stageLabels: Record<string, string> = {
  WRITTEN_TEST: "笔试",
  FIRST_INTERVIEW: "一面",
  SECOND_INTERVIEW: "二面",
  HR_INTERVIEW: "HR 面",
  OFFER: "Offer",
  REJECTED: "已挂",
};

export function ExperienceCard({ experience }: ExperienceCardProps) {
  return (
    <article className="experience-card">
      <div className="experience-head">
        <div>
          <Link href={`/companies/${experience.company.id}`} className="company-title">
            {experience.company.name}
          </Link>
          <p>
            {experience.job ? experience.job.title : "通用职位"} / {stageLabels[experience.stage] ?? experience.stage}
          </p>
        </div>
        <span className="type-badge">{experience.isAnonymous ? "匿名展示" : "实名展示"}</span>
      </div>
      <div className="badge-row">
        <span className="type-badge">{recruitingExperienceTypeLabels[experience.experienceType]}</span>
        <span className="type-badge">{recruitmentTypeLabels[experience.recruitmentType]}</span>
        <span className="type-badge">{identityTypeLabels[experience.candidateType]}</span>
        {experience.workYears !== null ? <span className="type-badge">{experience.workYears} 年经验</span> : null}
      </div>
      <p>{experience.content}</p>
      <div className="experience-meta">
        <span>
          {experience.major} / {experience.degree}
        </span>
        <span>
          {experience.applicationYear} / {experience.batch}
        </span>
        <span>有用 {experience.helpfulCount}</span>
      </div>
    </article>
  );
}
