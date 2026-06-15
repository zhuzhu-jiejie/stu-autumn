import Link from "next/link";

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
  REJECTED: "已挂"
};

export function ExperienceCard({ experience }: ExperienceCardProps) {
  return (
    <article className="experience-card">
      <div className="experience-head">
        <div>
          <Link href={`/companies/${experience.company.id}`} className="company-title">{experience.company.name}</Link>
          <p>{experience.job ? experience.job.title : "通用岗位"} · {stageLabels[experience.stage] ?? experience.stage}</p>
        </div>
        <span className="type-badge">{experience.isAnonymous ? "匿名展示" : "实名展示"}</span>
      </div>
      <p>{experience.content}</p>
      <div className="experience-meta">
        <span>{experience.major} · {experience.degree}</span>
        <span>{experience.applicationYear} · {experience.batch}</span>
        <span>有用 {experience.helpfulCount}</span>
      </div>
    </article>
  );
}
