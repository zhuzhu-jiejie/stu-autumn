import { describe, expect, test } from "vitest";
import { recruitmentSourceRegistry } from "../src/data/recruitment-sources";
import { buildRecruitmentSnapshot, importRecruitmentSources } from "../src/lib/recruitment-source-importer";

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

    expect(readySources.length).toBeGreaterThanOrEqual(20);
    expect(readySources.every((item) => item.recruitmentUrl?.startsWith("https://"))).toBe(true);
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
    expect(snapshot.statusGuess).toBe("OPEN");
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
});
