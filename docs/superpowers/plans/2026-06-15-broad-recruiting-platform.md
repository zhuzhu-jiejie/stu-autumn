# Broad Recruiting Platform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the current autumn recruitment MVP into a broader recruiting information platform for students, interns, fresh graduates, and 0-3 year junior professionals, while keeping autumn and spring recruitment as dedicated campus-recruitment columns.

**Architecture:** Keep the existing Next.js full-stack application, Prisma/PostgreSQL schema, and current Company/Job/Experience/ApplicationRecord/SourceRecord/ChangeProposal boundaries. Extend the data model with recruitment type, audience, experience, season, and work-mode dimensions; then update seed data, filters, recommendation scoring, pages, and safety checks around those dimensions.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Prisma 6, PostgreSQL, Tailwind CSS, Vitest, Playwright, Docker Compose.

---

## File Structure

- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/*/migration.sql`
- Modify: `prisma/seed.ts`
- Create: `src/lib/recruitment-labels.ts`
- Modify: `src/lib/recommendation.ts`
- Modify: `src/lib/recruitment-source-importer.ts`
- Modify: `src/data/recruitment-sources.ts`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/app/companies/page.tsx`
- Modify: `src/app/companies/[id]/page.tsx`
- Modify: `src/app/jobs/page.tsx`
- Modify: `src/app/jobs/[id]/page.tsx`
- Create: `src/app/campus/page.tsx`
- Create: `src/app/internships/page.tsx`
- Create: `src/app/social/page.tsx`
- Create: `src/components/recruitment-section-page.tsx`
- Modify: `src/components/company-card.tsx`
- Modify: `src/components/job-card.tsx`
- Modify: `src/components/filter-bar.tsx`
- Modify: `src/components/experience-card.tsx`
- Modify: `src/components/application-board.tsx`
- Modify: `src/components/admin-change-list.tsx`
- Modify: `src/app/experiences/page.tsx`
- Modify: `src/app/experiences/new/page.tsx`
- Modify: `src/app/api/experiences/route.ts`
- Modify: `src/app/applications/page.tsx`
- Modify: `src/app/api/applications/route.ts`
- Modify: `src/app/onboarding/profile/page.tsx`
- Modify: `src/app/api/onboarding/profile/route.ts`
- Modify: `tests/recommendation.test.ts`
- Modify: `tests/recruitment-source-importer.test.ts`
- Modify: `tests/security.test.ts`
- Modify: `tests/smoke.spec.ts`
- Create: `tests/recruitment-sections.test.ts`

## Task 1: Schema Expansion

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/*/migration.sql`

- [ ] **Step 1: Add recruitment enums**

Add these enums after `RecruitmentStatus`:

```prisma
enum RecruitmentType {
  CAMPUS
  AUTUMN
  SPRING
  INTERNSHIP
  SOCIAL
  SUPPLEMENTARY
  REFERRAL
}

enum TargetAudience {
  STUDENT
  FRESH_GRADUATE
  INTERN
  JUNIOR_PROFESSIONAL
  ANY
}

enum ExperienceLevel {
  NO_EXPERIENCE
  ZERO_TO_ONE
  ONE_TO_THREE
  ANY
}

enum RecruitmentSeason {
  AUTUMN
  SPRING
  SUMMER_INTERNSHIP
  DAILY
  ANY
}

enum WorkMode {
  FULL_TIME
  INTERNSHIP
  REMOTE
  HYBRID
  ONSITE
}

enum IdentityType {
  STUDENT
  FRESH_GRADUATE
  INTERN
  JUNIOR_PROFESSIONAL
}

