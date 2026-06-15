# PostgreSQL Docker Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current SQLite initialization path with a Docker-backed PostgreSQL development database and Prisma migration workflow.

**Architecture:** Keep the existing Next.js full-stack app. Move Prisma from SQLite to PostgreSQL, use PostgreSQL arrays/JSON for structured fields, run migrations through Prisma, and update pages/API/seed code to consume typed arrays instead of JSON-encoded strings.

**Tech Stack:** Docker Compose, PostgreSQL 16, Prisma, Next.js 16, TypeScript, Vitest, Playwright.

---

## File Structure

- Create: `docker-compose.yml` for local PostgreSQL.
- Create: `.env.example` for local PostgreSQL connection string.
- Modify: `package.json` database scripts.
- Modify: `prisma/schema.prisma` datasource and field types.
- Delete: `prisma/init.sql`.
- Modify: `prisma/seed.ts` to write arrays and JSON objects.
- Modify: `src/components/job-card.tsx` to read arrays directly.
- Modify: `src/app/jobs/page.tsx` to query and score PostgreSQL array data.
- Modify: `src/app/jobs/[id]/page.tsx` to render PostgreSQL array data.
- Modify: `src/app/api/recommendations/route.ts` to score PostgreSQL array data.
- Create or update: `README.md` with local setup commands.

## Task 1: Docker PostgreSQL Environment

**Files:**
- Create: `docker-compose.yml`
- Create: `.env.example`
- Modify: `.gitignore`

- [ ] **Step 1: Add Docker Compose**

Create `docker-compose.yml` with PostgreSQL 16, port `5432`, healthcheck, and volume `student_autumn_postgres_data`.

- [ ] **Step 2: Add environment example**

Create `.env.example`:

```env
DATABASE_URL="postgresql://student_autumn:student_autumn_dev_password@localhost:5432/student_autumn?schema=public"
```

- [ ] **Step 3: Verify Docker config**

Run:

```bash
docker compose config
```

Expected: configuration renders without errors.

- [ ] **Step 4: Commit**

```bash
git add docker-compose.yml .env.example .gitignore
git commit -m "chore: add local postgresql docker environment"
```

## Task 2: Prisma PostgreSQL Schema

**Files:**
- Modify: `package.json`
- Modify: `prisma/schema.prisma`
- Delete: `prisma/init.sql`

- [ ] **Step 1: Update scripts**

Set scripts:

```json
{
  "db:migrate": "prisma migrate dev",
  "db:deploy": "prisma migrate deploy",
  "db:reset": "prisma migrate reset",
  "db:seed": "tsx prisma/seed.ts",
  "db:studio": "prisma studio"
}
```

Remove the SQLite `db:push` script.

- [ ] **Step 2: Update datasource**

Change `provider = "sqlite"` to `provider = "postgresql"`.

- [ ] **Step 3: Upgrade structured fields**

Change:

```prisma
targetIndustries String[]
targetCities     String[]
skills           String[]
```

Change:

```prisma
cities            String[]
majorRequirements String[]
skillKeywords     String[]
```

Change:

```prisma
extractedData Json
beforeData    Json?
afterData     Json
```

- [ ] **Step 4: Delete SQLite init file**

Remove `prisma/init.sql`.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json prisma/schema.prisma
git rm prisma/init.sql
git commit -m "feat: switch prisma schema to postgresql"
```

## Task 3: Seed and Application Code Adaptation

**Files:**
- Modify: `prisma/seed.ts`
- Modify: `src/components/job-card.tsx`
- Modify: `src/app/jobs/page.tsx`
- Modify: `src/app/jobs/[id]/page.tsx`
- Modify: `src/app/api/recommendations/route.ts`

- [ ] **Step 1: Update seed data**

Remove `JSON.stringify` for user and job arrays. Write arrays directly:

```ts
targetIndustries: demoUserProfile.targetIndustries,
targetCities: demoUserProfile.targetCities,
skills: demoUserProfile.skills,
cities: ["上海", "杭州"],
majorRequirements: ["计算机", "软件工程"],
skillKeywords: ["Java", "Spring", "数据库"]
```

Write JSON fields as objects:

```ts
extractedData: { status: "OPEN", deadline: daysFromNow(14).toISOString() },
beforeData: { deadline: createdJobs[0].deadline?.toISOString() },
afterData: { deadline: daysFromNow(14).toISOString() }
```

- [ ] **Step 2: Remove page-level JSON parsing**

In all affected app/component files, remove `parseList` helpers and pass arrays directly into recommendation scoring and rendering.

- [ ] **Step 3: Type-check**

Run:

```bash
npm run build
```

Expected: TypeScript passes against PostgreSQL Prisma types.

- [ ] **Step 4: Commit**

```bash
git add prisma/seed.ts src/components/job-card.tsx src/app/jobs src/app/api/recommendations
git commit -m "feat: adapt app code to postgresql arrays"
```

## Task 4: Migration and Documentation

**Files:**
- Create: `prisma/migrations/*/migration.sql`
- Create or modify: `README.md`

- [ ] **Step 1: Start PostgreSQL**

Run:

```bash
docker compose up -d
```

Expected: PostgreSQL container is healthy.

- [ ] **Step 2: Create migration**

Run:

```bash
npm run db:migrate -- --name init_postgresql
```

Expected: Prisma creates the initial PostgreSQL migration and applies it.

- [ ] **Step 3: Seed database**

Run:

```bash
npm run db:seed
```

Expected: seed writes 24 companies, 48 jobs, 12 experiences, 6 application records, 1 source record, and 1 change proposal.

- [ ] **Step 4: Add README setup**

Document:

```bash
docker compose up -d
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

- [ ] **Step 5: Commit**

```bash
git add prisma/migrations README.md
git commit -m "docs: add postgresql setup instructions"
```

## Task 5: Final Verification

**Files:**
- No production file changes expected unless verification reveals a specific issue.

- [ ] **Step 1: Run full verification**

Run:

```bash
docker compose up -d
npm run db:migrate
npm run db:seed
npm run test
npm run build
npm run test:e2e
npm audit --omit=dev
git status --short --branch
```

Expected:

- Docker PostgreSQL is running.
- Migration and seed succeed.
- 3 Vitest files pass.
- Next.js build succeeds.
- 2 Playwright smoke tests pass.
- Audit reports 0 production vulnerabilities.
- Git status is clean after final commits.

## Self-Review

Spec coverage:

- Docker PostgreSQL, `.env.example`, Prisma provider, migration flow, array/JSON model upgrade, seed update, app code adaptation, README, and verification are covered.

Scope:

- Authentication, production deployment, Redis rate limiting, real AI, and real crawling remain out of scope.

Placeholder scan:

- The plan contains no unresolved placeholder markers.

Type consistency:

- PostgreSQL arrays flow through Prisma to existing recommendation code without changing the recommendation API.
