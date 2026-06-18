import { describe, expect, test } from "vitest";
import { recruitmentSourceRegistry } from "../src/data/recruitment-sources";
import { buildRecruitmentSnapshot, importRecruitmentSources, syncRecruitmentCompanyRegistry } from "../src/lib/recruitment-source-importer";

describe("recruitment source registry", () => {
  test("contains a broad company watchlist across ownership types", () => {
    expect(recruitmentSourceRegistry.length).toBeGreaterThanOrEqual(120);
    expect(recruitmentSourceRegistry.some((item) => item.companyType === "STATE_OWNED")).toBe(true);
    expect(recruitmentSourceRegistry.some((item) => item.companyType === "PRIVATE")).toBe(true);
    expect(recruitmentSourceRegistry.some((item) => item.companyType === "FOREIGN")).toBe(true);
    expect(recruitmentSourceRegistry.some((item) => item.parentCompany)).toBe(true);
  });

  test("ready sources use explicit https recruitment URLs", () => {
    const readySources = recruitmentSourceRegistry.filter((item) => item.discoveryStatus === "READY");

    expect(readySources.length).toBeGreaterThanOrEqual(60);
    expect(readySources.every((item) => item.recruitmentUrl?.startsWith("https://"))).toBe(true);
  });

  test("does not duplicate companies between ready and todo sources", () => {
    const names = recruitmentSourceRegistry.map((item) => item.name);
    const uniqueNames = new Set(names);

    expect(uniqueNames.size).toBe(names.length);
  });
});

describe("buildRecruitmentSnapshot", () => {
  test("extracts title and recruitment signals from public html", () => {
    const snapshot = buildRecruitmentSnapshot({
      companyName: "示例公司",
      url: "https://career.example.com",
      fetchedAt: new Date("2026-06-15T00:00:00.000Z"),
      html: "<html><head><title>示例公司2027校园招聘</title></head><body>校招 网申 应届生 暑期实习</body></html>"
    });

    expect(snapshot.title).toBe("示例公司2027校园招聘");
    expect(snapshot.signals).toEqual(expect.arrayContaining(["校招", "网申", "应届生", "2027"]));
    expect(snapshot.recruitmentTypes).toEqual(expect.arrayContaining(["CAMPUS", "INTERNSHIP"]));
    expect(snapshot.statusGuess).toBe("OPEN");
  });

  test("classifies social recruiting and referral pages for admin review", () => {
    const snapshot = buildRecruitmentSnapshot({
      companyName: "示例公司",
      url: "https://career.example.com/social",
      fetchedAt: new Date("2026-06-15T00:00:00.000Z"),
      html: "<title>社会招聘</title><main>社招 岗位列表 内推通道 长期开放</main>"
    });

    expect(snapshot.recruitmentTypes).toEqual(expect.arrayContaining(["SOCIAL", "REFERRAL"]));
    expect(snapshot.reviewFlags).toContain("SHORT_PAGE");
  });
});

