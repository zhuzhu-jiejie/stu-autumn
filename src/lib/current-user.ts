import { createHmac, timingSafeEqual } from "node:crypto";
import { DEMO_USER_EMAIL } from "./demo-user";

const SESSION_COOKIE_NAME = "student_autumn_session";
const DEFAULT_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const DEVELOPMENT_SESSION_SECRET = "student-autumn-development-session-secret";

export type CurrentUserLookup = { id: string } | { email: string };

type SessionOptions = {
  secret?: string;
  now?: () => number;
  maxAgeSeconds?: number;
  environment?: string;
};

type SessionPayload = {
  sub: string;
  exp: number;
};

export function createSessionCookie(userId: string, options: SessionOptions = {}) {
  const maxAgeSeconds = options.maxAgeSeconds ?? DEFAULT_SESSION_MAX_AGE_SECONDS;
  const expiresAt = Math.floor((options.now?.() ?? Date.now()) / 1000) + maxAgeSeconds;
  const payload = encodeBase64Url(JSON.stringify({ sub: userId, exp: expiresAt } satisfies SessionPayload));
  const signature = sign(payload, getSessionSecret(options));
  const secure = (options.environment ?? process.env.NODE_ENV) === "production" ? "; Secure" : "";

  return `${SESSION_COOKIE_NAME}=${payload}.${signature}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

export function getCurrentUserLookup(request: Request, options: SessionOptions = {}): CurrentUserLookup | null {
  const sessionUserId = getSessionUserId(request, options);
  if (sessionUserId) {
    return { id: sessionUserId };
  }

  const environment = options.environment ?? process.env.NODE_ENV;
  if (environment === "production") {
    return null;
  }

  const userId = request.headers.get("x-user-id")?.trim();

  if (userId) {
    return { id: userId };
  }

  return { email: DEMO_USER_EMAIL };
}

export function getSessionUserId(request: Request, options: SessionOptions = {}) {
  const rawCookie = getCookieValue(request.headers.get("cookie") ?? "", SESSION_COOKIE_NAME);
  if (!rawCookie) {
    return null;
  }

  const [payload, signature] = rawCookie.split(".");
  if (!payload || !signature) {
    return null;
  }

  const expectedSignature = sign(payload, getSessionSecret(options));
  if (!safeEqual(signature, expectedSignature)) {
    return null;
  }

  const session = parseSessionPayload(payload);
  const nowSeconds = Math.floor((options.now?.() ?? Date.now()) / 1000);
  if (!session?.sub || session.exp <= nowSeconds) {
    return null;
  }

  return session.sub;
}

function getSessionSecret(options: SessionOptions) {
  const secret = options.secret ?? process.env.SESSION_SECRET;
  if (secret) {
    return secret;
  }

  if ((options.environment ?? process.env.NODE_ENV) === "production") {
    throw new Error("SESSION_SECRET is required in production");
  }

  return DEVELOPMENT_SESSION_SECRET;
}

function getCookieValue(cookieHeader: string, name: string) {
  const cookies = cookieHeader.split(";").map((cookie) => cookie.trim());
  const prefix = `${name}=`;
  return cookies.find((cookie) => cookie.startsWith(prefix))?.slice(prefix.length) ?? null;
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function encodeBase64Url(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decodeBase64Url(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function parseSessionPayload(payload: string) {
  try {
    return JSON.parse(decodeBase64Url(payload)) as SessionPayload;
  } catch {
    return null;
  }
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}
