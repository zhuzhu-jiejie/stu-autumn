import Link from "next/link";
import {
  ExperienceResult,
  ExperienceStage,
  IdentityType,
  RecruitingExperienceType,
  RecruitmentType,
  type Prisma,
} from "@prisma/client";
import { MessagesSquare } from "lucide-react";
import { ExperienceCard } from "@/components/experience-card";
import { prisma } from "@/lib/prisma";
import {
  identityTypeLabels,
  recruitingExperienceTypeLabels,
  recruitmentTypeLabels,
} from "@/lib/recruitment-labels";
import { normalizeText, pickEnumValue } from "@/lib/security";

export const dynamic = "force-dynamic";

type ExperienceSearchParams = {
  company?: string;
  major?: string;
  stage?: string;
  resultStatus?: string;
  experienceType?: string;
  candidateType?: string;
  recruitmentType?: string;
  year?: string;
};

const stageLabels = [
  ["WRITTEN_TEST", "笔试"],
  ["FIRST_INTERVIEW", "一面"],
  ["SECOND_INTERVIEW", "二面"],
  ["HR_INTERVIEW", "HR 面"],
  ["OFFER", "Offer"],
  ["REJECTED", "已挂"],
];

const resultLabels = [
  ["PASSED", "通过"],
  ["FAILED", "未通过"],
  ["WAITING", "等待中"],
  ["OFFER", "Offer"],
  ["WITHDRAWN", "已放弃"],
];

export default async function ExperiencesPage({ searchParams }: { searchParams: Promise<ExperienceSearchParams> }) {
  const params = await searchParams;
  const experiences = await prisma.experience.findMany({
    where: buildExperienceWhere(params),
    include: {
      company: { select: { id: true, name: true } },
      job: { select: { id: true, title: true } },
    },
    orderBy: [{ helpfulCount: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Experience</p>
          <h1>经验分享</h1>
          <p>按企业、职位、招聘类型、候选人身份和流程阶段沉淀真实投递经验，覆盖笔试、面试、实习、社招、内推和 Offer 复盘。</p>
        </div>
        <div className="heading-stat">
          <MessagesSquare aria-hidden="true" size={22} />
          <strong>{experiences.length}</strong>
          <span>条经验</span>
        </div>
      </section>

      <form className="filter-bar">
        <input name="company" placeholder="企业名称" defaultValue={params.company} />
        <input name="major" placeholder="专业" defaultValue={params.major} />
        <select name="experienceType" defaultValue={params.experienceType ?? ""}>
          <option value="">全部经验</option>
          {Object.entries(recruitingExperienceTypeLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="recruitmentType" defaultValue={params.recruitmentType ?? ""}>
          <option value="">全部招聘</option>
          {Object.entries(recruitmentTypeLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="candidateType" defaultValue={params.candidateType ?? ""}>
          <option value="">全部身份</option>
          {Object.entries(identityTypeLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="stage" defaultValue={params.stage ?? ""}>
          <option value="">全部阶段</option>
          {stageLabels.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="resultStatus" defaultValue={params.resultStatus ?? ""}>
          <option value="">全部结果</option>
          {resultLabels.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input name="year" placeholder="年份" defaultValue={params.year} />
        <Link className="link-button" href="/experiences/new">
          发布经验
        </Link>
      </form>

      <section className="experience-grid">
        {experiences.map((experience) => (
          <ExperienceCard key={experience.id} experience={experience} />
        ))}
      </section>
    </div>
  );
}

function buildExperienceWhere(params: ExperienceSearchParams): Prisma.ExperienceWhereInput {
  const filters: Prisma.ExperienceWhereInput[] = [{ status: "PUBLISHED" }];
  const company = normalizeText(params.company);
  const major = normalizeText(params.major);
  const stage = pickEnumValue(params.stage, Object.values(ExperienceStage));
  const resultStatus = pickEnumValue(params.resultStatus, Object.values(ExperienceResult));
  const experienceType = pickEnumValue(params.experienceType, Object.values(RecruitingExperienceType));
  const candidateType = pickEnumValue(params.candidateType, Object.values(IdentityType));
  const recruitmentType = pickEnumValue(params.recruitmentType, Object.values(RecruitmentType));

  if (company) {
    filters.push({ company: { name: { contains: company } } });
  }

  if (major) {
    filters.push({ major: { contains: major } });
  }

  if (stage) {
    filters.push({ stage });
  }

  if (resultStatus) {
    filters.push({ resultStatus });
  }

  if (experienceType) {
    filters.push({ experienceType });
  }

  if (candidateType) {
    filters.push({ candidateType });
  }

  if (recruitmentType) {
    filters.push({ recruitmentType });
  }

  if (params.year && Number.isInteger(Number(params.year))) {
    filters.push({ applicationYear: Number(params.year) });
  }

  return { AND: filters };
}