enum RecruitingExperienceType {
  WRITTEN_TEST
  INTERVIEW
  INTERNSHIP
  SOCIAL_RECRUITMENT
  REFERRAL
  TRANSFER
  OFFER_REVIEW
  ONBOARDING
}
```

- [ ] **Step 2: Extend `Company`**

Add fields:

```prisma
campusUrl              String?
internshipUrl          String?
socialRecruitmentUrl   String?
recruitmentChannels    String[]          @default([])
activeRecruitmentTypes RecruitmentType[] @default([])
```

Add an index:

```prisma
@@index([activeRecruitmentTypes], type: Gin)
```

If Prisma rejects a GIN index on enum arrays for this project version, use a plain scalar-list field without the GIN index and keep query filters in application code for the first implementation pass.

- [ ] **Step 3: Extend `Job`**

Add fields:

```prisma
recruitmentType         RecruitmentType   @default(CAMPUS)
targetAudience          TargetAudience    @default(STUDENT)
experienceLevel         ExperienceLevel   @default(NO_EXPERIENCE)
season                  RecruitmentSeason @default(AUTUMN)
workMode                WorkMode          @default(FULL_TIME)
salaryRange             String?
headcount               Int?
isConversionOpportunity Boolean           @default(false)
weeklyAttendanceDays    Int?
availableStartDate      DateTime?
```

Add indexes:

```prisma
@@index([recruitmentType])
@@index([targetAudience])
@@index([experienceLevel])
@@index([season])
@@index([workMode])
```

- [ ] **Step 4: Extend `User`**

Add fields:

```prisma
identityType             IdentityType?      @default(STUDENT)
workYears                Int?
targetRecruitmentTypes   RecruitmentType[]  @default([])
expectedSalaryRange      String?
preferredWorkModes       WorkMode[]         @default([])
availableStartDate       DateTime?
```

- [ ] **Step 5: Extend `Experience`**

Add fields:

```prisma
experienceType  RecruitingExperienceType @default(INTERVIEW)
candidateType   IdentityType             @default(STUDENT)
workYears       Int?
recruitmentType RecruitmentType          @default(CAMPUS)
```

Add indexes:

```prisma
@@index([experienceType])
@@index([candidateType])
@@index([recruitmentType])
```

- [ ] **Step 6: Extend `ApplicationRecord`**

Add fields:

```prisma
recruitmentType RecruitmentType @default(CAMPUS)
nextActionAt    DateTime?
sourceSnapshot  Json?
```

Add indexes:

```prisma
@@index([userId, recruitmentType])
@@index([nextActionAt])
```

- [ ] **Step 7: Create and inspect migration**

Run:

```bash
npm run db:migrate -- --name broad_recruiting_platform
```

Expected:

- Prisma creates one new migration folder.
- Existing records get safe defaults, so no destructive reset is required.
- `npx prisma validate` passes.

- [ ] **Step 8: Commit**

```bash
git add prisma/schema.prisma prisma/migrations
git commit -m "feat: expand recruiting platform data model"
```

## Task 2: Shared Recruitment Labels and Filters

**Files:**
- Create: `src/lib/recruitment-labels.ts`
- Modify: `src/components/filter-bar.tsx`
- Modify: `src/components/job-card.tsx`
- Modify: `src/components/company-card.tsx`
- Modify: `tests/recruitment-sections.test.ts`

- [ ] **Step 1: Add label helpers**

Create `src/lib/recruitment-labels.ts`:

```ts
import type {
  ExperienceLevel,
  IdentityType,
  RecruitmentSeason,
  RecruitmentType,
  TargetAudience,
  WorkMode,
} from "@prisma/client";

export const recruitmentTypeLabels: Record<RecruitmentType, string> = {
  CAMPUS: "校招",
  AUTUMN: "秋招",
  SPRING: "春招",
  INTERNSHIP: "实习",
  SOCIAL: "社招",
  SUPPLEMENTARY: "补录",
  REFERRAL: "内推",
};

export const targetAudienceLabels: Record<TargetAudience, string> = {
  STUDENT: "在校生",
  FRESH_GRADUATE: "应届生",
  INTERN: "实习生",
  JUNIOR_PROFESSIONAL: "0-3 年新人",
  ANY: "不限",
};

export const experienceLevelLabels: Record<ExperienceLevel, string> = {
  NO_EXPERIENCE: "无经验",
  ZERO_TO_ONE: "0-1 年",
  ONE_TO_THREE: "1-3 年",
  ANY: "不限",
};

