import { NextRequest, NextResponse } from "next/server";
import { getRequestId, jsonError, jsonMessage, redirectUrlFromRequest, redirectWithRequestId, withRequestIdHeaders } from "@/lib/api-response";
import { hashPassword, validatePasswordSetupInput, validateProfileInput } from "@/lib/auth";
import { getCurrentUserLookup } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { createAppRateLimiter } from "@/lib/rate-limiter-factory";
import { getRequestIdentityKey } from "@/lib/request-identity";

const limiter = createAppRateLimiter({ limit: 20, windowMs: 60_000 });

export async function POST(request: NextRequest) {
  const requestId = getRequestId(request);
  const rateLimit = await limiter.check(getRequestKey(request));
  if (!rateLimit.allowed) {
    return jsonMessage("提交过于频繁，请稍后再试", { status: 429, requestId });
  }

  try {
    const formData = await request.formData();
    const userLookup = getCurrentUserLookup(request);
    const userId = userLookup?.id ?? "";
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
      return jsonMessage("用户不存在或会话已过期", { status: 401, requestId });
    }

    if (!profile.ok) {
      return NextResponse.json({ message: "画像信息不合法", errors: profile.errors, requestId }, { status: 400, headers: withRequestIdHeaders(requestId) });
    }

    if (!passwordSetup.ok) {
      return NextResponse.json({ message: "密码设置不合法", errors: passwordSetup.errors, requestId }, { status: 400, headers: withRequestIdHeaders(requestId) });
    }

    const passwordHash = passwordSetup.data ? await hashPassword(passwordSetup.data) : undefined;
    await prisma.user.update({
      where: { id: userId },
      data: {
        ...profile.data,
        ...(passwordHash ? { passwordHash } : {})
      }
    });

    return redirectWithRequestId(redirectUrlFromRequest(request, "/register/success"), { requestId });
  } catch (error) {
    return jsonError(error, { status: 500, requestId });
  }
}

function getRequestKey(request: NextRequest) {
  return getRequestIdentityKey(request, "profile");
}
