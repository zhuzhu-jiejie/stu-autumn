import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getRequestId, jsonError, jsonMessage, redirectUrlFromRequest, redirectWithRequestId, withRequestIdHeaders } from "@/lib/api-response";
import { hashPassword, validateRegistrationInput } from "@/lib/auth";
import { createSessionCookie } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { createAppRateLimiter } from "@/lib/rate-limiter-factory";
import { getRequestIdentityKey } from "@/lib/request-identity";

const limiter = createAppRateLimiter({ limit: 5, windowMs: 60_000 });

export async function POST(request: NextRequest) {
  const requestId = getRequestId(request);
  const rateLimit = await limiter.check(getRequestKey(request));
  if (!rateLimit.allowed) {
    return jsonMessage("注册请求过于频繁，请稍后再试", { status: 429, requestId });
  }

  try {
    const formData = await request.formData();
    const validation = validateRegistrationInput({
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
      nickname: formData.get("nickname")
    });

    if (!validation.ok) {
      return NextResponse.json({ message: "注册信息不合法", errors: validation.errors, requestId }, { status: 400, headers: withRequestIdHeaders(requestId) });
    }

    const { password, ...userData } = validation.data;
    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        ...userData,
        passwordHash
      },
      select: { id: true }
    });

    const response = redirectWithRequestId(redirectUrlFromRequest(request, `/onboarding/profile?userId=${encodeURIComponent(user.id)}`), { requestId });
    response.headers.append("Set-Cookie", createSessionCookie(user.id));
    return response;
  } catch (error) {
    if (isUniqueEmailError(error)) {
      return jsonMessage("该邮箱已经注册", { status: 409, requestId });
    }

    return jsonError(error, { status: 500, requestId });
  }
}

function getRequestKey(request: NextRequest) {
  return getRequestIdentityKey(request, "register");
}

function isUniqueEmailError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}
