import { createRateLimiter, MemoryRateLimitStore } from "./rate-limit";
import { RedisRateLimitStore } from "./redis-rate-limit-store";

type RateLimiterFactoryOptions = {
  limit: number;
  windowMs: number;
  now?: () => number;
  env?: Record<string, string | undefined>;
  fetch?: (input: string, init?: RequestInit) => Promise<Response>;
};

export function createAppRateLimiter({ limit, windowMs, now, env = process.env, fetch }: RateLimiterFactoryOptions) {
  const redisUrl = env.RATE_LIMIT_REDIS_URL;
  const redisToken = env.RATE_LIMIT_REDIS_TOKEN;
  const store =
    redisUrl && redisToken
      ? new RedisRateLimitStore({ url: redisUrl, token: redisToken, fetch })
      : new MemoryRateLimitStore();

  return createRateLimiter({ limit, windowMs, now, store });
}