export const recruitmentSeasonLabels: Record<RecruitmentSeason, string> = {
  AUTUMN: "秋招",
  SPRING: "春招",
  SUMMER_INTERNSHIP: "暑期实习",
  DAILY: "日常招聘",
  ANY: "不限",
};

export const workModeLabels: Record<WorkMode, string> = {
  FULL_TIME: "全职",
  INTERNSHIP: "实习",
  REMOTE: "远程",
  HYBRID: "混合",
  ONSITE: "现场",
};

export const identityTypeLabels: Record<IdentityType, string> = {
  STUDENT: "在校生",
  FRESH_GRADUATE: "应届生",
  INTERN: "实习生",
  JUNIOR_PROFESSIONAL: "0-3 年职场新人",
};

export const campusRecruitmentTypes: RecruitmentType[] = [
  "CAMPUS",
  "AUTUMN",
  "SPRING",
  "SUPPLEMENTARY",
];

export const internshipRecruitmentTypes: RecruitmentType[] = ["INTERNSHIP"];
export const socialRecruitmentTypes: RecruitmentType[] = ["SOCIAL", "REFERRAL"];
```

- [ ] **Step 2: Update cards and filter bar**

Use the shared labels in:

- `src/components/job-card.tsx`
- `src/components/company-card.tsx`
- `src/components/filter-bar.tsx`

Required visible badges:

- Job card: recruitment type, target audience, experience level, work mode.
- Company card: active recruitment types and source confidence.
- Filter bar: recruitment type, target audience, experience level, work mode, city, job family, status.

- [ ] **Step 3: Add label tests**

Create `tests/recruitment-sections.test.ts` with:

```ts
import { describe, expect, it } from "vitest";
import {
  campusRecruitmentTypes,
  internshipRecruitmentTypes,
  recruitmentTypeLabels,
  socialRecruitmentTypes,
} from "../src/lib/recruitment-labels";

describe("recruitment labels", () => {
  it("keeps autumn and spring under campus recruitment", () => {
    expect(campusRecruitmentTypes).toEqual(
      expect.arrayContaining(["CAMPUS", "AUTUMN", "SPRING"])
    );
  });

  it("keeps internship and junior social recruitment separated", () => {
    expect(internshipRecruitmentTypes).toEqual(["INTERNSHIP"]);
    expect(socialRecruitmentTypes).toEqual(["SOCIAL", "REFERRAL"]);
  });

  it("has user-facing labels for all current recruitment types", () => {
    expect(recruitmentTypeLabels.AUTUMN).toBe("秋招");
    expect(recruitmentTypeLabels.SPRING).toBe("春招");
    expect(recruitmentTypeLabels.SOCIAL).toBe("社招");
  });
});
```

- [ ] **Step 4: Verify**

Run:

```bash
npm run test -- recruitment-sections
```

Expected: the new label tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/recruitment-labels.ts src/components tests/recruitment-sections.test.ts
git commit -m "feat: add recruiting taxonomy labels"
```

## Task 3: Seed Data for the Broader Platform

**Files:**
- Modify: `prisma/seed.ts`

- [ ] **Step 1: Expand company seed records**

Each seeded company must include:

- `careerUrl`
- `campusUrl`
- `internshipUrl`
- `socialRecruitmentUrl`
- `recruitmentChannels`
- `activeRecruitmentTypes`

Use a balanced distribution:

- At least 8 companies with `AUTUMN` or `SPRING`.
- At least 8 companies with `INTERNSHIP`.
- At least 8 companies with `SOCIAL`.
- At least 4 companies with `REFERRAL`.

- [ ] **Step 2: Expand job seed records**

Each seeded job must include:

- `recruitmentType`
- `targetAudience`
- `experienceLevel`
- `season`
- `workMode`

Internship jobs must include at least one of:

- `isConversionOpportunity`
- `weeklyAttendanceDays`
- `availableStartDate`

Social jobs must include:

- `experienceLevel` set to `ZERO_TO_ONE` or `ONE_TO_THREE`
- `salaryRange`

