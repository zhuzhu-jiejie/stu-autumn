import type { Prisma } from "@prisma/client";
import { BriefcaseBusiness } from "lucide-react";
import { JobCard } from "@/components/job-card";
import { demoUserProfile } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";
import { scoreJobForUser } from "@/lib/recommendation";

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
  ["DATA", "数据分析"]
];

type JobSearchParams = {
  q?: string;
  jobFamily?: string;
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
        select: { name: true, industry: true, companyType: true }
      }
    },
    orderBy: [{ status: "asc" }, { deadline: "asc" }]
  });

  const scoredJobs = jobs.map((job) => ({
    job,
    score: scoreJobForUser({
      user: {
        major: demoUserProfile.major,
        degree: demoUserProfile.degree,
        targetIndustries: demoUserProfile.targetIndustries,
        targetCities: demoUserProfile.targetCities,
        skills: demoUserProfile.skills
      },
      job: {
        status: job.status,
        industry: job.company.industry,
        cities: parseList(job.cities),
        degreeRequirement: job.degreeRequirement,
        majorRequirements: parseList(job.majorRequirements),
        skillKeywords: parseList(job.skillKeywords),
        deadline: job.deadline
      }
    }).score
  })).sort((a, b) => b.score - a.score);

  return (
    <div className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Job Library</p>
          <h1>岗位库</h1>
          <p>跨企业浏览岗位，按岗位族群、城市、专业、学历和开放状态筛选，并展示当前画像下的规则匹配度。</p>
        </div>
        <div className="heading-stat">
          <BriefcaseBusiness aria-hidden="true" size={22} />
          <strong>{jobs.length}</strong>
          <span>个岗位符合筛选</span>
        </div>
      </section>

      <form className="filter-bar job-filter">
        <input name="q" placeholder="搜索岗位、企业、专业关键词" defaultValue={params.q} aria-label="搜索岗位、企业、专业关键词" />
        <select name="jobFamily" defaultValue={params.jobFamily ?? ""} aria-label="按岗位族群筛选">
          <option value="">全部岗位</option>
          {jobFamilies.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <input name="city" placeholder="城市" defaultValue={params.city} aria-label="按城市筛选" />
        <input name="major" placeholder="专业关键词" defaultValue={params.major} aria-label="按专业筛选" />
        <button type="submit">筛选</button>
      </form>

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

  if (params.q) {
    filters.push({
      OR: [
        { title: { contains: params.q } },
        { description: { contains: params.q } },
        { company: { name: { contains: params.q } } }
      ]
    });
  }

  if (params.company) {
    filters.push({ company: { name: params.company } });
  }

  if (params.jobFamily) {
    filters.push({ jobFamily: params.jobFamily as Prisma.EnumJobFamilyFilter["equals"] });
  }

  if (params.status) {
    filters.push({ status: params.status as Prisma.EnumRecruitmentStatusFilter["equals"] });
  }

  if (params.city) {
    filters.push({ cities: { contains: params.city } });
  }

  if (params.degree) {
    filters.push({ degreeRequirement: { contains: params.degree } });
  }

  if (params.major) {
    filters.push({ majorRequirements: { contains: params.major } });
  }

  return filters.length > 0 ? { AND: filters } : {};
}

function parseList(value: string) {
  try {
    return JSON.parse(value) as string[];
  } catch {
    return [];
  }
}
