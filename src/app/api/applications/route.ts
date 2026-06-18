import { NextRequest, NextResponse } from "next/server";
import { ApplicationStatus } from "@prisma/client";
import { getRequestId, jsonError, jsonMessage, redirectUrlFromRequest, redirectWithRequestId, withRequestIdHeaders } from "@/lib/api-response";
import { buildApplicationSourceSnapshot } from "@/lib/application-snapshot";
import { getCurrentUserLookup } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { createAppRateLimiter } from "@/lib/rate-limiter-factory";
import { getRequestIdentityKey } from "@/lib/request-identity";
import { normalizeText, pickEnumValue } from "@/lib/security";
import { mapPrismaWriteConflict } from "@/lib/write-safety";

const limiter = createAppRateLimiter({ limit: 30, windowMs: 60_000 });

export async function POST(request: NextRequest) {
  const requestId = getRequestId(request);
  const rateLimit = await limiter.check(getRequestIdentityKey(request, "applications"));
  if (!rateLimit.allowed) {
    return jsonMessage("更新过于频繁，请稍后再试", { status: 429, requestId });
  }

  try {
    const formData = await request.formData();
    const recordId = normalizeText(formData.get("recordId"));
    const jobId = normalizeText(formData.get("jobId"));
    const status = pickEnumValue(formData.get("status"), Object.values(ApplicationStatus));

    if (!status) {
      return jsonMessage("参数不合法", { status: 400, requestId });
    }

    const userLookup = getCurrentUserLookup(request);
    if (!userLookup) {
      return jsonMessage("请先登录后再操作", { status: 401, requestId });
    }

    const user = await prisma.user.findUniqueOrThrow({ where: userLookup });

    if (recordId) {
      await updateApplicationStatus(recordId, status, user.id);
    } else if (jobId) {
      await createApplicationRecord(jobId, status, user.id);
    } else {
      return jsonMessage("recordId or jobId is required", { status: 400, requestId });
    }

    return redirectWithRequestId(redirectUrlFromRequest(request, "/applications"), { requestId });
  } catch (error) {
    const conflict = mapPrismaWriteConflict(error);
    if (conflict) {
      return NextResponse.json({ message: conflict.message, requestId }, { status: conflict.status, headers: withRequestIdHeaders(requestId) });
    }

    return jsonError(error, { status: 400, requestId });
  }
}

async function updateApplicationStatus(recordId: string, status: ApplicationStatus, userId: string) {
  await prisma.$transaction(async (tx) => {
    const existing = await tx.applicationRecord.findFirst({
      where: { id: recordId, userId },
      select: { id: true }
    });

    if (!existing) {
      throw new Error("Application record not found or not owned by current user");
    }

    await tx.applicationRecord.update({
      where: { id: recordId },
      data: { status }
    });
  });
}

async function createApplicationRecord(jobId: string, status: ApplicationStatus, userId: string) {
  await prisma.$transaction(async (tx) => {
    const job = await tx.job.findUniqueOrThrow({
      where: { id: jobId },
      include: {
        company: { select: { id: true, name: true } }
      }
    });

    await tx.applicationRecord.upsert({
      where: { userId_jobId: { userId, jobId } },
      update: { status },
      create: {
        userId,
        companyId: job.company.id,
        jobId,
        status,
        recruitmentType: job.recruitmentType,
        sourceSnapshot: buildApplicationSourceSnapshot(job)
      }
    });
  });
}
