import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Sparkles } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { demoUserProfile } from "@/lib/demo-user";
import { createMockAiAdvice } from "@/lib/mock-ai";
import { prisma } from "@/lib/prisma";
import { scoreJobForUser } from "@/lib/recommendation";
import {
  experienceLevelLabels,
  recruitmentSeasonLabels,
  recruitmentTypeLabels,
  targetAudienceLabels,
  workModeLabels,
} from "@/lib/recruitment-labels";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      company: true,
      experiences: {
        where: { status: "PUBLISHED" },
        orderBy: { helpfulCount: "desc" },
        take: 5,
      },
    },
  });

  if (!job) {
    notFound();
  }

  const score = scoreJobForUser({
    user: {
      major: demoUserProfile.major,
      degree: demoUserProfile.degree,
      targetIndustries: demoUserProfile.targetIndustries,
      targetCities: demoUserProfile.targetCities,
      skills: demoUserProfile.skills,
      identityType: "FRESH_GRADUATE",
      workYears: 0,
      targetRecruitmentTypes: ["AUTUMN", "SPRING", "INTERNSHIP"],
      preferredWorkModes: ["FULL_TIME", "HYBRID", "INTERNSHIP"],
    },
    job: {
      status: job.status,
      industry: job.company.industry,
      cities: job.cities,
      degreeRequirement: job.degreeRequirement,
      majorRequirements: job.majorRequirements,
      skillKeywords: job.skillKeywords,
      recruitmentType: job.recruitmentType,
      targetAudience: job.targetAudience,
      experienceLevel: job.experienceLevel,
      workMode: job.workMode,
      availableStartDate: job.availableStartDate,
      deadline: job.deadline,
    },
  });

  const aiAdvice = createMockAiAdvice({
    matchScore: score.score,
    reasons: score.reasons,
    gaps: score.gaps,
    jobDescription: job.description,
    userSkills: demoUserProfile.skills,
  });

  return (
    <div className="page-shell">
      <section className="detail-hero">
        <div>
          <div className="badge-row">
            <StatusBadge status={job.status} />
            <span className="type-badge">{recruitmentTypeLabels[job.recruitmentType]}</span>
            <span className="type-badge">{targetAudienceLabels[job.targetAudience]}</span>
            <span className="type-badge">{experienceLevelLabels[job.experienceLevel]}</span>
            <span className="type-badge">{workModeLabels[job.workMode]}</span>
          </div>
          <h1>{job.title}</h1>
          <p>
            {job.company.name} / {job.cities.join(" / ")} / {job.degreeRequirement}
          </p>
          <div className="detail-actions">
            <a href={job.applyUrl} target="_blank" rel="noreferrer">
              投递入口
              <ExternalLink aria-hidden="true" size={16} />
            </a>
            <Link href={`/companies/${job.companyId}`}>查看企业详情</Link>
          </div>
        </div>
        <aside className="trust-box">
          <Sparkles aria-hidden="true" size={24} />
          <strong>{score.score}%</strong>
          <span>规则匹配度</span>
          <small>{score.reasons.join(" / ") || "需要补充画像"}</small>
        </aside>
      </section>

      <section className="detail-grid">
        <div className="panel span-2">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Job Facts</p>
              <h2>职位事实</h2>
            </div>
            <span>
              {job.sourceType} / {job.lastSeenAt.toLocaleDateString("zh-CN")}
            </span>
          </div>
          <dl className="detail-facts facts-wide">
            <div>
              <dt>招聘类型</dt>
              <dd>{recruitmentTypeLabels[job.recruitmentType]}</dd>
            </div>
            <div>
              <dt>招聘季节</dt>
              <dd>{recruitmentSeasonLabels[job.season]}</dd>
            </div>
            <div>
              <dt>目标人群</dt>
              <dd>{targetAudienceLabels[job.targetAudience]}</dd>
            </div>
            <div>
              <dt>经验要求</dt>
              <dd>{experienceLevelLabels[job.experienceLevel]}</dd>
            </div>
            <div>
              <dt>工作方式</dt>
              <dd>{workModeLabels[job.workMode]}</dd>
            </div>
            <div>
              <dt>薪资范围</dt>
              <dd>{job.salaryRange ?? "未公布"}</dd>
            </div>
            <div>
              <dt>招聘人数</dt>
              <dd>{job.headcount ? `${job.headcount} 人` : "未公布"}</dd>
            </div>
            <div>
              <dt>实习转正</dt>
              <dd>{job.isConversionOpportunity ? "有机会" : "未标注"}</dd>
            </div>
            <div>
              <dt>每周出勤</dt>
              <dd>{job.weeklyAttendanceDays ? `${job.weeklyAttendanceDays} 天` : "不适用"}</dd>
            </div>
            <div>
              <dt>到岗时间</dt>
              <dd>{job.availableStartDate ? job.availableStartDate.toLocaleDateString("zh-CN") : "未公布"}</dd>
            </div>
            <div>
              <dt>专业要求</dt>
              <dd>{job.majorRequirements.join(" / ")}</dd>
            </div>
            <div>
              <dt>技能关键词</dt>
              <dd>{job.skillKeywords.join(" / ")}</dd>
            </div>
            <div>
              <dt>截止时间</dt>
              <dd>{job.deadline ? job.deadline.toLocaleDateString("zh-CN") : "未公布"}</dd>
            </div>
            <div>
              <dt>来源链接</dt>
              <dd>
                <a href={job.sourceUrl} target="_blank" rel="noreferrer">
                  查看来源
                </a>
              </dd>
            </div>
          </dl>
          <p className="job-description">{job.description}</p>
        </div>

        <aside className="panel ai-panel">
          <div className="panel-heading compact">
            <Sparkles aria-hidden="true" size={20} />
            <h2>AI 参考建议</h2>
          </div>
          <strong className="match-score large">{aiAdvice.matchPercentage}%</strong>
          <p>{aiAdvice.disclaimer}</p>
          <h3>符合项</h3>
          <ul>{aiAdvice.strengths.map((item) => <li key={item}>{item}</li>)}</ul>
          <h3>缺口项</h3>
          <ul>{aiAdvice.gaps.map((item) => <li key={item}>{item}</li>)}</ul>
        </aside>

        <div className="panel span-2">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Preparation</p>
              <h2>简历与准备计划</h2>
            </div>
          </div>
          <div className="prep-grid">
            <div>
              <h3>简历建议</h3>
              <ul>{aiAdvice.resumeAdvice.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div>
              <h3>准备计划</h3>
              <ul>{aiAdvice.preparationPlan.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </div>
        </div>

        <aside className="panel">
          <h2>相关经验</h2>
          <div className="experience-mini-list">
            {job.experiences.length === 0 ? (
              <p className="empty-copy">还没有相关经验。</p>
            ) : (
              job.experiences.map((experience) => (
                <article key={experience.id}>
                  <strong>{experience.major}</strong>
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
