# Production Stability Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace demo-trusting request identity with server-side session helpers, add Redis-backed rate limiting, and introduce request IDs plus consistent API error logging.

**Architecture:** Keep the current API route shape and add focused infrastructure modules under `src/lib`. Session lookup is centralized in `current-user.ts`, rate limiting remains behind `RateLimitStore`, and API responses gain request IDs through small wrappers instead of route-specific logging code.

**Tech Stack:** Next.js App Router, TypeScript, Prisma, Vitest, optional Upstash-compatible Redis REST API.

---

### Task 1: Session Lookup Boundary

**Files:**
- Modify: `src/lib/current-user.ts`
- Test: `tests/stability.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
expect(getCurrentUserLookup(requestWithCookie)).toEqual({ id: "user-123" });
expect(getCurrentUserLookup(requestWithoutSessionInProduction)).toBeNull();
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm run test -- --run tests/stability.test.ts`

- [ ] **Step 3: Implement minimal session parsing**

Read `student_autumn_session` from Cookie, allow `x-user-id` only outside production, and keep demo fallback only outside production.

- [ ] **Step 4: Run tests to verify pass**

Run: `npm run test -- --run tests/stability.test.ts`

### Task 2: Redis Rate Limit Store

**Files:**
- Create: `src/lib/redis-rate-limit-store.ts`
- Modify: `src/lib/rate-limit.ts`
- Test: `tests/rate-limit-redis.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
const store = new RedisRateLimitStore({ url, token, fetch: fakeFetch });
store.set("auth:ip", { count: 1, resetAt: 1000 });
expect(await store.get("auth:ip")).toEqual({ count: 1, resetAt: 1000 });
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm run test -- --run tests/rate-limit-redis.test.ts`

- [ ] **Step 3: Implement async rate limiter store support**

Support sync memory store and async Redis store through `await limiter.check(key)`.

- [ ] **Step 4: Run tests to verify pass**

Run: `npm run test -- --run tests/rate-limit-redis.test.ts tests/security.test.ts tests/stability.test.ts`

### Task 3: Request IDs and API Error Responses

**Files:**
- Create: `src/lib/api-response.ts`
- Modify: API routes under `src/app/api/**/route.ts`
- Test: `tests/api-response.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
const response = jsonError(new Error("boom"), { status: 500, requestId: "req_1" });
expect(response.headers.get("x-request-id")).toBe("req_1");
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm run test -- --run tests/api-response.test.ts`

- [ ] **Step 3: Implement helpers and route integration**

Add `getRequestId`, `jsonOk`, `jsonError`, `redirectWithRequestId`, then use them in routes touched by auth and user writes.

- [ ] **Step 4: Run verification**

Run: `npm run test -- --run`, `npm run build`, and `npm audit --omit=dev`.
