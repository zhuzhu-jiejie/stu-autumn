import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getRequestId, jsonError, jsonMessage, redirectUrlFromRequest, redirectWithRequestId, withRequestIdHeaders } from "@/lib/api-response";
import { buildPasswordSetupHash, validateOtpLoginInput } from "@/lib/auth";
import { createSessionCookie } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { createAppRateLimiter } from "@/lib/rate-limiter-factory";
import { getRequestIdentityKey } from "@/lib/request-identity";
import { securityHeaders } from "@/lib/security";

const limiter = createAppRateLimiter({ limit: 8, windowMs: 60_000 });

export async function POST(request: NextRequest) {
  const requestId = getRequestId(request);
  const rateLimit = await limiter.check(getRequestKey(request));
  if (!rateLimit.allowed) {
    return jsonMessage("登录请求过于频繁，请稍后再试", { status: 429, requestId });
  }

  try {
    const formData = await request.formData();
    const validation = validateOtpLoginInput({
      identifier: formData.get("identifier"),
      code: formData.get("code")
    });

    if (!validation.ok) {
      return NextResponse.json({ message: "登录信息不合法", errors: validation.errors, requestId }, { status: 400, headers: withRequestIdHeaders(requestId) });
    }

    const { identifier } = validation.data;
    const where = identifier.kind === "email" ? { email: identifier.value } : { phone: identifier.value };
    const existingUser = await prisma.user.findUnique({ where, select: { id: true, school: true } });

    if (existingUser) {
      const target = existingUser.school ? "/" : `/onboarding/profile?userId=${encodeURIComponent(existingUser.id)}`;
      return redirectWithSession(redirectUrlFromRequest(request, target), existingUser.id, requestId);
    }

    const passwordHash = await buildPasswordSetupHash(identifier.value);
    const user = await prisma.user.create({
      data: {
        email: identifier.kind === "email" ? identifier.value : undefined,
        phone: identifier.kind === "phone" ? identifier.value : undefined,
        passwordHash,
        nickname: makeDefaultNickname(identifier.value)
      },
      select: { id: true }
    });

    return redirectWithSession(redirectUrlFromRequest(request, `/onboarding/profile?userId=${encodeURIComponent(user.id)}&new=1`), user.id, requestId);
  } catch (error) {
    if (isUniqueIdentifierError(error)) {
      return jsonMessage("账号已存在，请重新提交验证码登录", { status: 409, requestId });
    }

    return jsonError(error, { status: 500, requestId });
  }
}

function getRequestKey(request: NextRequest) {
  return getRequestIdentityKey(request, "auth");
}

function makeDefaultNickname(identifier: string) {
  if (identifier.includes("@")) {
    return identifier.split("@")[0] || "秋招同学";
  }

  return `同学${identifier.slice(-4)}`;
}

function isUniqueIdentifierError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

function redirectWithSession(url: URL, userId: string, requestId: string) {
  const response = redirectWithRequestId(url, { requestId });
  response.headers.append("Set-Cookie", createSessionCookie(userId));
  for (const [key, value] of Object.entries(securityHeaders)) {
    response.headers.set(key, value);
  }
  return response;
}
