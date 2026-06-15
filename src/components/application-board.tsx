import { StatusBadge } from "./status-badge";

type ApplicationRecordView = {
  id: string;
  status: string;
  note: string | null;
  reminderAt: Date | null;
  job: {
    title: string;
    deadline: Date | null;
  };
  company: {
    name: string;
    status: string;
  };
};

const columns = [
  ["INTERESTED", "感兴趣"],
  ["SAVED", "已收藏"],
  ["PREPARING", "准备中"],
  ["APPLIED", "已投递"],
  ["WRITTEN_TEST", "笔试"],
  ["INTERVIEW", "面试"],
  ["OFFER", "Offer"],
  ["REJECTED", "已拒"],
  ["WITHDRAWN", "已放弃"],
  ["ENDED", "已结束"]
];

export function ApplicationBoard({ records }: { records: ApplicationRecordView[] }) {
  return (
    <section className="application-board">
      {columns.map(([status, label]) => {
        const columnRecords = records.filter((record) => record.status === status);

        return (
          <div className="application-column" key={status}>
            <div className="application-column-head">
              <h2>{label}</h2>
              <span>{columnRecords.length}</span>
            </div>
            <div className="application-cards">
              {columnRecords.map((record) => (
                <article key={record.id} className="application-card">
                  <div>
                    <strong>{record.job.title}</strong>
                    <p>{record.company.name}</p>
                  </div>
                  <StatusBadge status={record.company.status} />
                  <small className={isUrgent(record.reminderAt ?? record.job.deadline) ? "urgent-text" : ""}>
                    提醒：{formatDate(record.reminderAt ?? record.job.deadline)}
                  </small>
                  {record.note ? <p>{record.note}</p> : null}
                  <form action="/api/applications" method="post">
                    <input type="hidden" name="recordId" value={record.id} />
                    <select name="status" defaultValue={record.status} aria-label="更新投递状态">
                      {columns.map(([value, optionLabel]) => (
                        <option key={value} value={value}>{optionLabel}</option>
                      ))}
                    </select>
                    <button type="submit">更新</button>
                  </form>
                </article>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}

function formatDate(value: Date | null) {
  return value ? value.toLocaleDateString("zh-CN") : "未设置";
}

function isUrgent(value: Date | null) {
  if (!value) {
    return false;
  }

  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  const delta = value.getTime() - Date.now();
  return delta >= 0 && delta <= sevenDays;
}
