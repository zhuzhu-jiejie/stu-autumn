import { NextRequest, NextResponse } from "next/server";
import { getRequestId, jsonError, jsonMessage, redirectUrlFromRequest, redirectWithRequestId, withRequestIdHeaders } from "@/lib/api-response";
import { getCurrentUserLookup } from "@/lib/current-user";
import { validateExperiencePayload } from "@/lib/experience-validation";
import { prisma } from "@/lib/prisma";
import { createAppRateLimiter } from "@/lib/rate-limiter-factory";
import { getRequestIdentityKey } from "@/lib/request-identity";
import { mapPrismaWriteConflict } from "@/lib/write-safety";

const limiter = createAppRateLimiter({ limit: 10, windowMs: 60_000 });

export async function POST(request: NextRequest) {
  const requestId = getRequestId(request);
  const rateLimit = await limiter.check(getRequestIdentityKey(request, "experiences"));
  if (!rateLimit.allowed) {
    return jsonMessage("提交过于频繁，请稍后再试", { status: 429, requestId });
  }

  try {
    const formData = await request.formData();
    const payload = validateExperiencePayload(Object.fromEntries(formData.entries()));
    const userLookup = getCurrentUserLookup(request);
    if (!userLookup) {
      return jsonMessage("请先登录后再操作", { status: 401, requestId });
    }

    const user = await prisma.user.findUniqueOrThrow({ where: userLookup });
    await prisma.$transaction(async (tx) => {
      await tx.experience.create({
        data: {
          userId: user.id,
          companyId: payload.companyId,
          jobId: payload.jobId || null,
          isAnonymous: payload.isAnonymous,
          major: payload.major,
          degree: payload.degree,
          applicationYear: payload.applicationYear,
          batch: payload.batch,
          stage: payload.stage,
          resultStatus: payload.resultStatus,
          experienceType: payload.experienceType,
          candidateType: payload.candidateType,
          workYears: payload.workYears,
          recruitmentType: payload.recruitmentType,
          content: payload.content,
          status: "PUBLISHED"
        }
      });
    });

    return redirectWithRequestId(redirectUrlFromRequest(request, "/experiences"), { requestId });
  } catch (error) {
    const conflict = mapPrismaWriteConflict(error);
    if (conflict) {
      return NextResponse.json({ message: conflict.message, requestId }, { status: conflict.status, headers: withRequestIdHeaders(requestId) });
    }

    return jsonError(error, { status: 400, requestId });
  }
}
