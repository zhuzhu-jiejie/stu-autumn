import { ChangeType, Prisma, RecruitmentStatus, RecruitmentType, ReviewStatus, SourceType } from "@prisma/client";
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
  recruitmentTypes: RecruitmentType[];
  reviewFlags: string[];
  statusGuess: RecruitmentStatus;
  fetchedAt: Date;
};

type ImportOptions = {
  entries?: RecruitmentSourceEntry[];
  limit?: number;
  concurrency?: number;
  maxRetries?: number;
  retryDelayMs?: number;
  delayMs?: number;
  fetchHtml?: (url: string, entry: RecruitmentSourceEntry) => Promise<string>;
  persistSnapshot?: (input: { entry: RecruitmentSourceEntry; snapshot: RecruitmentSnapshot }) => Promise<void>;
  persistFailure?: (input: { entry: RecruitmentSourceEntry; reason: string; fetchedAt: Date }) => Promise<void>;
};

type RegistryCompanyInput = {
  entry: RecruitmentSourceEntry;
  careerUrl: string;
  status: RecruitmentStatus;
  sourceConfidence: number;
  syncedAt: Date;
};

type RegistrySyncOptions = {
  entries?: RecruitmentSourceEntry[];
  persistCompany?: (input: RegistryCompanyInput) => Promise<void>;
};

export async function syncRecruitmentCompanyRegistry(options: RegistrySyncOptions = {}) {
  const entries = options.entries ?? recruitmentSourceRegistry;
  const persistCompany = options.persistCompany ?? persistRegistryCompany;
  const summary = { upserted: 0 };
  const syncedAt = new Date();

  for (const entry of entries) {
    await persistCompany({
      entry,
      careerUrl: entry.recruitmentUrl ?? entry.websiteUrl ?? "",
      status: RecruitmentStatus.NOT_OPEN,
      sourceConfidence: entry.sourceConfidence,
      syncedAt
    });
    summary.upserted += 1;
  }

  return summary;
}

export async function importRecruitmentSources(options: ImportOptions = {}) {
  const entries = options.entries ?? recruitmentSourceRegistry;
  const fetchHtml = options.fetchHtml ?? fetchHtmlFromUrl;
  const persistSnapshot = options.persistSnapshot ?? persistRecruitmentSnapshot;
  const persistFailure = options.persistFailure ?? persistRecruitmentFailure;
  const summary = { imported: 0, skipped: 0, failed: 0, failures: [] as Array<{ name: string; reason: string }> };
  const readyEntries: RecruitmentSourceEntry[] = [];

  for (const entry of entries) {
    if (entry.discoveryStatus !== "READY" || !entry.recruitmentUrl) {
      summary.skipped += 1;
      continue;
    }

    if (options.limit !== undefined && readyEntries.length >= options.limit) {
      continue;
    }

    readyEntries.push(entry);
  }

  let nextIndex = 0;
  const workerCount = Math.min(readyEntries.length, normalizePositiveInteger(options.concurrency, 1));
  const workers = Array.from({ length: workerCount }, async () => {
    while (nextIndex < readyEntries.length) {
      const entry = readyEntries[nextIndex];
      nextIndex += 1;
      await importReadySource(entry, {
        fetchHtml,
        persistSnapshot,
        persistFailure,
        summary,
        maxRetries: normalizePositiveInteger(options.maxRetries, 0),
        retryDelayMs: normalizePositiveInteger(options.retryDelayMs, 500),
        delayMs: normalizePositiveInteger(options.delayMs, 0)
      });
    }
  });

  await Promise.all(workers);

  return summary;
}

async function importReadySource(
  entry: RecruitmentSourceEntry,
  options: {
    fetchHtml: (url: string, entry: RecruitmentSourceEntry) => Promise<string>;
    persistSnapshot: (input: { entry: RecruitmentSourceEntry; snapshot: RecruitmentSnapshot }) => Promise<void>;
    persistFailure: (input: { entry: RecruitmentSourceEntry; reason: string; fetchedAt: Date }) => Promise<void>;
    summary: { imported: number; skipped: number; failed: number; failures: Array<{ name: string; reason: string }> };
    maxRetries: number;
    retryDelayMs: number;
    delayMs: number;
  }
) {
  const recruitmentUrl = entry.recruitmentUrl!;

  try {
    const html = await fetchHtmlWithRetry({
      entry,
      url: recruitmentUrl,
      fetchHtml: options.fetchHtml,
      maxRetries: options.maxRetries,
      retryDelayMs: options.retryDelayMs
    });
    const snapshot = buildRecruitmentSnapshot({
      companyName: entry.name,
      url: recruitmentUrl,
      fetchedAt: new Date(),
      html
    });
    await options.persistSnapshot({ entry, snapshot });
    options.summary.imported += 1;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    options.summary.failed += 1;
    options.summary.failures.push({ name: entry.name, reason });
    await options.persistFailure({ entry, reason, fetchedAt: new Date() });
  } finally {
    if (options.delayMs > 0) {
      await sleep(options.delayMs);
    }
  }
}

