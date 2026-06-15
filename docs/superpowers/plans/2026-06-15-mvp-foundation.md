# Student Autumn MVP Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first usable Student Autumn MVP: users can browse autumn recruiting intelligence, search companies/jobs, view company details, publish structured experiences, and manage application records with mock AI recommendation entry points.

**Architecture:** Use a single Next.js application with route handlers for server APIs, Prisma for typed persistence, and SQLite for local development. Keep the first version data-driven with seed data so the UI is useful immediately before real crawlers are added. Security and concurrency controls are part of the MVP foundation: all mutation APIs validate inputs, run writes through Prisma transactions, enforce ownership checks through the current user boundary, and return consistent error responses.

**Tech Stack:** Next.js App Router, TypeScript, React, Tailwind CSS, Prisma, SQLite, Vitest, Playwright, ESLint.

---

## File Structure

- Create: `package.json` for scripts and dependencies.
- Create: `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `tailwind.config.ts`, `.eslintrc.json`, `.gitignore`.
- Create: `prisma/schema.prisma` for users, companies, jobs, experiences, application records, source records, and change proposals.
- Create: `prisma/seed.ts` for representative seed data across industries and company types.
- Create: `src/lib/prisma.ts` for Prisma client reuse.
- Create: `src/lib/security.ts` for input normalization, request guards, security headers, and safe errors.
- Create: `src/lib/rate-limit.ts` for local in-memory rate limiting around mutation endpoints.
- Create: `src/lib/recommendation.ts` for deterministic rule-based job matching.
- Create: `src/lib/mock-ai.ts` for safe mock AI outputs.
- Create: `src/lib/demo-user.ts` for the first local user profile.
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css` for the shell and homepage.
- Create: `src/app/companies/page.tsx`, `src/app/companies/[id]/page.tsx` for company listing and detail.
- Create: `src/app/jobs/page.tsx`, `src/app/jobs/[id]/page.tsx` for job listing and detail.
- Create: `src/app/experiences/page.tsx`, `src/app/experiences/new/page.tsx` for structured experience browsing and publishing.
- Create: `src/app/applications/page.tsx` for the personal application board.
- Create: `src/app/admin/page.tsx` for manual maintenance and pending change review.
- Create: `src/app/api/experiences/route.ts`, `src/app/api/applications/route.ts`, `src/app/api/recommendations/route.ts` for MVP mutations and recommendation data.
- Create: `src/components/*` for reusable navigation, filters, cards, badges, and empty states.
- Create: `tests/security.test.ts`, `tests/recommendation.test.ts`, `tests/mock-ai.test.ts`, `tests/smoke.spec.ts`.

## Task 1: Scaffold the Next.js App

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `postcss.config.mjs`
- Create: `tailwind.config.ts`
- Create: `.eslintrc.json`
- Create: `.gitignore`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`

- [ ] **Step 1: Create package and config files**

Use these scripts:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "db:push": "prisma db push",
    "db:seed": "tsx prisma/seed.ts"
  }
}
```

- [ ] **Step 2: Install dependencies**

Run:

```bash
npm install next react react-dom @prisma/client lucide-react clsx
npm install -D typescript @types/node @types/react @types/react-dom tailwindcss postcss autoprefixer prisma tsx vitest @vitejs/plugin-react playwright eslint eslint-config-next
```

Expected: dependencies are added to `package-lock.json`.

- [ ] **Step 3: Add the root app shell**

Implement `src/app/layout.tsx` with a persistent top navigation:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Autumn",
  description: "大学生秋招情报、岗位推荐、经验分享与投递管理平台"
};

