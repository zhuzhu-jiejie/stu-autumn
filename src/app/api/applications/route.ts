import { NextRequest, NextResponse } from "next/server";
import { ApplicationStatus } from "@prisma/client";
import { buildApplicationSourceSnapshot } from "@/lib/application-snapshot";
import { DEMO_USER_EMAIL } from "@/lib/demo-user";
import { createRateLimiter } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { normalizeText, pickEnumValue, safeError, securityHeaders } from "@/lib/security";

const limiter = createRateLimiter({ limit: 30, windowMs: 60_000 });

export async function POST(request: NextRequest) {
  const rateLimit = limiter.check(DEMO_USER_EMAIL);
  if (!rateLimit.allowed) {
    return NextResponse.json({ message: "更新过于频繁，请稍后再试" }, { status: 429, headers: securityHeaders });
  }

  try {
    const formData = await request.formData();
    const recordId = normalizeText(formData.get("recordId"));
    const jobId = normalizeText(formData.get("jobId"));
    const status = pickEnumValue(formData.get("status"), Object.values(ApplicationStatus));

    if (!status) {
      return NextResponse.json({ message: "参数不合法" }, { status: 400, headers: securityHeaders });
    }

    const user = await prisma.user.findUniqueOrThrow({ where: { email: DEMO_USER_EMAIL } });

    if (recordId) {
      await updateApplicationStatus(recordId, status, user.id);
    } else if (jobId) {
      await createApplicationRecord(jobId, status, user.id);
    } else {
      return NextResponse.json({ message: "recordId or jobId is required" }, { status: 400, headers: securityHeaders });
    }

    return NextResponse.redirect(new URL("/applications", request.url), { headers: securityHeaders });
  } catch (error) {
    return NextResponse.json(safeError(error), { status: 400, headers: securityHeaders });
  }
}

async function updateApplicationStatus(recordId: string, status: ApplicationStatus, userId: string) {
  await prisma.$transaction(async (tx) => {
    const existing = await tx.applicationRecord.findFirst({
      where: { id: recordId, userId },
      select: { id: true },
    });

    if (!existing) {
      throw new Error("Application record not found or not owned by current user");
    }

    await tx.applicationRecord.update({
      where: { id: recordId },
      data: { status },
    });
  });
}

async function createApplicationRecord(jobId: string, status: ApplicationStatus, userId: string) {
  await prisma.$transaction(async (tx) => {
    const job = await tx.job.findUniqueOrThrow({
      where: { id: jobId },
      include: {
        company: { select: { id: true, name: true } },
      },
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
        sourceSnapshot: buildApplicationSourceSnapshot(job),
      },
    });
  });
}
