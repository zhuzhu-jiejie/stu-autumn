import { describe, expect, test, vi } from "vitest";
import { createAppRateLimiter } from "../src/lib/rate-limiter-factory";
import { RedisRateLimitStore } from "../src/lib/redis-rate-limit-store";

describe("redis rate limit store", () => {
  test("stores and reads rate limit state through Redis REST commands", async () => {
    const calls: unknown[] = [];
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const command = JSON.parse(String(init?.body));
      calls.push(command);

      if (command[0] === "GET") {
        return Response.json({ result: JSON.stringify({ count: 2, resetAt: 1_700 }) });
      }

      return Response.json({ result: "OK" });
    });
    const store = new RedisRateLimitStore({
      url: "https://redis.example.com",
      token: "secret-token",
      fetch: fetchMock
    });

    await store.set("rate:auth:ip", { count: 2, resetAt: 1_700 });

    await expect(store.get("rate:auth:ip")).resolves.toEqual({ count: 2, resetAt: 1_700 });
    expect(calls).toEqual([
      ["SET", "rate:auth:ip", JSON.stringify({ count: 2, resetAt: 1_700 }), "PXAT", 1_700],
      ["GET", "rate:auth:ip"]
    ]);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://redis.example.com",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ Authorization: "Bearer secret-token" })
      })
    );
  });

  test("configured limiter uses Redis when environment variables are present", async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const command = JSON.parse(String(init?.body));
      if (command[0] === "GET") {
        return Response.json({ result: null });
      }

      return Response.json({ result: "OK" });
    });
    const limiter = createAppRateLimiter({
      limit: 1,
      windowMs: 1000,
      now: () => 500,
      env: {
        RATE_LIMIT_REDIS_URL: "https://redis.example.com",
        RATE_LIMIT_REDIS_TOKEN: "secret-token"
      },
      fetch: fetchMock
    });

    await expect(limiter.check("ip:register:127.0.0.1")).resolves.toMatchObject({
      allowed: true,
      remaining: 0,
      resetAt: 1500
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
