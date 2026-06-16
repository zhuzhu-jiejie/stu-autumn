import { describe, expect, test } from "vitest";
import { checkApplicationHealth, checkDatabaseReadiness } from "../src/lib/health";

describe("health checks", () => {
  test("application health is independent from database readiness", async () => {
    const result = await checkApplicationHealth();

    expect(result.status).toBe("ok");
    expect(result.checks.app).toBe("ok");
  });

  test("database readiness reports latency and handles failures", async () => {
    const ready = await checkDatabaseReadiness({
      queryRaw: async () => [{ ok: 1 }]
    });

    expect(ready.status).toBe("ok");
    expect(ready.checks.database).toBe("ok");
    expect(ready.latencyMs).toBeGreaterThanOrEqual(0);

    const failed = await checkDatabaseReadiness({
      queryRaw: async () => {
        throw new Error("database unavailable");
      }
    });

    expect(failed.status).toBe("error");
    expect(failed.checks.database).toBe("error");
  });
});
