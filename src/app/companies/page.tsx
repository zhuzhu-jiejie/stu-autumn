import type { Prisma } from "@prisma/client";
import { Building2 } from "lucide-react";
import { CompanyCard } from "@/components/company-card";
import { FilterBar } from "@/components/filter-bar";
import { prisma } from "@/lib/prisma";

const companyTypes = [
  { label: "外企", value: "FOREIGN" },
  { label: "国央企", value: "STATE_OWNED" },
  { label: "私企", value: "PRIVATE" },
  { label: "事业单位", value: "PUBLIC_INSTITUTION" },
  { label: "合资企业", value: "JOINT_VENTURE" },
  { label: "上市公司", value: "LISTED" }
];

const statuses = [
  { label: "未开放", value: "NOT_OPEN" },
  { label: "已开放", value: "OPEN" },
  { label: "即将截止", value: "CLOSING_SOON" },
  { label: "已截止", value: "CLOSED" },
  { label: "补录中", value: "SUPPLEMENTARY" }
];

export const dynamic = "force-dynamic";

type CompanySearchParams = {
  q?: string;
  industry?: string;
  companyType?: string;
  status?: string;
  undergraduate?: string;
};

export default async function CompaniesPage({ searchParams }: { searchParams: Promise<CompanySearchParams> }) {
  const params = await searchParams;
  const where = buildCompanyWhere(params);
  const [companies, industries, totalOpen] = await Promise.all([
    prisma.company.findMany({
      where,
      orderBy: [{ status: "asc" }, { lastVerifiedAt: "desc" }],
      include: {
        _count: {
          select: { jobs: true }
        }
      }
    }),
    prisma.company.findMany({
      distinct: ["industry"],
      select: { industry: true },
      orderBy: { industry: "asc" }
    }),
    prisma.company.count({
      where: { status: { in: ["OPEN", "CLOSING_SOON", "SUPPLEMENTARY"] } }
    })
  ]);

  return (
    <div className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Company Directory</p>
          <h1>企业汇总</h1>
          <p>行业赛道优先，企业类型、招聘状态、官网入口和来源可信度清晰展示。</p>
        </div>
        <div className="heading-stat">
          <Building2 aria-hidden="true" size={22} />
          <strong>{totalOpen}</strong>
          <span>家企业当前可关注</span>
        </div>
      </section>

      <FilterBar
        industries={industries.map((item) => ({ label: item.industry, value: item.industry }))}
        companyTypes={companyTypes}
        statuses={statuses}
        defaults={params}
      />

      <section className="result-toolbar">
        <span>共 {companies.length} 家企业</span>
        <span>官网确认、第三方发现和后台维护将分层展示</span>
      </section>

      <section className="card-grid">
        {companies.map((company) => (
          <CompanyCard key={company.id} company={company} />
        ))}
      </section>
    </div>
  );
}

function buildCompanyWhere(params: CompanySearchParams): Prisma.CompanyWhereInput {
  const filters: Prisma.CompanyWhereInput[] = [];

  if (params.q) {
    filters.push({
      OR: [
        { name: { contains: params.q } },
        { industry: { contains: params.q } },
        { majorSummary: { contains: params.q } }
      ]
    });
  }

  if (params.industry) {
    filters.push({ industry: params.industry });
  }

  if (params.companyType) {
    filters.push({ companyType: params.companyType as Prisma.EnumCompanyTypeFilter["equals"] });
  }

  if (params.status) {
    filters.push({ status: params.status as Prisma.EnumRecruitmentStatusFilter["equals"] });
  }

  if (params.undergraduate === "true") {
    filters.push({ undergraduateOpen: true });
  }

  return filters.length > 0 ? { AND: filters } : {};
}
