type ChangeProposalView = {
  id: string;
  targetType: string;
  changeType: string;
  beforeData: string | null;
  afterData: string;
  status: string;
  createdAt: Date;
  sourceRecord: {
    sourceType: string;
    sourceUrl: string;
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
          <div className="json-compare">
            <pre>{change.beforeData ?? "新记录"}</pre>
            <pre>{change.afterData}</pre>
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
