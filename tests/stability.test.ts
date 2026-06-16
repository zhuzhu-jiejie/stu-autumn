import { Prisma } from "@prisma/client";
import { describe, expect, test } from "vitest";
import { getCurrentUserLookup } from "../src/lib/current-user";
import { getRequestIdentityKey } from "../src/lib/request-identity";
import { createRateLimiter, MemoryRateLimitStore } from "../src/lib/rate-limit";
import { mapPrismaWriteConflict } from "../src/lib/write-safety";

describe("stability primitives", () => {
  test("rate limiter accepts an external store so production can swap in Redis", () => {
    const store = new MemoryRateLimitStore();
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000, now: () => 100, store });

    expect(limiter.check("ip:127.0.0.1").allowed).toBe(true);
    expect(limiter.check("ip:127.0.0.1").allowed).toBe(true);
    expect(limiter.check("ip:127.0.0.1").allowed).toBe(false);

    limiter.reset("ip:127.0.0.1");
    expect(limiter.check("ip:127.0.0.1").allowed).toBe(true);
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

  test("current user lookup is swappable and keeps demo fallback for local development", () => {
    expect(getCurrentUserLookup(new Request("http://localhost/api", { headers: { "x-user-id": "user-123" } }))).toEqual({ id: "user-123" });
    expect(getCurrentUserLookup(new Request("http://localhost/api"))).toEqual({ email: "demo@student-autumn.local" });
  });
});
