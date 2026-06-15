import Link from "next/link";
import { CompanyTypeBadge, StatusBadge } from "./status-badge";

type JobCardProps = {
  job: {
    id: string;
    title: string;
    jobFamily: string;
    cities: string;
    degreeRequirement: string;
    majorRequirements: string;
    status: string;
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
  const cities = parseList(job.cities);
  const majors = parseList(job.majorRequirements);

  return (
    <article className="job-card">
      <div className="job-card-main">
        <div>
          <Link href={`/jobs/${job.id}`} className="job-title">{job.title}</Link>
          <p>{job.company.name} · {job.company.industry}</p>
        </div>
        {typeof matchScore === "number" ? <strong className="match-score">{matchScore}%</strong> : null}
      </div>
      <div className="badge-row">
        <CompanyTypeBadge companyType={job.company.companyType} />
        <StatusBadge status={job.status} />
      </div>
      <dl className="company-facts">
        <div>
          <dt>城市</dt>
          <dd>{cities.join(" / ")}</dd>
        </div>
        <div>
          <dt>学历</dt>
          <dd>{job.degreeRequirement}</dd>
        </div>
        <div>
          <dt>专业</dt>
          <dd>{majors.slice(0, 2).join(" / ")}</dd>
        </div>
        <div>
          <dt>截止</dt>
          <dd>{job.deadline ? job.deadline.toLocaleDateString("zh-CN") : "未公布"}</dd>
        </div>
      </dl>
    </article>
  );
}

function parseList(value: string) {
  try {
    return JSON.parse(value) as string[];
  } catch {
    return [];
  }
}
