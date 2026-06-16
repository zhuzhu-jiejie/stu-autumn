import { NextRequest, NextResponse } from "next/server";
import { hashPassword, validatePasswordSetupInput, validateProfileInput } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createRateLimiter } from "@/lib/rate-limit";
import { normalizeText, safeError, securityHeaders } from "@/lib/security";

const limiter = createRateLimiter({ limit: 20, windowMs: 60_000 });

export async function POST(request: NextRequest) {
  const rateLimit = limiter.check(getRequestKey(request));
  if (!rateLimit.allowed) {
    return NextResponse.json({ message: "提交过于频繁，请稍后再试" }, { status: 429, headers: securityHeaders });
  }

  try {
    const formData = await request.formData();
    const userId = normalizeText(formData.get("userId"));
    const profile = validateProfileInput({
      school: formData.get("school"),
      degree: formData.get("degree"),
      grade: formData.get("grade"),
      major: formData.get("major"),
      graduationYear: formData.get("graduationYear"),
      targetIndustries: formData.get("targetIndustries"),
      targetCities: formData.get("targetCities"),
      skills: formData.get("skills"),
      identityType: formData.get("identityType"),
      workYears: formData.get("workYears"),
      targetRecruitmentTypes: formData.getAll("targetRecruitmentTypes"),
      expectedSalaryRange: formData.get("expectedSalaryRange"),
      preferredWorkModes: formData.getAll("preferredWorkModes"),
      availableStartDate: formData.get("availableStartDate")
    });
    const passwordSetup = validatePasswordSetupInput({
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword")
    });

    if (!userId) {
      return NextResponse.json({ message: "用户不存在或会话已过期" }, { status: 400, headers: securityHeaders });
    }

    if (!profile.ok) {
      return NextResponse.json({ message: "画像信息不合法", errors: profile.errors }, { status: 400, headers: securityHeaders });
    }

    if (!passwordSetup.ok) {
      return NextResponse.json({ message: "密码设置不合法", errors: passwordSetup.errors }, { status: 400, headers: securityHeaders });
    }

    const passwordHash = passwordSetup.data ? await hashPassword(passwordSetup.data) : undefined;
    await prisma.user.update({
      where: { id: userId },
      data: {
        ...profile.data,
        ...(passwordHash ? { passwordHash } : {})
      }
    });

    return NextResponse.redirect(new URL("/register/success", request.url), { headers: securityHeaders });
  } catch (error) {
    return NextResponse.json(safeError(error), { status: 500, headers: securityHeaders });
  }
}

function getRequestKey(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local-profile";
}