const navItems = [
  ["首页", "/"],
  ["企业汇总", "/companies"],
  ["岗位库", "/jobs"],
  ["经验分享", "/experiences"],
  ["我的投递", "/applications"],
  ["后台管理", "/admin"]
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <header className="site-header">
          <a className="brand" href="/">Student Autumn</a>
          <nav>
            {navItems.map(([label, href]) => (
              <a key={href} href={href}>{label}</a>
            ))}
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Add the homepage**

Implement `src/app/page.tsx` with search, latest intelligence, due-soon jobs, industry tracks, recommended jobs, and application summary sections.

- [ ] **Step 5: Verify scaffold**

Run:

```bash
npm run build
```

Expected: Next.js production build succeeds.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json tsconfig.json next.config.ts postcss.config.mjs tailwind.config.ts .eslintrc.json .gitignore src/app
git commit -m "feat: scaffold student autumn app"
```

## Task 2: Define Database Schema and Seed Data

**Files:**
- Create: `prisma/schema.prisma`
- Create: `prisma/seed.ts`
- Create: `src/lib/prisma.ts`
- Create: `src/lib/demo-user.ts`

- [ ] **Step 1: Write Prisma schema**

Define these models: `User`, `Company`, `Job`, `Experience`, `ApplicationRecord`, `SourceRecord`, `ChangeProposal`. Use enums for company type, recruitment status, job family, experience stage, application status, source type, and review status.

Add these integrity constraints:

- `User.email` is unique.
- `Company.name` is unique.
- `ApplicationRecord` has a unique compound index on `userId` and `jobId`.
- `SourceRecord.sourceUrl` and `SourceRecord.fetchedAt` use an index for freshness checks.
- `ChangeProposal.status` and `reviewedAt` use an index for admin queue queries.
- Every user-owned record stores `userId`; MVP APIs must filter by the current user instead of trusting client-provided ownership fields.

- [ ] **Step 2: Seed representative data**

Seed at least 24 companies across 8 industry tracks, with company types covering foreign company, state-owned company, private company, public institution, joint venture, and listed company. Seed at least 40 jobs, 12 experiences, and 6 application records for the demo user.

- [ ] **Step 3: Push schema and seed**

Run:

```bash
npm run db:push
npm run db:seed
```

Expected: `prisma/dev.db` is created and contains seeded records.

- [ ] **Step 4: Commit**

```bash
git add prisma src/lib/prisma.ts src/lib/demo-user.ts
git commit -m "feat: add database schema and seed data"
```

## Task 3: Add Security and Concurrency Foundation

**Files:**
- Create: `src/lib/security.ts`
- Create: `src/lib/rate-limit.ts`
- Test: `tests/security.test.ts`

- [ ] **Step 1: Write failing tests**

Cover these behaviors:

```ts
import { createRateLimiter } from "../src/lib/rate-limit";
import { normalizeText, requireFields, safeError } from "../src/lib/security";

test("normalizes user text and rejects missing required fields", () => {
  expect(normalizeText("  软件工程\n")).toBe("软件工程");
  expect(() => requireFields({ major: "", degree: "本科" }, ["major", "degree"])).toThrow("major is required");
});

test("rate limiter blocks excessive requests inside a time window", () => {
  const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
  expect(limiter.check("user-1").allowed).toBe(true);
  expect(limiter.check("user-1").allowed).toBe(true);
  expect(limiter.check("user-1").allowed).toBe(false);
});

test("safe errors hide internal messages from clients", () => {
  expect(safeError(new Error("database password leaked")).message).toBe("请求处理失败，请稍后重试");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm run test -- tests/security.test.ts
```

Expected: FAIL because security helpers do not exist.

- [ ] **Step 3: Implement security helpers**

Implement:

- `normalizeText(value)` trims strings and collapses repeated whitespace.
- `requireFields(data, fields)` throws for missing empty values.
- `safeError(error)` returns a generic public error message.
- `securityHeaders` exports `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and `Permissions-Policy`.
- `createRateLimiter({ limit, windowMs })` tracks request counts by key and returns `{ allowed, remaining, resetAt }`.

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
npm run test -- tests/security.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/security.ts src/lib/rate-limit.ts tests/security.test.ts
git commit -m "feat: add security foundation"
```

## Task 4: Implement Rule-Based Recommendation Core

**Files:**
- Create: `src/lib/recommendation.ts`
- Test: `tests/recommendation.test.ts`

- [ ] **Step 1: Write failing tests**

Cover these behaviors:

```ts
import { scoreJobForUser } from "../src/lib/recommendation";

test("prioritizes open undergraduate jobs matching major and city", () => {
  const result = scoreJobForUser({
    user: {
      major: "软件工程",
      degree: "本科",
      targetIndustries: ["互联网 / 软件"],
      targetCities: ["上海"],
      skills: ["Java", "数据库", "React"]
    },
    job: {
      status: "OPEN",
      industry: "互联网 / 软件",
      cities: ["上海", "杭州"],
      degreeRequirement: "本科及以上",
      majorRequirements: ["计算机", "软件工程"],
      skillKeywords: ["Java", "Spring", "数据库"],
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10)
    }
  });

  expect(result.score).toBeGreaterThanOrEqual(80);
  expect(result.reasons).toContain("专业匹配");
  expect(result.reasons).toContain("城市匹配");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm run test -- tests/recommendation.test.ts
```

Expected: FAIL because `recommendation.ts` does not exist.

- [ ] **Step 3: Implement recommendation scoring**

Rules:

- +30 for major match.
- +20 for skill keyword overlap.
- +15 for target industry match.
- +15 for target city match.
- +10 if undergraduate can apply.
- +10 if open and not expired.
- -30 if closed or expired.
- Return score clamped to 0-100 plus `reasons` and `gaps`.

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
npm run test -- tests/recommendation.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/recommendation.ts tests/recommendation.test.ts
git commit -m "feat: add rule based job recommendation"
```

## Task 5: Build Company Directory and Details

**Files:**
- Create: `src/components/status-badge.tsx`
- Create: `src/components/company-card.tsx`
- Create: `src/components/filter-bar.tsx`
- Create: `src/app/companies/page.tsx`
- Create: `src/app/companies/[id]/page.tsx`

- [ ] **Step 1: Implement company filters**

Support query params: `q`, `industry`, `companyType`, `status`, `undergraduate`, `city`.

- [ ] **Step 2: Render company cards**

Each card must display name, logo fallback, industry, company type, autumn status, official career URL, job count, undergraduate availability, major summary, last verified time, and source confidence.

- [ ] **Step 3: Render company detail**

Show official links, current status, source confidence, verified time, job list, related experiences, and feedback entry placeholder.

- [ ] **Step 4: Verify manually**

Run:

```bash
npm run dev
```

Open `http://localhost:3000/companies`.

Expected: cards can be filtered, and detail pages load seeded company data.

- [ ] **Step 5: Commit**

```bash
git add src/components src/app/companies
git commit -m "feat: add company directory"
```

## Task 6: Build Job Library and Mock AI Detail

**Files:**
- Create: `src/components/job-card.tsx`
- Create: `src/lib/mock-ai.ts`
- Create: `src/app/jobs/page.tsx`
- Create: `src/app/jobs/[id]/page.tsx`
- Create: `src/app/api/recommendations/route.ts`
- Test: `tests/mock-ai.test.ts`

- [ ] **Step 1: Write mock AI tests**

Assert that mock output includes match percentage, matched strengths, gaps, resume advice, and preparation plan. Assert that missing JD produces a safe fallback instead of fabricated details.

- [ ] **Step 2: Implement job listing**

Support filters: `q`, `jobFamily`, `industry`, `city`, `status`, `degree`, `major`.

- [ ] **Step 3: Implement job detail**

Show job facts from structured data only. Render mock AI output as suggestions and label it as reference advice.

- [ ] **Step 4: Verify**

Run:

```bash
npm run test -- tests/mock-ai.test.ts
npm run build
```

Expected: tests and build pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/job-card.tsx src/lib/mock-ai.ts src/app/jobs src/app/api/recommendations tests/mock-ai.test.ts
git commit -m "feat: add job library and mock ai detail"
```

## Task 7: Build Experience Sharing Flow

**Files:**
- Create: `src/app/experiences/page.tsx`
- Create: `src/app/experiences/new/page.tsx`
- Create: `src/app/api/experiences/route.ts`
- Create: `src/components/experience-card.tsx`

- [ ] **Step 1: Implement experience listing**

Filter by company, job family, major, stage, result status, and year.

- [ ] **Step 2: Implement structured publish form**

Required fields: anonymous display, major, degree, company, job, application year, batch, stage, result status, content.

- [ ] **Step 3: Implement API validation**

Reject empty required fields with status `400`. Normalize text inputs, enforce mutation rate limiting by current user, ignore client-provided `userId`, and create valid experience records inside a Prisma transaction with status `PUBLISHED` for local MVP.

- [ ] **Step 4: Verify**

Run:

```bash
npm run build
```

Expected: form route compiles and submitted experience appears in listing after refresh.

- [ ] **Step 5: Commit**

```bash
git add src/app/experiences src/app/api/experiences src/components/experience-card.tsx
git commit -m "feat: add structured experience sharing"
```

## Task 8: Build Application Board

**Files:**
- Create: `src/app/applications/page.tsx`
- Create: `src/app/api/applications/route.ts`
- Create: `src/components/application-board.tsx`

- [ ] **Step 1: Implement board columns**

Columns: interested, saved, preparing, applied, written test, interview, offer, rejected, withdrawn, ended.

- [ ] **Step 2: Implement status update API**

Accept `recordId` and `status`, validate enum value, rate-limit updates, filter by current user ownership, and update `ApplicationRecord.updatedAt` inside a Prisma transaction.

- [ ] **Step 3: Render reminders**

Show deadline and `reminderAt` with urgent styling when within 7 days.

- [ ] **Step 4: Verify**

Run:

```bash
npm run build
```

Expected: board renders seeded records and status updates persist.

- [ ] **Step 5: Commit**

```bash
git add src/app/applications src/app/api/applications src/components/application-board.tsx
git commit -m "feat: add application tracking board"
```

## Task 9: Build Manual Admin MVP

**Files:**
- Create: `src/app/admin/page.tsx`
- Create: `src/components/admin-change-list.tsx`

- [ ] **Step 1: Render maintenance dashboard**

Show counts for companies, jobs, experiences pending review, source records, pending change proposals, failed sources, and stale links.

- [ ] **Step 2: Render pending change proposals**

Display before/after JSON summaries with approve/reject disabled buttons marked as next-phase placeholders.

- [ ] **Step 3: Verify**

Run:

```bash
npm run build
```

Expected: admin page compiles and displays seeded operational data.

- [ ] **Step 4: Commit**

```bash
git add src/app/admin src/components/admin-change-list.tsx
git commit -m "feat: add manual admin dashboard"
```

## Task 10: Add Smoke Tests and Final Verification

**Files:**
- Create: `tests/smoke.spec.ts`
- Modify: `package.json`

- [ ] **Step 1: Add Playwright smoke test**

Test routes:

```ts
test("core pages render", async ({ page }) => {
  for (const path of ["/", "/companies", "/jobs", "/experiences", "/applications", "/admin"]) {
    await page.goto(path);
    await expect(page.locator("body")).toContainText("Student Autumn");
  }
});
```

- [ ] **Step 2: Run final checks**

Run:

```bash
npm run test
npm run build
npm run test:e2e
git status --short
```

Expected: unit tests, build, and smoke tests pass; git status only shows intentional changes before the final commit.

- [ ] **Step 3: Commit**

```bash
git add tests package.json package-lock.json
git commit -m "test: add mvp smoke coverage"
```

## Self-Review

Spec coverage:

- Product positioning, navigation, homepage, company directory, company details, job library, experience sharing, application tracking, mock AI boundary, source confidence, admin pending changes, phased development, mutation validation, ownership checks, rate limiting, transaction-backed writes, and safe error handling are covered.
- Real crawling is intentionally excluded from this MVP plan and belongs to a separate phase-two plan.
- Real authentication is intentionally delayed; the first local MVP uses a demo user so product flows can be built and tested quickly.
- Real AI API integration is intentionally delayed; mock AI preserves the interaction surface without fabricating recruitment facts.

Placeholder scan:

- The plan contains no unresolved placeholder markers.
- Disabled admin approve/reject controls are explicitly marked as next-phase scope, not unfinished MVP behavior.

Type consistency:

- Recommendation, mock AI, page, and API tasks all use the same user/company/job/application concepts from the Prisma schema.
