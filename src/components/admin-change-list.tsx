import type { Prisma } from "@prisma/client";
import { recruitmentTypeLabels } from "@/lib/recruitment-labels";

type ChangeProposalView = {
  id: string;
  targetType: string;
  changeType: string;
  beforeData: Prisma.JsonValue | null;
  afterData: Prisma.JsonValue;
  status: string;
  createdAt: Date;
  sourceRecord: {
    sourceType: string;
    sourceUrl: string;
    extractedData: Prisma.JsonValue;
    confidence: number;
  };
};

export function AdminChangeList({ changes }: { changes: ChangeProposalView[] }) {
  if (changes.length === 0) {
    return <p className="empty-copy">暂无待发布变更。</p>;
  }

  return (
    <div className="admin-change-list">
      {changes.map((change) => (
        <article className="admin-change-card" key={change.id}>
          <div className="admin-change-head">
            <div>
              <strong>{change.targetType} · {change.changeType}</strong>
              <p>{change.sourceRecord.sourceType} · 可信度 {change.sourceRecord.confidence}% · {change.createdAt.toLocaleString("zh-CN")}</p>
            </div>
            <span className="type-badge">{change.status}</span>
          </div>
          <SourceClassification extractedData={change.sourceRecord.extractedData} />
          <div className="json-compare">
            <pre>{formatJson(change.beforeData) ?? "新记录"}</pre>
            <pre>{formatJson(change.afterData)}</pre>
          </div>
          <div className="admin-actions">
            <a href={change.sourceRecord.sourceUrl} target="_blank" rel="noreferrer">查看来源</a>
            <button disabled>批准</button>
            <button disabled>驳回</button>
          </div>
        </article>
      ))}
    </div>
  );
}

function SourceClassification({ extractedData }: { extractedData: Prisma.JsonValue }) {
  const recruitmentTypes = readStringArray(extractedData, "recruitmentTypes");
  const reviewFlags = readStringArray(extractedData, "reviewFlags");

  if (recruitmentTypes.length === 0 && reviewFlags.length === 0) {
    return null;
  }

  return (
    <div className="badge-row">
      {recruitmentTypes.map((type) => (
        <span className="type-badge" key={type}>{recruitmentTypeLabels[type as keyof typeof recruitmentTypeLabels] ?? type}</span>
      ))}
      {reviewFlags.map((flag) => (
        <span className="status-badge badge-warning" key={flag}>{formatReviewFlag(flag)}</span>
      ))}
    </div>
  );
}

function readStringArray(value: Prisma.JsonValue, key: string) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return [];
  }

  const child = value[key];
  return Array.isArray(child) ? child.filter((item): item is string => typeof item === "string") : [];
}

function formatReviewFlag(flag: string) {
  const labels: Record<string, string> = {
    ACCESS_LIMITED: "访问受限",
    FETCH_FAILED: "抓取失败",
    NO_RECRUITMENT_TYPE: "类型待确认",
    SHORT_PAGE: "页面过短",
  };

  return labels[flag] ?? flag;
}

function formatJson(value: Prisma.JsonValue | null) {
  if (value === null) {
    return null;
  }

  return JSON.stringify(value, null, 2);
}
