import { ChangeType, Prisma, RecruitmentStatus, ReviewStatus, SourceType } from "@prisma/client";
import { prisma } from "./prisma";
import { normalizeText } from "./security";
import type { RecruitmentSourceEntry } from "../data/recruitment-sources";
import { recruitmentSourceRegistry } from "../data/recruitment-sources";

export type RecruitmentSnapshot = {
  companyName: string;
  url: string;
  title: string;
  textSnippet: string;
  signals: string[];
  statusGuess: RecruitmentStatus;
  fetchedAt: Date;
};

type ImportOptions = {
  entries?: RecruitmentSourceEntry[];
  limit?: number;
  fetchHtml?: (url: string, entry: RecruitmentSourceEntry) => Promise<string>;
  persistSnapshot?: (input: { entry: RecruitmentSourceEntry; snapshot: RecruitmentSnapshot }) => Promise<void>;
  persistFailure?: (input: { entry: RecruitmentSourceEntry; reason: string; fetchedAt: Date }) => Promise<void>;
};

export async function importRecruitmentSources(options: ImportOptions = {}) {
  const entries = (options.entries ?? recruitmentSourceRegistry).slice(0, options.limit);
  const fetchHtml = options.fetchHtml ?? fetchHtmlFromUrl;
  const persistSnapshot = options.persistSnapshot ?? persistRecruitmentSnapshot;
  const persistFailure = options.persistFailure ?? persistRecruitmentFailure;
  const summary = { imported: 0, skipped: 0, failed: 0, failures: [] as Array<{ name: string; reason: string }> };

  for (const entry of entries) {
    if (entry.discoveryStatus !== "READY" || !entry.recruitmentUrl) {
      summary.skipped += 1;
      continue;
    }

    try {
      const html = await fetchHtml(entry.recruitmentUrl, entry);
      const snapshot = buildRecruitmentSnapshot({
        companyName: entry.name,
        url: entry.recruitmentUrl,
        fetchedAt: new Date(),
        html
      });
      await persistSnapshot({ entry, snapshot });
      summary.imported += 1;
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      summary.failed += 1;
      summary.failures.push({ name: entry.name, reason });
      await persistFailure({ entry, reason, fetchedAt: new Date() });
    }
  }

  return summary;
}

async function persistRecruitmentFailure({ entry, reason, fetchedAt }: { entry: RecruitmentSourceEntry; reason: string; fetchedAt: Date }) {
  if (!entry.recruitmentUrl) {
    return;
  }
  const recruitmentUrl = entry.recruitmentUrl;

  await prisma.$transaction(async (tx) => {
    const company = await tx.company.upsert({
      where: { name: entry.name },
      update: {
        careerUrl: recruitmentUrl,
        websiteUrl: entry.websiteUrl,
        sourceConfidence: Math.max(10, Math.min(entry.sourceConfidence, 60)),
        lastVerifiedAt: fetchedAt
      },
      create: {
        name: entry.name,
        industry: entry.industry,
        companyType: entry.companyType,
        websiteUrl: entry.websiteUrl,
        careerUrl: recruitmentUrl,
        status: RecruitmentStatus.NOT_OPEN,
        sourceConfidence: Math.max(10, Math.min(entry.sourceConfidence, 60)),
        lastVerifiedAt: fetchedAt,
        undergraduateOpen: false,
        majorSummary: "官方校招入口待重新确认；最近一次抓取失败"
      }
    });

    await tx.sourceRecord.create({
      data: {
        sourceType: SourceType.OFFICIAL,
        sourceUrl: recruitmentUrl,
        companyId: company.id,
        fetchedAt,
        rawSnapshot: reason,
        extractedData: {
          companyName: entry.name,
          url: recruitmentUrl,
          error: reason,
          fetchedAt: fetchedAt.toISOString()
        },
        confidence: Math.max(10, Math.min(entry.sourceConfidence, 60)),
        status: ReviewStatus.REJECTED
      }
    });
  });
}

export function buildRecruitmentSnapshot(input: { companyName: string; url: string; fetchedAt: Date; html: string }): RecruitmentSnapshot {
  const title = normalizeText(input.html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, "") ?? input.companyName);
  const text = normalizeText(input.html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " "));
  const signals = extractSignals(`${title} ${text}`);

  return {
    companyName: input.companyName,
    url: input.url,
    title,
    textSnippet: text.slice(0, 600),
    signals,
    statusGuess: signals.length > 0 ? RecruitmentStatus.OPEN : RecruitmentStatus.NOT_OPEN,
    fetchedAt: input.fetchedAt
  };
}

async function fetchHtmlFromUrl(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "StudentAutumnBot/0.1 (+public campus recruitment source monitor)",
        Accept: "text/html,application/xhtml+xml"
      },
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

async function persistRecruitmentSnapshot({ entry, snapshot }: { entry: RecruitmentSourceEntry; snapshot: RecruitmentSnapshot }) {
  await prisma.$transaction(async (tx) => {
    const existing = await tx.company.findUnique({ where: { name: entry.name } });
    const company = await tx.company.upsert({
      where: { name: entry.name },
      update: {
        careerUrl: entry.recruitmentUrl!,
        websiteUrl: entry.websiteUrl,
        status: snapshot.statusGuess,
        sourceConfidence: Math.max(existing?.sourceConfidence ?? 0, entry.sourceConfidence),
        lastVerifiedAt: snapshot.fetchedAt,
        undergraduateOpen: true,
        majorSummary: "以官网校招页为准；岗位专业限制需进入详情页或后续采集确认"
      },
      create: {
        name: entry.name,
        industry: entry.industry,
        companyType: entry.companyType,
        websiteUrl: entry.websiteUrl,
        careerUrl: entry.recruitmentUrl!,
        status: snapshot.statusGuess,
        sourceConfidence: entry.sourceConfidence,
        lastVerifiedAt: snapshot.fetchedAt,
        undergraduateOpen: true,
        majorSummary: "以官网校招页为准；岗位专业限制需进入详情页或后续采集确认"
      }
    });

    const sourceRecord = await tx.sourceRecord.create({
      data: {
        sourceType: SourceType.OFFICIAL,
        sourceUrl: snapshot.url,
        companyId: company.id,
        fetchedAt: snapshot.fetchedAt,
        rawSnapshot: snapshot.textSnippet,
        extractedData: snapshot as unknown as Prisma.InputJsonValue,
        confidence: entry.sourceConfidence,
        status: ReviewStatus.PENDING
      }
    });

    const changed =
      !existing ||
      existing.careerUrl !== entry.recruitmentUrl ||
      existing.status !== snapshot.statusGuess ||
      existing.sourceConfidence < entry.sourceConfidence;

    if (changed) {
      await tx.changeProposal.create({
        data: {
          sourceRecordId: sourceRecord.id,
          targetType: "COMPANY",
          targetId: company.id,
          changeType: existing ? ChangeType.UPDATE : ChangeType.CREATE,
          beforeData: existing ? (existing as unknown as Prisma.InputJsonValue) : undefined,
          afterData: {
            name: entry.name,
            careerUrl: entry.recruitmentUrl,
            status: snapshot.statusGuess,
            sourceConfidence: entry.sourceConfidence,
            signals: snapshot.signals
          },
          status: ReviewStatus.PENDING
        }
      });
    }
  });
}

function extractSignals(text: string) {
  const candidates = ["校园招聘", "校招", "应届生", "网申", "秋招", "春招", "暑期实习", "实习生", "2026", "2027"];
  return candidates.filter((signal) => text.includes(signal));
}
