import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { MessagesSquare } from "lucide-react";
import { ExperienceCard } from "@/components/experience-card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type ExperienceSearchParams = {
  company?: string;
  major?: string;
  stage?: string;
  year?: string;
};

export default async function ExperiencesPage({ searchParams }: { searchParams: Promise<ExperienceSearchParams> }) {
  const params = await searchParams;
  const experiences = await prisma.experience.findMany({
    where: buildExperienceWhere(params),
    include: {
      company: { select: { id: true, name: true } },
      job: { select: { id: true, title: true } }
    },
    orderBy: [{ helpfulCount: "desc" }, { createdAt: "desc" }]
  });

  return (
    <div className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Experience</p>
          <h1>经验分享</h1>
          <p>按企业、岗位、专业和流程阶段沉淀真实投递经验，帮助同专业同学少走弯路。</p>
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
        <select name="stage" defaultValue={params.stage ?? ""}>
          <option value="">全部阶段</option>
          <option value="WRITTEN_TEST">笔试</option>
          <option value="FIRST_INTERVIEW">一面</option>
          <option value="SECOND_INTERVIEW">二面</option>
          <option value="HR_INTERVIEW">HR 面</option>
          <option value="OFFER">Offer</option>
        </select>
        <input name="year" placeholder="年份" defaultValue={params.year} />
        <Link className="link-button" href="/experiences/new">发布经验</Link>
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

  if (params.company) {
    filters.push({ company: { name: { contains: params.company } } });
  }

  if (params.major) {
    filters.push({ major: { contains: params.major } });
  }

  if (params.stage) {
    filters.push({ stage: params.stage as Prisma.EnumExperienceStageFilter["equals"] });
  }

  if (params.year && Number.isInteger(Number(params.year))) {
    filters.push({ applicationYear: Number(params.year) });
  }

  return { AND: filters };
}