async function fetchHtmlWithRetry(input: {
  entry: RecruitmentSourceEntry;
  url: string;
  fetchHtml: (url: string, entry: RecruitmentSourceEntry) => Promise<string>;
  maxRetries: number;
  retryDelayMs: number;
}) {
  let attempt = 0;

  while (true) {
    try {
      return await input.fetchHtml(input.url, input.entry);
    } catch (error) {
      if (attempt >= input.maxRetries) {
        throw error;
      }
      attempt += 1;
      if (input.retryDelayMs > 0) {
        await sleep(input.retryDelayMs);
      }
    }
  }
}

function normalizePositiveInteger(value: number | undefined, fallback: number) {
  if (value === undefined || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.max(0, Math.floor(value));
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function persistRegistryCompany(input: RegistryCompanyInput) {
  const existing = await prisma.company.findUnique({ where: { name: input.entry.name } });
  const nextCareerUrl = input.careerUrl || existing?.careerUrl || "";

  await prisma.company.upsert({
    where: { name: input.entry.name },
    update: {
      industry: input.entry.industry,
      companyType: input.entry.companyType,
      websiteUrl: input.entry.websiteUrl,
      careerUrl: nextCareerUrl,
      sourceConfidence: Math.max(existing?.sourceConfidence ?? 0, input.sourceConfidence),
      lastVerifiedAt: existing?.lastVerifiedAt ?? input.syncedAt,
      majorSummary: existing?.majorSummary ?? "已纳入公司库；官方校招入口和岗位详情待采集或复核"
    },
    create: {
      name: input.entry.name,
      industry: input.entry.industry,
      companyType: input.entry.companyType,
      websiteUrl: input.entry.websiteUrl,
      careerUrl: nextCareerUrl,
      status: input.status,
      sourceConfidence: input.sourceConfidence,
      lastVerifiedAt: input.syncedAt,
      undergraduateOpen: false,
      majorSummary: "已纳入公司库；官方校招入口和岗位详情待采集或复核"
    }
  });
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
          recruitmentTypes: [],
          reviewFlags: ["FETCH_FAILED"],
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
  const recruitmentTypes = classifyRecruitmentTypes(`${input.url} ${title} ${text}`);
  const reviewFlags = buildReviewFlags({ text, recruitmentTypes });

  return {
    companyName: input.companyName,
    url: input.url,
    title,
    textSnippet: text.slice(0, 600),
    signals,
    recruitmentTypes,
    reviewFlags,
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
            signals: snapshot.signals,
            recruitmentTypes: snapshot.recruitmentTypes,
            reviewFlags: snapshot.reviewFlags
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

function classifyRecruitmentTypes(text: string): RecruitmentType[] {
  const rules: Array<[RecruitmentType, RegExp]> = [
    [RecruitmentType.AUTUMN, /秋招|autumn/i],
    [RecruitmentType.SPRING, /春招|spring/i],
    [RecruitmentType.INTERNSHIP, /暑期实习|日常实习|实习生|internship|intern/i],
    [RecruitmentType.SOCIAL, /社会招聘|社招|experienced|professional|social/i],
    [RecruitmentType.REFERRAL, /内推|referral/i],
    [RecruitmentType.SUPPLEMENTARY, /补录|追加招聘|supplementary/i],
    [RecruitmentType.CAMPUS, /校园招聘|校招|应届生|毕业生|graduate|campus/i],
  ];

  const matched = rules.filter(([, pattern]) => pattern.test(text)).map(([type]) => type);
  return Array.from(new Set(matched));
}

function buildReviewFlags(input: { text: string; recruitmentTypes: RecruitmentType[] }) {
  const flags: string[] = [];

  if (input.recruitmentTypes.length === 0) {
    flags.push("NO_RECRUITMENT_TYPE");
  }

  if (input.text.length < 80) {
    flags.push("SHORT_PAGE");
  }

  if (/登录|验证码|访问受限|forbidden|captcha/i.test(input.text)) {
    flags.push("ACCESS_LIMITED");
  }

  return flags;
}
