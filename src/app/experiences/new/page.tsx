import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NewExperiencePage() {
  const [companies, jobs] = await Promise.all([
    prisma.company.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.job.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true, company: { select: { name: true } } } })
  ]);

  return (
    <div className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Contribution</p>
          <h1>发布经验</h1>
          <p>结构化填写企业、岗位、专业、年份、流程阶段和结果状态，方便后续同学检索。</p>
        </div>
      </section>

      <form className="editor-form" action="/api/experiences" method="post">
        <label>
          展示方式
          <select name="isAnonymous" defaultValue="true">
            <option value="true">匿名展示</option>
            <option value="false">实名展示</option>
          </select>
        </label>
        <label>
          企业
          <select name="companyId" required>
            <option value="">选择企业</option>
            {companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
          </select>
        </label>
        <label>
          岗位
          <select name="jobId">
            <option value="">通用经验</option>
            {jobs.map((job) => <option key={job.id} value={job.id}>{job.company.name} · {job.title}</option>)}
          </select>
        </label>
        <label>
          专业
          <input name="major" required placeholder="例如：软件工程" />
        </label>
        <label>
          学历
          <input name="degree" required placeholder="例如：本科" />
        </label>
        <label>
          投递年份
          <input name="applicationYear" required defaultValue={new Date().getFullYear()} />
        </label>
        <label>
          批次
          <input name="batch" required placeholder="例如：秋招提前批" />
        </label>
        <label>
          流程阶段
          <select name="stage" required>
            <option value="WRITTEN_TEST">笔试</option>
            <option value="FIRST_INTERVIEW">一面</option>
            <option value="SECOND_INTERVIEW">二面</option>
            <option value="HR_INTERVIEW">HR 面</option>
            <option value="OFFER">Offer</option>
            <option value="REJECTED">已挂</option>
          </select>
        </label>
        <label>
          结果状态
          <select name="resultStatus" required>
            <option value="WAITING">等待中</option>
            <option value="PASSED">通过</option>
            <option value="FAILED">未通过</option>
            <option value="OFFER">Offer</option>
            <option value="WITHDRAWN">已放弃</option>
          </select>
        </label>
        <label className="full-field">
          经验正文
          <textarea name="content" required rows={8} placeholder="建议包括时间线、题型/问题、准备方式、避坑提醒和同专业建议。" />
        </label>
        <button type="submit">提交经验</button>
      </form>
    </div>
  );
}
