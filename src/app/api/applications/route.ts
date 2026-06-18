import { NextRequest, NextResponse } from "next/server";
import { ApplicationStatus } from "@prisma/client";
import { getRequestId, jsonError, jsonMessage, redirectUrlFromRequest, redirectWithRequestId, withRequestIdHeaders } from "@/lib/api-response";
import { getCurrentUserLookup } from "@/lib/current-user";
import { createAppRateLimiter } from "@/lib/rate-limiter-factory";
import { prisma } from "@/lib/prisma";
import { getRequestIdentityKey } from "@/lib/request-identity";
import { normalizeText } from "@/lib/security";
import { mapPrismaWriteConflict } from "@/lib/write-safety";

const limiter = createAppRateLimiter({ limit: 30, windowMs: 60_000 });
const validStatuses = new Set(Object.values(ApplicationStatus));

export async function POST(request: NextRequest) {
  const requestId = getRequestId(request);
  const rateLimit = await limiter.check(getRequestIdentityKey(request, "applications"));
  if (!rateLimit.allowed) {
    return jsonMessage("更新过于频繁，请稍后再试", { status: 429, requestId });
  }

  try {
    const formData = await request.formData();
    const recordId = normalizeText(formData.get("recordId"));
    const status = normalizeText(formData.get("status"));

    if (!recordId || !validStatuses.has(status as ApplicationStatus)) {
      return jsonMessage("参数不合法", { status: 400, requestId });
    }

    const userLookup = getCurrentUserLookup(request);
    if (!userLookup) {
      return jsonMessage("请先登录后再操作", { status: 401, requestId });
    }

    const user = await prisma.user.findUniqueOrThrow({ where: userLookup });
    await prisma.$transaction(async (tx) => {
      const existing = await tx.applicationRecord.findFirst({
        where: { id: recordId, userId: user.id },
        select: { id: true }
      });

      if (!existing) {
        throw new Error("Application record not found or not owned by current user");
      }

      await tx.applicationRecord.update({
        where: { id: recordId },
        data: { status: status as ApplicationStatus }
      });
    });

    return redirectWithRequestId(redirectUrlFromRequest(request, "/applications"), { requestId });
  } catch (error) {
    const conflict = mapPrismaWriteConflict(error);
    if (conflict) {
      return NextResponse.json({ message: conflict.message, requestId }, { status: conflict.status, headers: withRequestIdHeaders(requestId) });
    }

    return jsonError(error, { status: 400, requestId });
  }
}
