PRAGMA foreign_keys=OFF;

DROP TABLE IF EXISTS "ChangeProposal";
DROP TABLE IF EXISTS "SourceRecord";
DROP TABLE IF EXISTS "ApplicationRecord";
DROP TABLE IF EXISTS "Experience";
DROP TABLE IF EXISTS "Job";
DROP TABLE IF EXISTS "Company";
DROP TABLE IF EXISTS "User";

PRAGMA foreign_keys=ON;

CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "nickname" TEXT NOT NULL,
    "school" TEXT NOT NULL,
    "degree" TEXT NOT NULL,
    "grade" TEXT NOT NULL,
    "major" TEXT NOT NULL,
    "graduationYear" INTEGER NOT NULL,
    "targetIndustries" TEXT NOT NULL,
    "targetCities" TEXT NOT NULL,
    "skills" TEXT NOT NULL,
    "isAdmin" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

CREATE TABLE "Company" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "logoUrl" TEXT,
    "industry" TEXT NOT NULL,
    "companyType" TEXT NOT NULL,
    "websiteUrl" TEXT,
    "careerUrl" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "sourceConfidence" INTEGER NOT NULL,
    "lastVerifiedAt" DATETIME NOT NULL,
    "undergraduateOpen" BOOLEAN NOT NULL DEFAULT false,
    "majorSummary" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

CREATE TABLE "Job" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "companyId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "jobFamily" TEXT NOT NULL,
    "cities" TEXT NOT NULL,
    "degreeRequirement" TEXT NOT NULL,
    "majorRequirements" TEXT NOT NULL,
    "skillKeywords" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "applyUrl" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "deadline" DATETIME,
    "sourceUrl" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "lastSeenAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Job_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Experience" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "jobId" TEXT,
    "isAnonymous" BOOLEAN NOT NULL DEFAULT true,
    "major" TEXT NOT NULL,
    "degree" TEXT NOT NULL,
    "schoolLevel" TEXT,
    "applicationYear" INTEGER NOT NULL,
    "batch" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "resultStatus" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "helpfulCount" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Experience_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Experience_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Experience_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE "ApplicationRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "resumeVersionId" TEXT,
    "note" TEXT,
    "reminderAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ApplicationRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ApplicationRecord_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ApplicationRecord_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "SourceRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sourceType" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "companyId" TEXT,
    "jobId" TEXT,
    "fetchedAt" DATETIME NOT NULL,
    "rawSnapshot" TEXT NOT NULL,
    "extractedData" TEXT NOT NULL,
    "confidence" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SourceRecord_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "SourceRecord_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE "ChangeProposal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sourceRecordId" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT,
    "changeType" TEXT NOT NULL,
    "beforeData" TEXT,
    "afterData" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "reviewedBy" TEXT,
    "reviewedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChangeProposal_sourceRecordId_fkey" FOREIGN KEY ("sourceRecordId") REFERENCES "SourceRecord" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ChangeProposal_reviewedBy_fkey" FOREIGN KEY ("reviewedBy") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "Company_name_key" ON "Company"("name");
CREATE INDEX "Company_industry_idx" ON "Company"("industry");
CREATE INDEX "Company_companyType_idx" ON "Company"("companyType");
CREATE INDEX "Company_status_idx" ON "Company"("status");
CREATE INDEX "Company_lastVerifiedAt_idx" ON "Company"("lastVerifiedAt");
CREATE INDEX "Job_companyId_idx" ON "Job"("companyId");
CREATE INDEX "Job_jobFamily_idx" ON "Job"("jobFamily");
CREATE INDEX "Job_status_idx" ON "Job"("status");
CREATE INDEX "Job_deadline_idx" ON "Job"("deadline");
CREATE INDEX "Experience_userId_idx" ON "Experience"("userId");
CREATE INDEX "Experience_companyId_idx" ON "Experience"("companyId");
CREATE INDEX "Experience_jobId_idx" ON "Experience"("jobId");
CREATE INDEX "Experience_major_idx" ON "Experience"("major");
CREATE INDEX "Experience_stage_idx" ON "Experience"("stage");
CREATE INDEX "Experience_status_idx" ON "Experience"("status");
CREATE INDEX "ApplicationRecord_userId_status_idx" ON "ApplicationRecord"("userId", "status");
CREATE INDEX "ApplicationRecord_reminderAt_idx" ON "ApplicationRecord"("reminderAt");
CREATE UNIQUE INDEX "ApplicationRecord_userId_jobId_key" ON "ApplicationRecord"("userId", "jobId");
CREATE INDEX "SourceRecord_sourceUrl_fetchedAt_idx" ON "SourceRecord"("sourceUrl", "fetchedAt");
CREATE INDEX "SourceRecord_status_idx" ON "SourceRecord"("status");
CREATE INDEX "SourceRecord_companyId_idx" ON "SourceRecord"("companyId");
CREATE INDEX "SourceRecord_jobId_idx" ON "SourceRecord"("jobId");
CREATE INDEX "ChangeProposal_status_reviewedAt_idx" ON "ChangeProposal"("status", "reviewedAt");
CREATE INDEX "ChangeProposal_targetType_targetId_idx" ON "ChangeProposal"("targetType", "targetId");