- [ ] **Step 3: Expand user and application seed records**

Seed demo user with:

```ts
identityType: "FRESH_GRADUATE",
workYears: 0,
targetRecruitmentTypes: ["AUTUMN", "SPRING", "INTERNSHIP"],
preferredWorkModes: ["FULL_TIME", "HYBRID", "INTERNSHIP"],
expectedSalaryRange: "15k-25k",
```

For each seeded application record, copy `job.recruitmentType` into `ApplicationRecord.recruitmentType` and add a `sourceSnapshot` object:

```ts
sourceSnapshot: {
  jobTitle: job.title,
  companyName: company.name,
  recruitmentType: job.recruitmentType,
  sourceUrl: job.sourceUrl,
}
```

- [ ] **Step 4: Verify seed coverage**

Run:

```bash
npm run db:seed
```

Expected:

- Seed completes without Prisma errors.
- Database contains campus/autumn/spring, internship, social, and referral records.
- Existing demo login and existing pages still have data to render.

- [ ] **Step 5: Commit**

```bash
git add prisma/seed.ts
git commit -m "feat: seed broad recruiting platform data"
```

## Task 4: Recommendation Scoring Upgrade

**Files:**
- Modify: `src/lib/recommendation.ts`
- Modify: `src/app/api/recommendations/route.ts`
- Modify: `tests/recommendation.test.ts`

- [ ] **Step 1: Extend scoring inputs**

Update the recommendation input types to include:

- `identityType`
- `workYears`
- `targetRecruitmentTypes`
- `preferredWorkModes`
- `availableStartDate`
- job `recruitmentType`
- job `targetAudience`
- job `experienceLevel`
- job `workMode`
- job `availableStartDate`

- [ ] **Step 2: Add scoring rules**

Add scoring without removing existing major, skill, industry, city, degree, status, and deadline factors:

```ts
if (user.targetRecruitmentTypes.includes(job.recruitmentType)) {
  score += 18;
  reasons.push(`匹配你的招聘类型偏好：${recruitmentTypeLabels[job.recruitmentType]}`);
}

if (job.targetAudience === "ANY" || identityMatchesAudience(user.identityType, job.targetAudience)) {
  score += 14;
  reasons.push(`目标人群匹配：${targetAudienceLabels[job.targetAudience]}`);
}

if (experienceMatches(user.workYears, job.experienceLevel)) {
  score += 12;
  reasons.push(`经验要求匹配：${experienceLevelLabels[job.experienceLevel]}`);
}

if (user.preferredWorkModes.includes(job.workMode)) {
  score += 8;
  reasons.push(`工作方式匹配：${workModeLabels[job.workMode]}`);
}
```

Clamp final scores to the same maximum used by the current implementation.

- [ ] **Step 3: Keep AI as explanation support**

Do not add any behavior that creates or rewrites recruitment facts through AI. Keep AI-like text as deterministic explanation or preparation guidance derived from stored job fields.

- [ ] **Step 4: Add tests**

Add tests for:

- A fresh graduate gets higher score for `AUTUMN` than `SOCIAL`.
- An intern gets higher score for `INTERNSHIP` with `workMode: INTERNSHIP`.
- A junior professional with `workYears: 2` gets higher score for `SOCIAL` and `ONE_TO_THREE`.
- Closed jobs still lose score even when recruitment type matches.

- [ ] **Step 5: Verify**

Run:

```bash
npm run test -- recommendation
```

Expected: all recommendation tests pass with the new scoring dimensions.

- [ ] **Step 6: Commit**

```bash
git add src/lib/recommendation.ts src/app/api/recommendations/route.ts tests/recommendation.test.ts
git commit -m "feat: score jobs by recruiting fit"
```

