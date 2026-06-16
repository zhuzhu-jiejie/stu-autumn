import { NextRequest, NextResponse } from "next/server";
import { ApplicationStatus } from "@prisma/client";
import { getCurrentUserLookup } from "@/lib/current-user";
import { createRateLimiter } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { getRequestIdentityKey } from "@/lib/request-identity";
import { normalizeText, safeError, securityHeaders } from "@/lib/security";
import { mapPrismaWriteConflict } from "@/lib/write-safety";

const limiter = createRateLimiter({ limit: 30, windowMs: 60_000 });
const validStatuses = new Set(Object.values(ApplicationStatus));

export async function POST(request: NextRequest) {
  const rateLimit = limiter.check(getRequestIdentityKey(request, "applications"));
  if (!rateLimit.allowed) {
    return NextResponse.json({ message: "更新过于频繁，请稍后再试" }, { status: 429, headers: securityHeaders });
  }

  try {
    const formData = await request.formData();
    const recordId = normalizeText(formData.get("recordId"));
    const status = normalizeText(formData.get("status"));

    if (!recordId || !validStatuses.has(status as ApplicationStatus)) {
      return NextResponse.json({ message: "参数不合法" }, { status: 400, headers: securityHeaders });
    }

    const user = await prisma.user.findUniqueOrThrow({ where: getCurrentUserLookup(request) });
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

    return NextResponse.redirect(new URL("/applications", request.url), { headers: securityHeaders });
  } catch (error) {
    const conflict = mapPrismaWriteConflict(error);
    if (conflict) {
      return NextResponse.json({ message: conflict.message }, { status: conflict.status, headers: securityHeaders });
    }

    return NextResponse.json(safeError(error), { status: 400, headers: securityHeaders });
  }
}
