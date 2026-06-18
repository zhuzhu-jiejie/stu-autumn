import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Flag, ShieldCheck } from "lucide-react";
import { CompanyTypeBadge, StatusBadge } from "@/components/status-badge";
import { prisma } from "@/lib/prisma";
import { recruitmentTypeLabels } from "@/lib/recruitment-labels";

export const dynamic = "force-dynamic";

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      jobs: {
        orderBy: [{ status: "asc" }, { deadline: "asc" }],
      },
      experiences: {
        where: { status: "PUBLISHED" },
        include: {
          job: {
            select: { title: true, jobFamily: true },
          },
        },
        orderBy: { helpfulCount: "desc" },
        take: 6,
      },
      sources: {
        orderBy: { fetchedAt: "desc" },
        take: 3,
      },
    },
  });

  if (!company) {
    notFound();
  }

  return (
    <div className="page-shell">
      <section className="detail-hero">
        <div>
          <div className="badge-row">
            <CompanyTypeBadge companyType={company.companyType} />
            <StatusBadge status={company.status} />
            {company.activeRecruitmentTypes.map((type) => (
              <span className="type-badge" key={type}>
                {recruitmentTypeLabels[type]}
              </span>
            ))}
          </div>
          <h1>{company.name}</h1>
          <p>
            {company.industry} / {company.majorSummary}
          </p>
          <div className="detail-actions">
            <a href={company.careerUrl} target="_blank" rel="noreferrer">
              综合招聘入口
              <ExternalLink aria-hidden="true" size={16} />
            </a>
            {company.campusUrl ? (
              <a href={company.campusUrl} target="_blank" rel="noreferrer">
                校招入口
              </a>
            ) : null}
            {company.internshipUrl ? (
              <a href={company.internshipUrl} target="_blank" rel="noreferrer">
                实习入口
              </a>
            ) : null}
            {company.socialRecruitmentUrl ? (
              <a href={company.socialRecruitmentUrl} target="_blank" rel="noreferrer">
                社招入口
              </a>
            ) : null}
            {company.websiteUrl ? (
              <a href={company.websiteUrl} target="_blank" rel="noreferrer">
                企业官网
              </a>
            ) : null}
            <Link href={`/jobs?company=${encodeURIComponent(company.name)}`}>查看相关职位</Link>
          </div>
        </div>
        <aside className="trust-box">
          <ShieldCheck aria-hidden="true" size={24} />
          <strong>{company.sourceConfidence}%</strong>
          <span>来源可信度</span>
          <small>最后确认：{company.lastVerifiedAt.toLocaleString("zh-CN")}</small>
        </aside>
      </section>

      <section className="detail-grid">
        <div className="panel span-2">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Jobs</p>
              <h2>职位列表</h2>
            </div>
            <span>{company.jobs.length} 个职位</span>
          </div>
          <div className="table-list">
            {company.jobs.map((job) => (
              <article key={job.id} className="table-row">
                <div>
                  <Link href={`/jobs/${job.id}`}>{job.title}</Link>
                  <small>
                    {recruitmentTypeLabels[job.recruitmentType]} / {job.cities.join(" / ")} / {job.degreeRequirement}
                  </small>
                </div>
                <StatusBadge status={job.status} />
                <span>{job.deadline ? job.deadline.toLocaleDateString("zh-CN") : "未公布截止"}</span>
              </article>
            ))}
          </div>
        </div>

        <aside className="panel">
          <div className="panel-heading compact">
            <Flag aria-hidden="true" size={20} />
            <h2>官方情报</h2>
          </div>
          <dl className="detail-facts">
            <div>
              <dt>招聘状态</dt>
              <dd>
                <StatusBadge status={company.status} />
              </dd>
            </div>
            <div>
              <dt>招聘渠道</dt>
              <dd>{company.recruitmentChannels.join(" / ") || "待补充"}</dd>
            </div>
            <div>
              <dt>本科可投</dt>
              <dd>{company.undergraduateOpen ? "是" : "暂未确认"}</dd>
            </div>
            <div>
              <dt>来源记录</dt>
              <dd>{company.sources.length} 条</dd>
            </div>
          </dl>
        </aside>

        <div className="panel span-2">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Experience</p>
              <h2>相关经验</h2>
            </div>
            <Link href={`/experiences?company=${encodeURIComponent(company.name)}`}>查看更多</Link>
          </div>
          <div className="experience-mini-list">
            {company.experiences.length === 0 ? (
              <p className="empty-copy">还没有同学发布经验，后续可以从这里补充笔试、面试、实习和社招信息。</p>
            ) : (
              company.experiences.map((experience) => (
                <article key={experience.id}>
                  <strong>
                    {experience.major} / {experience.job?.title ?? "通用职位"}
                  </strong>
                  <p>{experience.content}</p>
                  <span>
                    {experience.applicationYear} / 有用 {experience.helpfulCount}
                  </span>
                </article>
              ))
            )}
          </div>
        </div>

        <aside className="panel trust-panel">
          <h2>纠错反馈</h2>
          <p>如果官网入口、截止时间或职位状态不准确，后续会进入待发布变更，由管理员确认后更新前台数据。</p>
        </aside>
      </section>
    </div>
  );
}
