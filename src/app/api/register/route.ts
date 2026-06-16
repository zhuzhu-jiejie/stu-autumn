import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { hashPassword, validateRegistrationInput } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createRateLimiter } from "@/lib/rate-limit";
import { getRequestIdentityKey } from "@/lib/request-identity";
import { safeError, securityHeaders } from "@/lib/security";

const limiter = createRateLimiter({ limit: 5, windowMs: 60_000 });

export async function POST(request: NextRequest) {
  const rateLimit = limiter.check(getRequestKey(request));
  if (!rateLimit.allowed) {
    return NextResponse.json({ message: "注册请求过于频繁，请稍后再试" }, { status: 429, headers: securityHeaders });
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
      return NextResponse.json({ message: "注册信息不合法", errors: validation.errors }, { status: 400, headers: securityHeaders });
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

    return NextResponse.redirect(new URL(`/onboarding/profile?userId=${encodeURIComponent(user.id)}`, request.url), { headers: securityHeaders });
  } catch (error) {
    if (isUniqueEmailError(error)) {
      return NextResponse.json({ message: "该邮箱已经注册" }, { status: 409, headers: securityHeaders });
    }

    return NextResponse.json(safeError(error), { status: 500, headers: securityHeaders });
  }
}

function getRequestKey(request: NextRequest) {
  return getRequestIdentityKey(request, "register");
}

function isUniqueEmailError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}
