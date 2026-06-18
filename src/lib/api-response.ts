import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { securityHeaders } from "./security";

const REQUEST_ID_PATTERN = /^[A-Za-z0-9._:-]{3,128}$/;
const GENERIC_ERROR_MESSAGE = "请求处理失败，请稍后重试";

type ResponseOptions = {
  requestId: string;
  status?: number;
  message?: string;
};

export function getRequestId(request: Request) {
  const incoming = request.headers.get("x-request-id")?.trim();
  if (incoming && REQUEST_ID_PATTERN.test(incoming)) {
    return incoming;
  }

  return randomUUID();
}

export function jsonError(error: unknown, { requestId, status = 500, message = GENERIC_ERROR_MESSAGE }: ResponseOptions) {
  console.error({ requestId, error });
  return NextResponse.json(
    { message, requestId },
    {
      status,
      headers: withRequestIdHeaders(requestId)
    }
  );
}

export function jsonMessage(message: string, { requestId, status = 200 }: ResponseOptions) {
  return NextResponse.json(
    { message, requestId },
    {
      status,
      headers: withRequestIdHeaders(requestId)
    }
  );
}

export function jsonPayload<T extends Record<string, unknown>>(payload: T, { requestId, status = 200 }: ResponseOptions) {
  return NextResponse.json(
    { ...payload, requestId },
    {
      status,
      headers: withRequestIdHeaders(requestId)
    }
  );
}

export function redirectWithRequestId(url: string | URL, { requestId, status }: ResponseOptions) {
  return NextResponse.redirect(url, {
    status,
    headers: withRequestIdHeaders(requestId)
  });
}

export function redirectUrlFromRequest(request: Request, path: string) {
  const requestUrl = new URL(request.url);
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const protocol = forwardedProto || requestUrl.protocol.replace(":", "");
  const host = forwardedHost || request.headers.get("host") || requestUrl.host;

  return new URL(path, `${protocol}://${host}`);
}

export function withRequestIdHeaders(requestId: string, extraHeaders?: HeadersInit) {
  return {
    ...securityHeaders,
    ...Object.fromEntries(new Headers(extraHeaders).entries()),
    "x-request-id": requestId
  };
}