## Task 5: Navigation and Home Page Repositioning

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`
- Modify: `tests/smoke.spec.ts`

- [ ] **Step 1: Update navigation**

Set top-level navigation to:

- 首页
- 企业库
- 职位库
- 校招专区
- 实习专区
- 社招专区
- 经验分享
- 我的投递
- 后台管理

Keep AI out of the main navigation.

- [ ] **Step 2: Update product copy**

Change home page positioning to:

```text
面向应届生、实习生和 0-3 年职场新人的招聘情报平台
```

Home page sections must cover:

- all-site search entry
- latest recruiting updates
- recommended jobs
- soon-to-close jobs
- popular companies
- popular experiences
- application overview

- [ ] **Step 3: Query broader data**

Update home page queries so it no longer assumes all jobs are autumn recruitment. It should surface mixed records from:

- `AUTUMN`
- `SPRING`
- `INTERNSHIP`
- `SOCIAL`
- `REFERRAL`

- [ ] **Step 4: Update smoke tests**

Add Playwright assertions for:

```ts
await expect(page.getByRole("link", { name: "校招专区" })).toBeVisible();
await expect(page.getByRole("link", { name: "实习专区" })).toBeVisible();
await expect(page.getByRole("link", { name: "社招专区" })).toBeVisible();
await expect(page.getByText("0-3 年职场新人")).toBeVisible();
```

- [ ] **Step 5: Verify**

Run:

```bash
npm run build
npm run test:e2e
```

Expected:

- Next.js build succeeds.
- Smoke tests pass.
- Main navigation renders on desktop and mobile widths without overlapping text.

- [ ] **Step 6: Commit**

```bash
git add src/app/layout.tsx src/app/page.tsx tests/smoke.spec.ts
git commit -m "feat: reposition site as recruiting platform"
```

## Task 6: Company and Job Library Upgrade

**Files:**
- Modify: `src/app/companies/page.tsx`
- Modify: `src/app/companies/[id]/page.tsx`
- Modify: `src/app/jobs/page.tsx`
- Modify: `src/app/jobs/[id]/page.tsx`
- Modify: `src/components/company-card.tsx`
- Modify: `src/components/job-card.tsx`
- Modify: `src/components/filter-bar.tsx`

- [ ] **Step 1: Upgrade company library**

Company list and detail pages must show:

- comprehensive recruitment entry: `careerUrl`
- campus entry: `campusUrl`
- internship entry: `internshipUrl`
- social entry: `socialRecruitmentUrl`
- recruitment channels
- active recruitment types
- source confidence
- last verified time

- [ ] **Step 2: Upgrade job library filters**

Job list filters must support:

- recruitment type
- target audience
- industry
- company type
- job family
- city
- work mode
- experience level
- degree requirement
- status
- deadline bucket

Map query-string parameters to Prisma filters. For enum parameters, validate against the enum value list before querying.

- [ ] **Step 3: Upgrade job detail**

Job detail must show:

- recruitment type
- target audience
- experience level
- recruitment season
- work mode
- salary range when present
- headcount when present
- internship conversion opportunity when present
- weekly attendance days when present
- available start date when present
- original source link and source type

- [ ] **Step 4: Keep unsafe input out of queries**

Use existing security helpers in `src/lib/security.ts` to normalize string query parameters. For enum fields, reject unknown values by ignoring that filter and rendering the unfiltered list rather than throwing.

- [ ] **Step 5: Verify**

Run:

```bash
npm run test
npm run build
```

Expected:

- Unit tests pass.
- Build passes.
- Company and job pages render records for campus, internship, and social recruitment.

- [ ] **Step 6: Commit**

```bash
git add src/app/companies src/app/jobs src/components/company-card.tsx src/components/job-card.tsx src/components/filter-bar.tsx
git commit -m "feat: broaden company and job libraries"
```

## Task 7: Dedicated Recruitment Section Pages

**Files:**
- Create: `src/components/recruitment-section-page.tsx`
- Create: `src/app/campus/page.tsx`
- Create: `src/app/internships/page.tsx`
- Create: `src/app/social/page.tsx`
- Modify: `tests/recruitment-sections.test.ts`
- Modify: `tests/smoke.spec.ts`

- [ ] **Step 1: Create shared section component**

Create a server component that accepts:

```ts
type RecruitmentSectionPageProps = {
  title: string;
  description: string;
  recruitmentTypes: RecruitmentType[];
  targetAudiences?: TargetAudience[];
  experienceLevels?: ExperienceLevel[];
};
```

It must render:

- filtered job list
- relevant companies
- soon-to-close jobs
- recent experiences for the same recruitment types

- [ ] **Step 2: Add campus section**

Create `src/app/campus/page.tsx` using:

- recruitment types: `CAMPUS`, `AUTUMN`, `SPRING`, `SUPPLEMENTARY`
- target audiences: `STUDENT`, `FRESH_GRADUATE`, `ANY`

Visible subsection labels:

- 秋招
- 春招
- 暑期实习
- 提前批
- 补录

- [ ] **Step 3: Add internship section**

Create `src/app/internships/page.tsx` using:

- recruitment types: `INTERNSHIP`
- target audiences: `STUDENT`, `INTERN`, `ANY`

Visible fields:

- 可转正
- 每周出勤
- 到岗时间
- 远程/混合/现场

- [ ] **Step 4: Add social section**

Create `src/app/social/page.tsx` using:

- recruitment types: `SOCIAL`, `REFERRAL`
- target audiences: `JUNIOR_PROFESSIONAL`, `ANY`
- experience levels: `ZERO_TO_ONE`, `ONE_TO_THREE`

Visible copy must clearly limit this first phase to 0-3 year junior professionals.

- [ ] **Step 5: Add tests**

Add unit tests for the section filter constants and Playwright smoke coverage:

```ts
await page.goto("/campus");
await expect(page.getByRole("heading", { name: "校招专区" })).toBeVisible();

