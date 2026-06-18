import { DatabaseZap, ShieldAlert } from "lucide-react";
import { AdminChangeList } from "@/components/admin-change-list";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const staleCompanyCutoff = new Date();
  staleCompanyCutoff.setDate(staleCompanyCutoff.getDate() - 14);

  const [
    companyCount,
    jobCount,
    pendingExperienceCount,
    sourceCount,
    pendingChangeCount,
    staleCompanyCount,
    failedSourceCount,
    changes
  ] = await Promise.all([
    prisma.company.count(),
    prisma.job.count(),
    prisma.experience.count({ where: { status: "REPORTED" } }),
    prisma.sourceRecord.count(),
    prisma.changeProposal.count({ where: { status: "PENDING" } }),
    prisma.company.count({ where: { lastVerifiedAt: { lt: staleCompanyCutoff } } }),
    prisma.sourceRecord.count({ where: { status: "REJECTED" } }),
    prisma.changeProposal.findMany({
      where: { status: "PENDING" },
      include: {
        sourceRecord: {
          select: { sourceType: true, sourceUrl: true, extractedData: true, confidence: true }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 20
    })
  ]);

  const stats = [
    ["企业", companyCount],
    ["岗位", jobCount],
    ["待处理举报", pendingExperienceCount],
    ["来源记录", sourceCount],
    ["待发布变更", pendingChangeCount],
    ["过期确认", staleCompanyCount],
    ["异常来源", failedSourceCount]
  ];

  return (
    <div className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>后台管理</h1>
          <p>先提供人工维护与待发布变更看板，后续再接入真实采集任务和审批动作。</p>
        </div>
        <div className="heading-stat">
          <DatabaseZap aria-hidden="true" size={22} />
          <strong>{pendingChangeCount}</strong>
          <span>条待发布变更</span>
        </div>
      </section>

      <section className="admin-stat-grid">
        {stats.map(([label, value]) => (
          <article className="metric-card" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <div className="panel span-2">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Review Queue</p>
              <h2>待发布变更</h2>
            </div>
            <span>审批动作下一阶段接入</span>
          </div>
          <AdminChangeList changes={changes} />
        </div>

        <aside className="panel trust-panel">
          <ShieldAlert aria-hidden="true" size={24} />
          <h2>运营安全边界</h2>
          <p>自动抽取结果不会直接覆盖高可信数据。所有来源记录先进入待发布变更，管理员确认后才更新前台。</p>
        </aside>
      </section>
    </div>
  );
}