describe("importRecruitmentSources", () => {
  test("imports ready sources with mock fetch and leaves todo sources untouched", async () => {
    const writes: Array<{ name: string; snapshotTitle: string }> = [];
    const result = await importRecruitmentSources({
      entries: [
        {
          name: "腾讯",
          industry: "互联网 / 软件",
          companyType: "PRIVATE",
          recruitmentUrl: "https://join.qq.com/",
          discoveryStatus: "READY",
          sourceConfidence: 95
        },
        {
          name: "待补企业",
          industry: "智能制造 / 新能源",
          companyType: "STATE_OWNED",
          discoveryStatus: "TODO",
          sourceConfidence: 40
        }
      ],
      fetchHtml: async () => "<title>腾讯校园招聘</title><main>校招 2027 应届生 网申</main>",
      persistSnapshot: async ({ entry, snapshot }) => {
        writes.push({ name: entry.name, snapshotTitle: snapshot.title });
      }
    });

    expect(result.imported).toBe(1);
    expect(result.skipped).toBe(1);
    expect(result.failed).toBe(0);
    expect(writes).toEqual([{ name: "腾讯", snapshotTitle: "腾讯校园招聘" }]);
  });

  test("records failed ready sources for later admin review", async () => {
    const failures: Array<{ name: string; reason: string }> = [];
    const result = await importRecruitmentSources({
      entries: [
        {
          name: "失败企业",
          industry: "互联网 / 软件",
          companyType: "PRIVATE",
          recruitmentUrl: "https://career.example.com",
          discoveryStatus: "READY",
          sourceConfidence: 80
        }
      ],
      fetchHtml: async () => {
        throw new Error("HTTP 403");
      },
      persistFailure: async ({ entry, reason }) => {
        failures.push({ name: entry.name, reason });
      }
    });

    expect(result.imported).toBe(0);
    expect(result.failed).toBe(1);
    expect(failures).toEqual([{ name: "失败企业", reason: "HTTP 403" }]);
  });

  test("applies limit to ready sources instead of todo placeholders", async () => {
    const fetched: string[] = [];
    const result = await importRecruitmentSources({
      limit: 1,
      entries: [
        {
          name: "Todo Corp",
          industry: "Internet / Software",
          companyType: "PRIVATE",
          discoveryStatus: "TODO",
          sourceConfidence: 40
        },
        {
          name: "Ready One",
          industry: "Internet / Software",
          companyType: "PRIVATE",
          recruitmentUrl: "https://example.com/one",
          discoveryStatus: "READY",
          sourceConfidence: 90
        },
        {
          name: "Ready Two",
          industry: "Internet / Software",
          companyType: "PRIVATE",
          recruitmentUrl: "https://example.com/two",
          discoveryStatus: "READY",
          sourceConfidence: 90
        }
      ],
      fetchHtml: async (url) => {
        fetched.push(url);
        return "<title>Campus hiring</title><main>campus 2027</main>";
      },
      persistSnapshot: async () => {}
    });

    expect(result.imported).toBe(1);
    expect(result.skipped).toBe(1);
    expect(fetched).toEqual(["https://example.com/one"]);
  });

  test("retries transient fetch errors before recording a failure", async () => {
    let attempts = 0;
    const failures: string[] = [];
    const result = await importRecruitmentSources({
      maxRetries: 1,
      entries: [
        {
          name: "Retry Corp",
          industry: "Internet / Software",
          companyType: "PRIVATE",
          recruitmentUrl: "https://example.com/retry",
          discoveryStatus: "READY",
          sourceConfidence: 90
        }
      ],
      fetchHtml: async () => {
        attempts += 1;
        if (attempts === 1) {
          throw new Error("temporary");
        }
        return "<title>Campus hiring</title><main>campus 2027</main>";
      },
      persistSnapshot: async () => {},
      persistFailure: async ({ reason }) => {
        failures.push(reason);
      }
    });

    expect(attempts).toBe(2);
    expect(result.imported).toBe(1);
    expect(result.failed).toBe(0);
    expect(failures).toEqual([]);
  });

  test("caps concurrent fetches for polite daily collection", async () => {
    let inFlight = 0;
    let maxInFlight = 0;
    const entries = Array.from({ length: 4 }, (_, index) => ({
      name: `Concurrent ${index}`,
      industry: "Internet / Software",
      companyType: "PRIVATE" as const,
      recruitmentUrl: `https://example.com/${index}`,
      discoveryStatus: "READY" as const,
      sourceConfidence: 90
    }));

    await importRecruitmentSources({
      entries,
      concurrency: 2,
      fetchHtml: async () => {
        inFlight += 1;
        maxInFlight = Math.max(maxInFlight, inFlight);
        await new Promise((resolve) => setTimeout(resolve, 10));
        inFlight -= 1;
        return "<title>Campus hiring</title><main>campus 2027</main>";
      },
      persistSnapshot: async () => {}
    });

    expect(maxInFlight).toBe(2);
  });
});

describe("syncRecruitmentCompanyRegistry", () => {
  test("persists ready and todo companies into the company registry", async () => {
    const writes: Array<{ name: string; careerUrl: string; status: string; sourceConfidence: number }> = [];
    const result = await syncRecruitmentCompanyRegistry({
      entries: [
        {
          name: "Ready Company",
          industry: "Internet / Software",
          companyType: "PRIVATE",
          recruitmentUrl: "https://example.com/campus",
          discoveryStatus: "READY",
          sourceConfidence: 90
        },
        {
          name: "Todo Company",
          industry: "Energy",
          companyType: "STATE_OWNED",
          discoveryStatus: "TODO",
          sourceConfidence: 40
        }
      ],
      persistCompany: async (input) => {
        writes.push({
          name: input.entry.name,
          careerUrl: input.careerUrl,
          status: input.status,
          sourceConfidence: input.sourceConfidence
        });
      }
    });

    expect(result.upserted).toBe(2);
    expect(writes).toEqual([
      { name: "Ready Company", careerUrl: "https://example.com/campus", status: "NOT_OPEN", sourceConfidence: 90 },
      { name: "Todo Company", careerUrl: "", status: "NOT_OPEN", sourceConfidence: 40 }
    ]);
  });
});
