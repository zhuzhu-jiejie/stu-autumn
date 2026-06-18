type RateLimiterOptions = {
  limit: number;
  windowMs: number;
  now?: () => number;
};

export type RateLimitState = {
  count: number;
  resetAt: number;
};

type MaybePromise<T> = T | Promise<T>;

export type RateLimitStore = {
  get(key: string): MaybePromise<RateLimitState | undefined>;
  set(key: string, state: RateLimitState): MaybePromise<void>;
  delete(key: string): MaybePromise<void>;
  clear(): MaybePromise<void>;
};

type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
};

export class MemoryRateLimitStore implements RateLimitStore {
  private readonly states = new Map<string, RateLimitState>();

  get(key: string) {
    return this.states.get(key);
  }

  set(key: string, state: RateLimitState) {
    this.states.set(key, state);
  }

  delete(key: string) {
    this.states.delete(key);
  }

  clear() {
    this.states.clear();
  }
}

type ExtensibleRateLimiterOptions = RateLimiterOptions & {
  store?: RateLimitStore;
};

export function createRateLimiter({ limit, windowMs, now = Date.now, store = new MemoryRateLimitStore() }: ExtensibleRateLimiterOptions) {

  return {
    async check(key: string): Promise<RateLimitResult> {
      const currentTime = now();
      const existing = await store.get(key);

      if (!existing || currentTime >= existing.resetAt) {
        const resetAt = currentTime + windowMs;
        await store.set(key, { count: 1, resetAt });
        return { allowed: true, remaining: Math.max(limit - 1, 0), resetAt };
      }

      if (existing.count >= limit) {
        return { allowed: false, remaining: 0, resetAt: existing.resetAt };
      }

      existing.count += 1;
      await store.set(key, existing);
      return {
        allowed: true,
        remaining: Math.max(limit - existing.count, 0),
        resetAt: existing.resetAt
      };
    },
    async reset(key?: string) {
      if (key) {
        await store.delete(key);
        return;
      }

      await store.clear();
    }
  };
}
