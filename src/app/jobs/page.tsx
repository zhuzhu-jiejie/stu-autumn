import {
  ExperienceLevel,
  JobFamily,
  RecruitmentStatus,
  RecruitmentType,
  TargetAudience,
  WorkMode,
  type Prisma,
} from "@prisma/client";
import { BriefcaseBusiness } from "lucide-react";
import { JobCard } from "@/components/job-card";
import { demoUserProfile } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";
import { scoreJobForUser } from "@/lib/recommendation";
import { experienceLevelLabels, recruitmentTypeLabels, targetAudienceLabels, workModeLabels } from "@/lib/recruitment-labels";
import { normalizeText, pickEnumValue } from "@/lib/security";

const jobFamilies = [
  ["TECH", "技术研发"],
  ["PRODUCT", "产品"],
  ["OPERATIONS", "运营"],
  ["MARKETING", "市场"],
  ["SALES", "销售"],
  ["FINANCE", "财务"],
  ["LEGAL", "法务"],
  ["HR", "人力"],
  ["MANAGEMENT_TRAINEE", "管培生"],
  ["DESIGN", "设计"],
  ["SUPPLY_CHAIN", "供应链"],
  ["CUSTOMER_SUCCESS", "客户成功"],
  ["CONSULTING", "咨询"],
  ["DATA", "数据分析"],
] as const;

export const dynamic = "force-dynamic";

type JobSearchParams = {
  q?: string;
  jobFamily?: string;
  recruitmentType?: string;
  targetAudience?: string;
  experienceLevel?: string;
  workMode?: string;
  industry?: string;
  city?: string;
  status?: string;
  degree?: string;
  major?: string;
  company?: string;
};

export default async function JobsPage({ searchParams }: { searchParams: Promise<JobSearchParams> }) {
  const params = await searchParams;
  const where = buildJobWhere(params);
  const jobs = await prisma.job.findMany({
    where,
    include: {
      company: {
        select: { name: true, industry: true, companyType: true },
      },
    },
    orderBy: [{ status: "asc" }, { deadline: "asc" }],
  });

  const scoredJobs = jobs
    .map((job) => ({
      job,
      score: scoreJobForUser({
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
      }).score,
    }))
    .sort((a, b) => b.score - a.score);

  return (
    <div className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Job Library</p>
          <h1>职位库</h1>
          <p>跨企业浏览校招、实习和 0-3 年社招岗位，按岗位族群、城市、专业、学历和开放状态筛选，并展示当前画像下的规则匹配度。</p>
        </div>
        <div className="heading-stat">
          <BriefcaseBusiness aria-hidden="true" size={22} />
          <strong>{jobs.length}</strong>
          <span>个职位符合筛选</span>
        </div>
      </section>

      <form className="filter-bar job-filter">
        <input name="q" placeholder="搜索职位、企业、专业关键词" defaultValue={params.q} aria-label="搜索职位、企业、专业关键词" />
        <select name="recruitmentType" defaultValue={params.recruitmentType ?? ""} aria-label="按招聘类型筛选">
          <option value="">全部招聘</option>
          {Object.entries(recruitmentTypeLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="targetAudience" defaultValue={params.targetAudience ?? ""} aria-label="按目标人群筛选">
          <option value="">全部人群</option>
          {Object.entries(targetAudienceLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="experienceLevel" defaultValue={params.experienceLevel ?? ""} aria-label="按经验要求筛选">
          <option value="">全部经验</option>
          {Object.entries(experienceLevelLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="workMode" defaultValue={params.workMode ?? ""} aria-label="按工作方式筛选">
          <option value="">全部方式</option>
          {Object.entries(workModeLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="jobFamily" defaultValue={params.jobFamily ?? ""} aria-label="按岗位族群筛选">
          <option value="">全部岗位</option>
          {jobFamilies.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input name="city" placeholder="城市" defaultValue={params.city} aria-label="按城市筛选" />
        <input name="major" placeholder="专业关键词" defaultValue={params.major} aria-label="按专业筛选" />
        <button type="submit">筛选</button>
      </form>

      <section className="result-toolbar">
        <span>规则匹配度已综合招聘类型、目标人群、经验要求、工作方式和基础画像。</span>
        <span>AI 只用于解释建议，不生成招聘事实。</span>
      </section>

      <section className="job-grid">
        {scoredJobs.map(({ job, score }) => (
          <JobCard key={job.id} job={job} matchScore={score} />
        ))}
      </section>
    </div>
  );
}

function buildJobWhere(params: JobSearchParams): Prisma.JobWhereInput {
  const filters: Prisma.JobWhereInput[] = [];
  const query = normalizeText(params.q);
  const company = normalizeText(params.company);
  const city = normalizeText(params.city);
  const degree = normalizeText(params.degree);
  const major = normalizeText(params.major);
  const recruitmentType = pickEnumValue(params.recruitmentType, Object.values(RecruitmentType));
  const targetAudience = pickEnumValue(params.targetAudience, Object.values(TargetAudience));
  const experienceLevel = pickEnumValue(params.experienceLevel, Object.values(ExperienceLevel));
  const workMode = pickEnumValue(params.workMode, Object.values(WorkMode));
  const jobFamily = pickEnumValue(params.jobFamily, Object.values(JobFamily));
  const status = pickEnumValue(params.status, Object.values(RecruitmentStatus));

  if (query) {
    filters.push({
      OR: [{ title: { contains: query } }, { description: { contains: query } }, { company: { name: { contains: query } } }],
    });
  }

  if (company) {
    filters.push({ company: { name: company } });
  }

  if (recruitmentType) {
    filters.push({ recruitmentType });
  }

  if (targetAudience) {
    filters.push({ targetAudience });
  }

  if (experienceLevel) {
    filters.push({ experienceLevel });
  }

  if (workMode) {
    filters.push({ workMode });
  }

  if (jobFamily) {
    filters.push({ jobFamily });
  }

  if (status) {
    filters.push({ status });
  }

  if (city) {
    filters.push({ cities: { has: city } });
  }

  if (degree) {
    filters.push({ degreeRequirement: { contains: degree } });
  }

  if (major) {
    filters.push({ majorRequirements: { has: major } });
  }

  return filters.length > 0 ? { AND: filters } : {};
}
