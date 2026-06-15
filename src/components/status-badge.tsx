import { clsx } from "clsx";

const statusLabels: Record<string, string> = {
  NOT_OPEN: "未开放",
  OPEN: "已开放",
  CLOSING_SOON: "即将截止",
  CLOSED: "已截止",
  SUPPLEMENTARY: "补录中"
};

const statusTone: Record<string, string> = {
  NOT_OPEN: "badge-muted",
  OPEN: "badge-success",
  CLOSING_SOON: "badge-warning",
  CLOSED: "badge-muted",
  SUPPLEMENTARY: "badge-info"
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={clsx("status-badge", statusTone[status] ?? "badge-muted")}>{statusLabels[status] ?? status}</span>;
}

export function CompanyTypeBadge({ companyType }: { companyType: string }) {
  const labels: Record<string, string> = {
    FOREIGN: "外企",
    STATE_OWNED: "国央企",
    PRIVATE: "私企",
    PUBLIC_INSTITUTION: "事业单位",
    JOINT_VENTURE: "合资企业",
    LISTED: "上市公司"
  };

  return <span className="type-badge">{labels[companyType] ?? companyType}</span>;
}
