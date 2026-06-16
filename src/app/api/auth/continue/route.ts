import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { buildPasswordSetupHash, validateOtpLoginInput } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createRateLimiter } from "@/lib/rate-limit";
import { getRequestIdentityKey } from "@/lib/request-identity";
import { safeError, securityHeaders } from "@/lib/security";

const limiter = createRateLimiter({ limit: 8, windowMs: 60_000 });

export async function POST(request: NextRequest) {
  const rateLimit = limiter.check(getRequestKey(request));
  if (!rateLimit.allowed) {
    return NextResponse.json({ message: "登录请求过于频繁，请稍后再试" }, { status: 429, headers: securityHeaders });
  }

  try {
    const formData = await request.formData();
    const validation = validateOtpLoginInput({
      identifier: formData.get("identifier"),
      code: formData.get("code")
    });

    if (!validation.ok) {
      return NextResponse.json({ message: "登录信息不合法", errors: validation.errors }, { status: 400, headers: securityHeaders });
    }

    const { identifier } = validation.data;
    const where = identifier.kind === "email" ? { email: identifier.value } : { phone: identifier.value };
    const existingUser = await prisma.user.findUnique({ where, select: { id: true, school: true } });

    if (existingUser) {
      const target = existingUser.school ? "/" : `/onboarding/profile?userId=${encodeURIComponent(existingUser.id)}`;
      return NextResponse.redirect(new URL(target, request.url), { headers: securityHeaders });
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

    return NextResponse.redirect(new URL(`/onboarding/profile?userId=${encodeURIComponent(user.id)}&new=1`, request.url), { headers: securityHeaders });
  } catch (error) {
    if (isUniqueIdentifierError(error)) {
      return NextResponse.json({ message: "账号已存在，请重新提交验证码登录" }, { status: 409, headers: securityHeaders });
    }

    return NextResponse.json(safeError(error), { status: 500, headers: securityHeaders });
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
