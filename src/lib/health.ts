import { prisma } from "./prisma";

type HealthStatus = "ok" | "error";

type DatabaseProbe = {
  queryRaw: () => Promise<unknown>;
};

export async function checkApplicationHealth() {
  return {
    status: "ok" as const,
    checks: {
      app: "ok" as const
    },
    checkedAt: new Date().toISOString()
  };
}

export async function checkDatabaseReadiness(probe: DatabaseProbe = { queryRaw: () => prisma.$queryRaw`SELECT 1 AS ok` }) {
  const startedAt = performance.now();

  try {
    await probe.queryRaw();
    return buildReadiness("ok", Math.round(performance.now() - startedAt));
  } catch {
    return buildReadiness("error", Math.round(performance.now() - startedAt));
  }
}

function buildReadiness(status: HealthStatus, latencyMs: number) {
  return {
    status,
    checks: {
      database: status
    },
    latencyMs,
    checkedAt: new Date().toISOString()
  };
}
