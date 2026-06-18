import type { ExperienceLevel, RecruitmentType, TargetAudience } from "@prisma/client";
import Link from "next/link";
import { JobCard } from "@/components/job-card";
import { CompanyCard } from "@/components/company-card";
import { prisma } from "@/lib/prisma";
import { recruitmentTypeLabels } from "@/lib/recruitment-labels";

type RecruitmentSectionPageProps = {
  title: string;
  description: string;
  recruitmentTypes: RecruitmentType[];
  targetAudiences?: TargetAudience[];
  experienceLevels?: ExperienceLevel[];
  highlights: string[];
};

export async function RecruitmentSectionPage({
  title,
  description,
  recruitmentTypes,
  targetAudiences,
  experienceLevels,
  highlights,
}: RecruitmentSectionPageProps) {
  const [jobs, companies, soonToCloseJobs, experiences] = await Promise.all([
    prisma.job.findMany({
      where: {
        recruitmentType: { in: recruitmentTypes },
        ...(targetAudiences ? { targetAudience: { in: targetAudiences } } : {}),
        ...(experienceLevels ? { experienceLevel: { in: experienceLevels } } : {}),
      },
      include: {
        company: { select: { name: true, industry: true, companyType: true } },
      },
      orderBy: [{ status: "asc" }, { deadline: "asc" }],
      take: 12,
    }),
    prisma.company.findMany({
      where: {
        activeRecruitmentTypes: { hasSome: recruitmentTypes },
      },
      include: {
        _count: { select: { jobs: true } },
      },
      orderBy: [{ status: "asc" }, { sourceConfidence: "desc" }],
      take: 6,
    }),
    prisma.job.findMany({
      where: {
        recruitmentType: { in: recruitmentTypes },
        deadline: { not: null },
        status: { in: ["OPEN", "CLOSING_SOON", "SUPPLEMENTARY"] },
      },
      include: {
        company: { select: { name: true } },
      },
      orderBy: { deadline: "asc" },
      take: 5,
    }),
    prisma.experience.findMany({
      where: {
        status: "PUBLISHED",
        recruitmentType: { in: recruitmentTypes },
      },
      include: {
        company: { select: { name: true } },
        job: { select: { title: true } },
      },
      orderBy: { helpfulCount: "desc" },
      take: 5,
    }),
  ]);

  return (
    <div className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">{recruitmentTypes.map((type) => recruitmentTypeLabels[type]).join(" / ")}</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="heading-stat">
          <strong>{jobs.length}</strong>
          <span>个职位可浏览</span>
        </div>
      </section>

      <section className="status-strip">
        {highlights.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </section>

      <section className="dashboard-grid">
        <div className="panel span-2">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Jobs</p>
              <h2>精选职位</h2>
            </div>
            <Link href={`/jobs?recruitmentType=${recruitmentTypes[0]}`}>查看职位库</Link>
          </div>
          <div className="job-grid">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>

        <aside className="panel">
          <div className="panel-heading compact">
            <h2>即将截止</h2>
          </div>
          <div className="deadline-list">
            {soonToCloseJobs.map((job) => (
              <Link key={job.id} href={`/jobs/${job.id}`}>
                <span>{job.deadline ? job.deadline.toLocaleDateString("zh-CN") : "未公布"}</span>
                <strong>{job.company.name}</strong>
                <small>{job.title}</small>
              </Link>
            ))}
          </div>
        </aside>

        <div className="panel span-2">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Companies</p>
              <h2>相关企业</h2>
            </div>
            <Link href="/companies">查看企业库</Link>
          </div>
          <section className="card-grid">
            {companies.map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
          </section>
        </div>

        <aside className="panel">
          <h2>最近经验</h2>
          <div className="experience-mini-list">
            {experiences.length === 0 ? (
              <p className="empty-copy">暂时没有相关经验。</p>
            ) : (
              experiences.map((experience) => (
                <article key={experience.id}>
                  <strong>
                    {experience.company.name} / {experience.job?.title ?? "通用职位"}
                  </strong>
                  <p>{experience.content}</p>
                  <span>有用 {experience.helpfulCount}</span>
                </article>
              ))
            )}
          </div>
        </aside>
      </section>
    </div>
  );
}
