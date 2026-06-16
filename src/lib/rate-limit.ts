type RateLimiterOptions = {
  limit: number;
  windowMs: number;
  now?: () => number;
};

type RateLimitState = {
  count: number;
  resetAt: number;
};

export type RateLimitStore = {
  get(key: string): RateLimitState | undefined;
  set(key: string, state: RateLimitState): void;
  delete(key: string): void;
  clear(): void;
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
    check(key: string): RateLimitResult {
      const currentTime = now();
      const existing = store.get(key);

      if (!existing || currentTime >= existing.resetAt) {
        const resetAt = currentTime + windowMs;
        store.set(key, { count: 1, resetAt });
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
        store.delete(key);
        return;
      }

      store.clear();
    }
  };
}
