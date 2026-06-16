export function getRequestIdentityKey(request: Request, scope: string) {
  const userId = request.headers.get("x-user-id")?.trim();
  if (userId) {
    return `user:${scope}:${userId}`;
  }

  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwardedFor) {
    return `ip:${scope}:${forwardedFor}`;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return `ip:${scope}:${realIp}`;
  }

  return `local:${scope}`;
}
