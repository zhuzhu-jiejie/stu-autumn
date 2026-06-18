import { prisma } from "@/lib/prisma";
import {
  identityTypeLabels,
  recruitingExperienceTypeLabels,
  recruitmentTypeLabels,
} from "@/lib/recruitment-labels";

export const dynamic = "force-dynamic";

const stageOptions = [
  ["WRITTEN_TEST", "笔试"],
  ["FIRST_INTERVIEW", "一面"],
  ["SECOND_INTERVIEW", "二面"],
  ["HR_INTERVIEW", "HR 面"],
  ["OFFER", "Offer"],
  ["REJECTED", "已挂"],
];

const resultOptions = [
  ["WAITING", "等待中"],
  ["PASSED", "通过"],
  ["FAILED", "未通过"],
  ["OFFER", "Offer"],
  ["WITHDRAWN", "已放弃"],
];

export default async function NewExperiencePage() {
  const [companies, jobs] = await Promise.all([
    prisma.company.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.job.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true, company: { select: { name: true } } } }),
  ]);

  return (
    <div className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Contribution</p>
          <h1>发布经验</h1>
          <p>结构化填写企业、职位、招聘类型、候选人身份、流程阶段和结果状态，方便后续用户检索。</p>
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
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          职位
          <select name="jobId">
            <option value="">通用经验</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.company.name} / {job.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          经验类型
          <select name="experienceType" required defaultValue="INTERVIEW">
            {Object.entries(recruitingExperienceTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          招聘类型
          <select name="recruitmentType" required defaultValue="AUTUMN">
            {Object.entries(recruitmentTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          候选人身份
          <select name="candidateType" required defaultValue="FRESH_GRADUATE">
            {Object.entries(identityTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          工作年限
          <input name="workYears" type="number" min="0" max="3" defaultValue="0" />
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
            {stageOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          结果状态
          <select name="resultStatus" required>
            {resultOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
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
