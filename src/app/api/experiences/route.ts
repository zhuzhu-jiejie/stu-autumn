import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserLookup } from "@/lib/current-user";
import { createRateLimiter } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { getRequestIdentityKey } from "@/lib/request-identity";
import { normalizeText, requireFields, safeError, securityHeaders } from "@/lib/security";
import { mapPrismaWriteConflict } from "@/lib/write-safety";

const limiter = createRateLimiter({ limit: 10, windowMs: 60_000 });

export async function POST(request: NextRequest) {
  const rateLimit = limiter.check(getRequestIdentityKey(request, "experiences"));
  if (!rateLimit.allowed) {
    return NextResponse.json({ message: "提交过于频繁，请稍后再试" }, { status: 429, headers: securityHeaders });
  }

  try {
    const formData = await request.formData();
    const payload = {
      companyId: normalizeText(formData.get("companyId")),
      jobId: normalizeText(formData.get("jobId")),
      major: normalizeText(formData.get("major")),
      degree: normalizeText(formData.get("degree")),
      applicationYear: Number(normalizeText(formData.get("applicationYear"))),
      batch: normalizeText(formData.get("batch")),
      stage: normalizeText(formData.get("stage")),
      resultStatus: normalizeText(formData.get("resultStatus")),
      content: normalizeText(formData.get("content")),
      isAnonymous: normalizeText(formData.get("isAnonymous")) !== "false"
    };

    requireFields(payload, ["companyId", "major", "degree", "batch", "stage", "resultStatus", "content"]);

    if (!Number.isInteger(payload.applicationYear)) {
      return NextResponse.json({ message: "applicationYear is required" }, { status: 400, headers: securityHeaders });
    }

    const user = await prisma.user.findUniqueOrThrow({ where: getCurrentUserLookup(request) });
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
          stage: payload.stage as never,
          resultStatus: payload.resultStatus as never,
          content: payload.content,
          status: "PUBLISHED"
        }
      });
    });

    return NextResponse.redirect(new URL("/experiences", request.url), { headers: securityHeaders });
  } catch (error) {
    const conflict = mapPrismaWriteConflict(error);
    if (conflict) {
      return NextResponse.json({ message: conflict.message }, { status: conflict.status, headers: securityHeaders });
    }

    return NextResponse.json(safeError(error), { status: 400, headers: securityHeaders });
  }
}
