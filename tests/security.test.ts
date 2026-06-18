import { describe, expect, test, vi } from "vitest";
import { createRateLimiter } from "../src/lib/rate-limit";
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
