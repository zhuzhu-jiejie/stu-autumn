type RateLimiterOptions = {
  limit: number;
  windowMs: number;
  now?: () => number;
};

type RateLimitState = {
  count: number;
  resetAt: number;
};

type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
};

export function createRateLimiter({ limit, windowMs, now = Date.now }: RateLimiterOptions) {
  const states = new Map<string, RateLimitState>();

  return {
    check(key: string): RateLimitResult {
      const currentTime = now();
      const existing = states.get(key);

      if (!existing || currentTime >= existing.resetAt) {
        const resetAt = currentTime + windowMs;
        states.set(key, { count: 1, resetAt });
        return { allowed: true, remaining: Math.max(limit - 1, 0), resetAt };
      }

      if (existing.count >= limit) {
        return { allowed: false, remaining: 0, resetAt: existing.resetAt };
      }

      existing.count += 1;
      return {
        allowed: true,
        remaining: Math.max(limit - existing.count, 0),
        resetAt: existing.resetAt
      };
    },
    reset(key?: string) {
      if (key) {
        states.delete(key);
        return;
      }

      states.clear();
    }
  };
}