await page.goto("/internships");
await expect(page.getByRole("heading", { name: "实习专区" })).toBeVisible();

await page.goto("/social");
await expect(page.getByRole("heading", { name: "社招专区" })).toBeVisible();
await expect(page.getByText("0-3 年")).toBeVisible();
```

- [ ] **Step 6: Verify**

Run:

```bash
npm run test -- recruitment-sections
npm run test:e2e
```

Expected: section tests and smoke tests pass.

- [ ] **Step 7: Commit**

```bash
git add src/components/recruitment-section-page.tsx src/app/campus src/app/internships src/app/social tests/recruitment-sections.test.ts tests/smoke.spec.ts
git commit -m "feat: add recruitment section pages"
```

## Task 8: Experience Sharing Upgrade

**Files:**
- Modify: `src/app/experiences/page.tsx`
- Modify: `src/app/experiences/new/page.tsx`
- Modify: `src/app/api/experiences/route.ts`
- Modify: `src/components/experience-card.tsx`
- Modify: `tests/security.test.ts`

- [ ] **Step 1: Update experience list**

Experience list must support filtering by:

- experience type
- recruitment type
- candidate type
- company
- job family
- result status

Experience card must show:

- experience type
- recruitment type
- candidate type
- work years when present
- existing stage and result status

- [ ] **Step 2: Update experience form**

The new experience form must collect:

- experience type
- recruitment type
- candidate type
- work years
- existing company, job, major, degree, stage, result, and content fields

- [ ] **Step 3: Harden API validation**

In `src/app/api/experiences/route.ts`:

- validate enum fields against allowed values
- clamp `workYears` between 0 and 3 for junior-professional content in this phase
- normalize text fields with existing security helpers
- keep content status as `PUBLISHED` only if existing rules allow direct publish

- [ ] **Step 4: Add tests**

Add tests that:

- reject unknown `experienceType`
- reject unknown `recruitmentType`
- reject `workYears` above 3 for `JUNIOR_PROFESSIONAL`
- preserve anonymous publishing behavior

- [ ] **Step 5: Verify**

Run:

```bash
npm run test -- security
npm run build
```

Expected: API validation tests and build pass.

- [ ] **Step 6: Commit**

```bash
git add src/app/experiences src/app/api/experiences src/components/experience-card.tsx tests/security.test.ts
git commit -m "feat: broaden experience sharing"
```

## Task 9: Application Tracking Upgrade

**Files:**
- Modify: `src/app/applications/page.tsx`
- Modify: `src/app/api/applications/route.ts`
- Modify: `src/components/application-board.tsx`
- Modify: `tests/security.test.ts`

- [ ] **Step 1: Group applications by recruitment type**

`src/components/application-board.tsx` must show groups for:

- 校招
- 秋招
- 春招
- 实习
- 社招
- 内推

Each card must still show existing status, notes, reminders, company, and job.

- [ ] **Step 2: Store source snapshot**

When creating an application record from a job, set:

```ts
recruitmentType: job.recruitmentType,
sourceSnapshot: {
  jobTitle: job.title,
  companyName: job.company.name,
  recruitmentType: job.recruitmentType,
  sourceUrl: job.sourceUrl,
  sourceType: job.sourceType,
  capturedAt: new Date().toISOString(),
}
```

- [ ] **Step 3: Add next action support**

Support `nextActionAt` as a separate field from `reminderAt`:

- `reminderAt` remains user notification time.
- `nextActionAt` records the expected next process date.

- [ ] **Step 4: Preserve concurrency safety**

Keep the existing unique `[userId, jobId]` guard and use a Prisma transaction when creating or updating application records that depend on the job snapshot.

- [ ] **Step 5: Add tests**

Add tests that:

- duplicate application creation returns the existing safety response
- user A cannot update user B's application
- created application stores the job recruitment type
- source snapshot includes the source URL

- [ ] **Step 6: Verify**

Run:

```bash
npm run test -- security
npm run build
```

Expected: security tests and build pass.

- [ ] **Step 7: Commit**

```bash
git add src/app/applications src/app/api/applications src/components/application-board.tsx tests/security.test.ts
git commit -m "feat: group applications by recruiting type"
```

## Task 10: Onboarding Profile Upgrade

**Files:**
- Modify: `src/app/onboarding/profile/page.tsx`
- Modify: `src/app/api/onboarding/profile/route.ts`
- Modify: `tests/auth.test.ts`
- Modify: `tests/security.test.ts`

- [ ] **Step 1: Add profile fields**

Profile page must allow users to set:

- identity type
- work years
- target recruitment types
- expected salary range
- preferred work modes
- available start date
- existing school, degree, grade, major, graduation year, industries, cities, skills

- [ ] **Step 2: Validate by identity**

API rules:

- `STUDENT`, `FRESH_GRADUATE`, and `INTERN` can omit `workYears`.
- `JUNIOR_PROFESSIONAL` must have `workYears` between 0 and 3.
- `targetRecruitmentTypes` must contain only valid `RecruitmentType` values.
- `preferredWorkModes` must contain only valid `WorkMode` values.
- array fields must be capped to the same maximum length used by current profile safety rules.

- [ ] **Step 3: Keep data minimization**

Do not add phone number, ID number, exact home address, private social accounts, or resume file upload in this phase.

- [ ] **Step 4: Add tests**

Add tests that:

- accept a fresh graduate profile with school and graduation year
- accept an intern profile with `INTERNSHIP` target type
- accept a junior professional profile with `workYears: 2`
- reject a junior professional profile with `workYears: 5`
- reject unknown enum values

- [ ] **Step 5: Verify**

Run:

```bash
npm run test -- auth
npm run test -- security
npm run build
```

Expected: auth, security, and build checks pass.

- [ ] **Step 6: Commit**

```bash
git add src/app/onboarding src/app/api/onboarding tests/auth.test.ts tests/security.test.ts
git commit -m "feat: support broader candidate profiles"
```

## Task 11: Source and Admin Upgrade

**Files:**
- Modify: `src/data/recruitment-sources.ts`
- Modify: `src/lib/recruitment-source-importer.ts`
- Modify: `src/components/admin-change-list.tsx`
- Modify: `src/app/admin/page.tsx`
- Modify: `tests/recruitment-source-importer.test.ts`

- [ ] **Step 1: Tag sources by recruitment scope**

Extend source records or importer fixtures with:

- `recruitmentType`
- `targetAudience`
- `sourceScope`, using values `company`, `campus`, `internship`, `social`, `school`

- [ ] **Step 2: Keep source compliance boundaries**

Importer behavior must continue to:

- keep official sources as highest confidence
- route automatic extraction into pending `ChangeProposal` records
- avoid direct overwrite of high-confidence published data
- preserve source URL and fetched timestamp

- [ ] **Step 3: Update admin display**

Admin change list must display:

- recruitment type
- target audience
- source type
- confidence
- target type
- before and after summary

- [ ] **Step 4: Add tests**

Add importer tests that:

- import a campus official source as `AUTUMN` or `SPRING`
- import an internship source as `INTERNSHIP`
- import a social source as `SOCIAL`
- keep all imported changes in `PENDING`
- preserve official source confidence above third-party confidence

- [ ] **Step 5: Verify**

Run:

```bash
npm run test -- recruitment-source-importer
npm run build
```

Expected: importer tests and build pass.

- [ ] **Step 6: Commit**

```bash
git add src/data/recruitment-sources.ts src/lib/recruitment-source-importer.ts src/components/admin-change-list.tsx src/app/admin tests/recruitment-source-importer.test.ts
git commit -m "feat: classify recruiting sources"
```

## Task 12: Security, Concurrency, and Production Readiness Checks

**Files:**
- Modify: `tests/security.test.ts`
- Modify: `README.md` if current setup documentation misses the final commands

- [ ] **Step 1: Review write endpoints**

Confirm these endpoints validate enum inputs, normalize text, rate-limit writes, and scope user-owned data:

- `src/app/api/register/route.ts`
- `src/app/api/onboarding/profile/route.ts`
- `src/app/api/experiences/route.ts`
- `src/app/api/applications/route.ts`
- `src/app/api/recommendations/route.ts`

- [ ] **Step 2: Review concurrent writes**

Confirm:

- application creation uses unique `[userId, jobId]`
- application creation or update uses transaction when copying job snapshots
- source importer writes `SourceRecord` and `ChangeProposal` in a transaction
- admin review does not approve stale changes without checking current target data

- [ ] **Step 3: Add regression tests**

Add security tests for:

- enum injection in query and body parameters
- oversized array input on profile fields
- duplicate application creation
- cross-user application access
- experience content length and status handling
- source proposal stays pending after import

- [ ] **Step 4: Verify production commands**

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

- PostgreSQL is reachable.
- Migration and seed succeed.
- Vitest passes.
- Next build succeeds.
- Playwright smoke tests pass.
- Production dependency audit reports 0 vulnerabilities.
- Git status is clean after final commits.

- [ ] **Step 5: Commit**

```bash
git add tests/security.test.ts README.md
git commit -m "test: cover broad recruiting platform safety"
```

## Self-Review

Spec coverage:

- Product repositioning is covered by Task 5.
- Navigation is covered by Task 5.
- Company, job, user, experience, and application schema expansions are covered by Task 1.
- Campus, internship, and social columns are covered by Task 7.
- Recommendation upgrade is covered by Task 4.
- Experience sharing upgrade is covered by Task 8.
- Application tracking upgrade is covered by Task 9.
- Source and admin upgrade is covered by Task 11.
- Security and concurrency requirements are covered by Tasks 6, 8, 9, 10, 11, and 12.

Scope controls:

- The plan keeps enterprise HR back office, paid job posting, online exams, senior headhunter roles, complex salary negotiation, resume hosting, auto-apply, and multi-platform login scraping outside the first implementation phase.
- AI remains an explanation and preparation layer, not a creator of recruitment facts.
- The current Prisma/PostgreSQL and Next.js architecture stays intact.

Implementation order:

- Schema and labels come first because later pages and tests depend on shared taxonomy.
- Seed and recommendation changes come before UI sections so pages have representative data.
- Security and concurrency checks close the plan after all new write paths and import behavior are visible.

Marker scan:

- This plan contains no unresolved draft markers.
