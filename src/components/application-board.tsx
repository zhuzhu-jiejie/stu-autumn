import type { ApplicationStatus, RecruitmentType } from "@prisma/client";
import { StatusBadge } from "./status-badge";
import { applicationStatusLabels, recruitmentTypeLabels } from "@/lib/recruitment-labels";

type ApplicationRecordView = {
  id: string;
  status: ApplicationStatus;
  recruitmentType: RecruitmentType;
  note: string | null;
  reminderAt: Date | null;
  nextActionAt: Date | null;
  sourceSnapshot: unknown;
  job: {
    title: string;
    deadline: Date | null;
  };
  company: {
    name: string;
    status: string;
  };
};

const recruitmentColumns: RecruitmentType[] = [
  "CAMPUS",
  "AUTUMN",
  "SPRING",
  "INTERNSHIP",
  "SOCIAL",
  "REFERRAL",
  "SUPPLEMENTARY",
];

const statusOptions = Object.entries(applicationStatusLabels) as Array<[ApplicationStatus, string]>;

export function ApplicationBoard({ records }: { records: ApplicationRecordView[] }) {
  return (
    <section className="application-board">
      {recruitmentColumns.map((recruitmentType) => {
        const columnRecords = records.filter((record) => record.recruitmentType === recruitmentType);

        return (
          <div className="application-column" key={recruitmentType}>
            <div className="application-column-head">
              <h2>{recruitmentTypeLabels[recruitmentType]}</h2>
              <span>{columnRecords.length}</span>
            </div>
            <div className="application-cards">
              {columnRecords.map((record) => (
                <article key={record.id} className="application-card">
                  <div>
                    <strong>{record.job.title}</strong>
                    <p>{record.company.name}</p>
                  </div>
                  <div className="badge-row">
                    <StatusBadge status={record.company.status} />
                    <span className="type-badge">{applicationStatusLabels[record.status]}</span>
                  </div>
                  <small className={isUrgent(record.nextActionAt ?? record.reminderAt ?? record.job.deadline) ? "urgent-text" : ""}>
                    下一步：{formatDate(record.nextActionAt ?? record.reminderAt ?? record.job.deadline)}
                  </small>
                  {sourceUrl(record.sourceSnapshot) ? (
                    <small>
                      来源：<a href={sourceUrl(record.sourceSnapshot)} target="_blank" rel="noreferrer">原始链接</a>
                    </small>
                  ) : null}
                  {record.note ? <p>{record.note}</p> : null}
                  <form action="/api/applications" method="post">
                    <input type="hidden" name="recordId" value={record.id} />
                    <select name="status" defaultValue={record.status} aria-label="更新投递状态">
                      {statusOptions.map(([value, optionLabel]) => (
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

function sourceUrl(snapshot: unknown) {
  if (!snapshot || typeof snapshot !== "object" || !("sourceUrl" in snapshot)) {
    return "";
  }

  const value = snapshot.sourceUrl;
  return typeof value === "string" && value.startsWith("https://") ? value : "";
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
