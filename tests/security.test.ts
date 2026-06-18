import { describe, expect, test, vi } from "vitest";
import { buildApplicationSourceSnapshot } from "../src/lib/application-snapshot";
import { createRateLimiter } from "../src/lib/rate-limit";
import { validateExperiencePayload } from "../src/lib/experience-validation";
import { normalizeText, requireFields, safeError, securityHeaders } from "../src/lib/security";

describe("security helpers", () => {
  test("normalizes user text and rejects missing required fields", () => {
    expect(normalizeText("  软件工程\n  后端方向  ")).toBe("软件工程 后端方向");
    expect(() => requireFields({ major: "", degree: "本科" }, ["major", "degree"])).toThrow("major is required");
  });

  test("rate limiter blocks excessive requests inside a time window", async () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000, now: () => 100 });

    await expect(limiter.check("user-1")).resolves.toMatchObject({ allowed: true });
    await expect(limiter.check("user-1")).resolves.toMatchObject({ allowed: true });
    await expect(limiter.check("user-1")).resolves.toMatchObject({ allowed: false });
  });

  test("rate limiter resets after the configured time window", async () => {
    let currentTime = 100;
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000, now: () => currentTime });

    await expect(limiter.check("user-1")).resolves.toMatchObject({ allowed: true });
    await expect(limiter.check("user-1")).resolves.toMatchObject({ allowed: false });

    currentTime = 1200;
    await expect(limiter.check("user-1")).resolves.toMatchObject({ allowed: true });
  });

  test("safe errors hide internal messages from clients", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    expect(safeError(new Error("database password leaked")).message).toBe("请求处理失败，请稍后重试");
    expect(errorSpy).toHaveBeenCalledOnce();

    errorSpy.mockRestore();
  });

  test("exports baseline security headers", () => {
    expect(securityHeaders["X-Content-Type-Options"]).toBe("nosniff");
    expect(securityHeaders["X-Frame-Options"]).toBe("DENY");
    expect(securityHeaders["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(securityHeaders["Permissions-Policy"]).toContain("camera=()");
  });
});

describe("experience validation", () => {
  const validPayload = {
    companyId: "company-1",
    jobId: "",
    major: "软件工程",
    degree: "本科",
    applicationYear: "2026",
    batch: "秋招提前批",
    stage: "FIRST_INTERVIEW",
    resultStatus: "WAITING",
    experienceType: "INTERVIEW",
    candidateType: "FRESH_GRADUATE",
    workYears: "0",
    recruitmentType: "AUTUMN",
    content: "面试流程清晰，建议提前准备项目复盘。",
    isAnonymous: "true",
  };

  test("accepts valid experience payloads", () => {
    const result = validateExperiencePayload(validPayload);

    expect(result.experienceType).toBe("INTERVIEW");
    expect(result.recruitmentType).toBe("AUTUMN");
    expect(result.isAnonymous).toBe(true);
  });

  test("rejects unknown experience type", () => {
    expect(() => validateExperiencePayload({ ...validPayload, experienceType: "DROP_TABLE" })).toThrow("experienceType is invalid");
  });

  test("rejects unknown recruitment type", () => {
    expect(() => validateExperiencePayload({ ...validPayload, recruitmentType: "UNKNOWN" })).toThrow("recruitmentType is invalid");
  });

  test("rejects junior professional work years above three", () => {
    expect(() =>
      validateExperiencePayload({ ...validPayload, candidateType: "JUNIOR_PROFESSIONAL", recruitmentType: "SOCIAL", workYears: "5" })
    ).toThrow("workYears must be between 0 and 3");
  });
});

describe("application source snapshots", () => {
  test("captures source details from the job at application creation time", () => {
    const snapshot = buildApplicationSourceSnapshot({
      title: "软件研发工程师",
      recruitmentType: "AUTUMN",
      sourceUrl: "https://careers.example.com/job-1",
      sourceType: "OFFICIAL",
      company: { name: "腾讯" },
    });

    expect(snapshot.jobTitle).toBe("软件研发工程师");
    expect(snapshot.companyName).toBe("腾讯");
    expect(snapshot.recruitmentType).toBe("AUTUMN");
    expect(snapshot.sourceUrl).toBe("https://careers.example.com/job-1");
    expect(snapshot.sourceType).toBe("OFFICIAL");
    expect(snapshot.capturedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});
