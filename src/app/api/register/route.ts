import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { hashPassword, validateRegistrationInput } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createRateLimiter } from "@/lib/rate-limit";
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
      nickname: formData.get("nickname"),
      school: formData.get("school"),
      degree: formData.get("degree"),
      grade: formData.get("grade"),
      major: formData.get("major"),
      graduationYear: formData.get("graduationYear"),
      targetIndustries: formData.get("targetIndustries"),
      targetCities: formData.get("targetCities"),
      skills: formData.get("skills")
    });

    if (!validation.ok) {
      return NextResponse.json({ message: "注册信息不合法", errors: validation.errors }, { status: 400, headers: securityHeaders });
    }

    const { password, ...userData } = validation.data;
    const passwordHash = await hashPassword(password);

    await prisma.user.create({
      data: {
        ...userData,
        passwordHash
      }
    });

    return NextResponse.redirect(new URL("/register/success", request.url), { headers: securityHeaders });
  } catch (error) {
    if (isUniqueEmailError(error)) {
      return NextResponse.json({ message: "该邮箱已经注册" }, { status: 409, headers: securityHeaders });
    }

    return NextResponse.json(safeError(error), { status: 500, headers: securityHeaders });
  }
}

function getRequestKey(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local-register";
}

function isUniqueEmailError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}
