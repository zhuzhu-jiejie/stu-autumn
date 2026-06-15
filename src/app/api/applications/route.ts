import { NextRequest, NextResponse } from "next/server";
import { ApplicationStatus } from "@prisma/client";
import { DEMO_USER_EMAIL } from "@/lib/demo-user";
import { createRateLimiter } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { normalizeText, safeError, securityHeaders } from "@/lib/security";

const limiter = createRateLimiter({ limit: 30, windowMs: 60_000 });
const validStatuses = new Set(Object.values(ApplicationStatus));

export async function POST(request: NextRequest) {
  const rateLimit = limiter.check(DEMO_USER_EMAIL);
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

    const user = await prisma.user.findUniqueOrThrow({ where: { email: DEMO_USER_EMAIL } });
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
    return NextResponse.json(safeError(error), { status: 400, headers: securityHeaders });
  }
}
