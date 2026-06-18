import type { RateLimitState, RateLimitStore } from "./rate-limit";

type RedisFetch = (input: string, init?: RequestInit) => Promise<Response>;

type RedisRateLimitStoreOptions = {
  url: string;
  token: string;
  fetch?: RedisFetch;
};

export class RedisRateLimitStore implements RateLimitStore {
  private readonly fetcher: RedisFetch;

  constructor(private readonly options: RedisRateLimitStoreOptions) {
    this.fetcher = options.fetch ?? fetch;
  }

  async get(key: string) {
    const result = await this.command<string | null>(["GET", key]);
    if (!result) {
      return undefined;
    }

    return JSON.parse(result) as RateLimitState;
  }

  async set(key: string, state: RateLimitState) {
    await this.command(["SET", key, JSON.stringify(state), "PXAT", state.resetAt]);
  }

  async delete(key: string) {
    await this.command(["DEL", key]);
  }

  async clear() {
    throw new Error("RedisRateLimitStore.clear is intentionally unsupported; reset a specific key instead");
  }

  private async command<T = unknown>(command: Array<string | number>) {
    const response = await this.fetcher(this.options.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.options.token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(command)
    });

    if (!response.ok) {
      throw new Error(`Redis rate limit command failed with ${response.status}`);
    }

    const payload = (await response.json()) as { result?: T; error?: string };
    if (payload.error) {
      throw new Error(payload.error);
    }

    return payload.result as T;
  }
}
