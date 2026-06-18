import { Prisma } from "@prisma/client";
import { describe, expect, test } from "vitest";
import { createSessionCookie, getCurrentUserLookup } from "../src/lib/current-user";
import { getRequestIdentityKey } from "../src/lib/request-identity";
import { createRateLimiter, MemoryRateLimitStore } from "../src/lib/rate-limit";
import { mapPrismaWriteConflict } from "../src/lib/write-safety";

describe("stability primitives", () => {
  test("rate limiter accepts an external store so production can swap in Redis", async () => {
    const store = new MemoryRateLimitStore();
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000, now: () => 100, store });

    await expect(limiter.check("ip:127.0.0.1")).resolves.toMatchObject({ allowed: true });
    await expect(limiter.check("ip:127.0.0.1")).resolves.toMatchObject({ allowed: true });
    await expect(limiter.check("ip:127.0.0.1")).resolves.toMatchObject({ allowed: false });

    await limiter.reset("ip:127.0.0.1");
    await expect(limiter.check("ip:127.0.0.1")).resolves.toMatchObject({ allowed: true });
  });

  test("request identity prefers user id, then forwarded ip, then local fallback", () => {
    const request = new Request("http://localhost/api", {
      headers: {
        "x-user-id": "user-123",
        "x-forwarded-for": "203.0.113.1, 10.0.0.1"
      }
    });

    expect(getRequestIdentityKey(request, "experience")).toBe("user:experience:user-123");
    expect(getRequestIdentityKey(new Request("http://localhost/api", { headers: { "x-forwarded-for": "203.0.113.1" } }), "experience")).toBe(
      "ip:experience:203.0.113.1"
    );
    expect(getRequestIdentityKey(new Request("http://localhost/api"), "experience")).toBe("local:experience");
  });

  test("unique write conflicts map to 409 responses", () => {
    const conflict = new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
      code: "P2002",
      clientVersion: "test"
    });

    expect(mapPrismaWriteConflict(conflict)).toEqual({
      status: 409,
      message: "记录已存在，请刷新后查看最新状态"
    });
    expect(mapPrismaWriteConflict(new Error("boom"))).toBeNull();
  });

  test("current user lookup reads signed session cookies before development fallbacks", () => {
    const cookie = createSessionCookie("user-123", {
      secret: "test-session-secret",
      now: () => 1_000,
      maxAgeSeconds: 3600
    });

    const request = new Request("http://localhost/api", {
      headers: { cookie }
    });

    expect(getCurrentUserLookup(request, { secret: "test-session-secret", now: () => 1_000, environment: "production" })).toEqual({ id: "user-123" });
  });

  test("current user lookup rejects client supplied user ids in production", () => {
    const request = new Request("http://localhost/api", {
      headers: { "x-user-id": "user-123" }
    });

    expect(getCurrentUserLookup(request, { environment: "production", secret: "test-session-secret" })).toBeNull();
  });

  test("current user lookup keeps demo fallback for local development", () => {
    expect(getCurrentUserLookup(new Request("http://localhost/api", { headers: { "x-user-id": "user-123" } }))).toEqual({ id: "user-123" });
    expect(getCurrentUserLookup(new Request("http://localhost/api"))).toEqual({ email: "demo@student-autumn.local" });
  });
});
