import { CompanyType, RecruitmentStatus, type Prisma } from "@prisma/client";
import { Building2 } from "lucide-react";
import { CompanyCard } from "@/components/company-card";
import { FilterBar } from "@/components/filter-bar";
import { prisma } from "@/lib/prisma";
import { normalizeText, pickEnumValue } from "@/lib/security";

const companyTypes = [
  { label: "外企", value: "FOREIGN" },
  { label: "国央企", value: "STATE_OWNED" },
  { label: "私企", value: "PRIVATE" },
  { label: "事业单位", value: "PUBLIC_INSTITUTION" },
  { label: "合资企业", value: "JOINT_VENTURE" },
  { label: "上市公司", value: "LISTED" },
];

const statuses = [
  { label: "未开放", value: "NOT_OPEN" },
  { label: "已开放", value: "OPEN" },
  { label: "即将截止", value: "CLOSING_SOON" },
  { label: "已截止", value: "CLOSED" },
  { label: "补录中", value: "SUPPLEMENTARY" },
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
          select: { jobs: true },
        },
      },
    }),
    prisma.company.findMany({
      distinct: ["industry"],
      select: { industry: true },
      orderBy: { industry: "asc" },
    }),
    prisma.company.count({
      where: { status: { in: ["OPEN", "CLOSING_SOON", "SUPPLEMENTARY"] } },
    }),
  ]);

  return (
    <div className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Company Directory</p>
          <h1>企业库</h1>
          <p>汇总企业官网、校招、实习、社招和内推入口，展示招聘状态、来源可信度和最近核验时间。</p>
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
        <span>官网确认、第三方发现和后台维护分层展示</span>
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
  const query = normalizeText(params.q);
  const industry = normalizeText(params.industry);
  const companyType = pickEnumValue(params.companyType, Object.values(CompanyType));
  const status = pickEnumValue(params.status, Object.values(RecruitmentStatus));

  if (query) {
    filters.push({
      OR: [{ name: { contains: query } }, { industry: { contains: query } }, { majorSummary: { contains: query } }],
    });
  }

  if (industry) {
    filters.push({ industry });
  }

  if (companyType) {
    filters.push({ companyType });
  }

  if (status) {
    filters.push({ status });
  }

  if (params.undergraduate === "true") {
    filters.push({ undergraduateOpen: true });
  }

  return filters.length > 0 ? { AND: filters } : {};
}
