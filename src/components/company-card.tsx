import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { RecruitmentType } from "@prisma/client";
import { recruitmentTypeLabels } from "@/lib/recruitment-labels";
import { CompanyTypeBadge, StatusBadge } from "./status-badge";

type CompanyCardProps = {
  company: {
    id: string;
    name: string;
    logoUrl: string | null;
    industry: string;
    companyType: string;
    careerUrl: string;
    activeRecruitmentTypes?: RecruitmentType[];
    status: string;
    sourceConfidence: number;
    lastVerifiedAt: Date;
    undergraduateOpen: boolean;
    majorSummary: string;
    _count: {
      jobs: number;
    };
  };
};

export function CompanyCard({ company }: CompanyCardProps) {
  return (
    <article className="company-card">
      <div className="company-card-head">
        <div className="logo-fallback" aria-hidden="true">
          {company.logoUrl ? "" : company.name.slice(0, 1)}
        </div>
        <div>
          <Link href={`/companies/${company.id}`} className="company-title">
            {company.name}
          </Link>
          <div className="badge-row">
            <CompanyTypeBadge companyType={company.companyType} />
            <StatusBadge status={company.status} />
            {company.activeRecruitmentTypes?.map((type) => (
              <span className="type-badge" key={type}>
                {recruitmentTypeLabels[type]}
              </span>
            ))}
          </div>
        </div>
      </div>
      <dl className="company-facts">
        <div>
          <dt>行业赛道</dt>
          <dd>{company.industry}</dd>
        </div>
        <div>
          <dt>职位数量</dt>
          <dd>{company._count.jobs}</dd>
        </div>
        <div>
          <dt>本科可投</dt>
          <dd>{company.undergraduateOpen ? "是" : "暂未确认"}</dd>
        </div>
        <div>
          <dt>可信度</dt>
          <dd>{company.sourceConfidence}%</dd>
        </div>
      </dl>
      <p>{company.majorSummary}</p>
      <div className="company-card-actions">
        <span>更新于 {company.lastVerifiedAt.toLocaleDateString("zh-CN")}</span>
        <a href={company.careerUrl} target="_blank" rel="noreferrer">
          官网入口
          <ExternalLink aria-hidden="true" size={15} />
        </a>
      </div>
    </article>
  );
}
