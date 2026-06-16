export const securityHeaders: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
};

export function normalizeText(value: unknown) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().replace(/\s+/g, " ");
}

export function pickEnumValue<T extends string>(value: unknown, allowedValues: readonly T[]) {
  const normalized = normalizeText(value);

  return allowedValues.includes(normalized as T) ? (normalized as T) : undefined;
}

export function requireFields<T extends Record<string, unknown>>(data: T, fields: Array<keyof T>) {
  for (const field of fields) {
    const value = data[field];
    const missingString = typeof value === "string" && normalizeText(value).length === 0;

    if (value === undefined || value === null || missingString) {
      throw new Error(`${String(field)} is required`);
    }
  }
}

export function safeError(error: unknown) {
  console.error(error);
  return {
    message: "请求处理失败，请稍后重试"
  };
}
