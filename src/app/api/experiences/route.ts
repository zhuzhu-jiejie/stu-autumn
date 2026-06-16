import { NextRequest, NextResponse } from "next/server";
import { DEMO_USER_EMAIL } from "@/lib/demo-user";
import { validateExperiencePayload } from "@/lib/experience-validation";
import { createRateLimiter } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { safeError, securityHeaders } from "@/lib/security";

const limiter = createRateLimiter({ limit: 10, windowMs: 60_000 });

export async function POST(request: NextRequest) {
  const rateLimit = limiter.check(DEMO_USER_EMAIL);
  if (!rateLimit.allowed) {
    return NextResponse.json({ message: "提交过于频繁，请稍后再试" }, { status: 429, headers: securityHeaders });
  }

  try {
    const formData = await request.formData();
    const payload = validateExperiencePayload(Object.fromEntries(formData.entries()));

    const user = await prisma.user.findUniqueOrThrow({ where: { email: DEMO_USER_EMAIL } });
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

    return NextResponse.redirect(new URL("/experiences", request.url), { headers: securityHeaders });
  } catch (error) {
    return NextResponse.json(safeError(error), { status: 400, headers: securityHeaders });
  }
}
