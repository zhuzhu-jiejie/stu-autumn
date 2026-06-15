-- CreateEnum
CREATE TYPE "CompanyType" AS ENUM ('FOREIGN', 'STATE_OWNED', 'PRIVATE', 'PUBLIC_INSTITUTION', 'JOINT_VENTURE', 'LISTED');

-- CreateEnum
CREATE TYPE "RecruitmentStatus" AS ENUM ('NOT_OPEN', 'OPEN', 'CLOSING_SOON', 'CLOSED', 'SUPPLEMENTARY');

-- CreateEnum
CREATE TYPE "JobFamily" AS ENUM ('TECH', 'PRODUCT', 'OPERATIONS', 'MARKETING', 'SALES', 'FINANCE', 'LEGAL', 'HR', 'MANAGEMENT_TRAINEE', 'DESIGN', 'SUPPLY_CHAIN', 'CUSTOMER_SUCCESS', 'CONSULTING', 'DATA');

-- CreateEnum
CREATE TYPE "SourceType" AS ENUM ('OFFICIAL', 'THIRD_PARTY', 'USER_FEEDBACK', 'SCHOOL', 'ADMIN');

-- CreateEnum
CREATE TYPE "ExperienceStage" AS ENUM ('WRITTEN_TEST', 'FIRST_INTERVIEW', 'SECOND_INTERVIEW', 'HR_INTERVIEW', 'OFFER', 'REJECTED');

-- CreateEnum
CREATE TYPE "ExperienceResult" AS ENUM ('PASSED', 'FAILED', 'WAITING', 'OFFER', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'HIDDEN', 'REPORTED');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('INTERESTED', 'SAVED', 'PREPARING', 'APPLIED', 'WRITTEN_TEST', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN', 'ENDED');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ChangeTargetType" AS ENUM ('COMPANY', 'JOB');

-- CreateEnum
CREATE TYPE "ChangeType" AS ENUM ('CREATE', 'UPDATE', 'CLOSE', 'DELETE');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "nickname" TEXT NOT NULL,
    "school" TEXT NOT NULL,
    "degree" TEXT NOT NULL,
    "grade" TEXT NOT NULL,
    "major" TEXT NOT NULL,
    "graduationYear" INTEGER NOT NULL,
    "targetIndustries" TEXT[],
    "targetCities" TEXT[],
    "skills" TEXT[],
    "isAdmin" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Company" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "logoUrl" TEXT,
    "industry" TEXT NOT NULL,
    "companyType" "CompanyType" NOT NULL,
    "websiteUrl" TEXT,
    "careerUrl" TEXT NOT NULL,
    "status" "RecruitmentStatus" NOT NULL,
    "sourceConfidence" INTEGER NOT NULL,
    "lastVerifiedAt" TIMESTAMP(3) NOT NULL,
    "undergraduateOpen" BOOLEAN NOT NULL DEFAULT false,
    "majorSummary" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Job" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "jobFamily" "JobFamily" NOT NULL,
    "cities" TEXT[],
    "degreeRequirement" TEXT NOT NULL,
    "majorRequirements" TEXT[],
    "skillKeywords" TEXT[],
    "description" TEXT NOT NULL,
    "applyUrl" TEXT NOT NULL,
    "status" "RecruitmentStatus" NOT NULL,
    "deadline" TIMESTAMP(3),
    "sourceUrl" TEXT NOT NULL,
    "sourceType" "SourceType" NOT NULL,
    "lastSeenAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Job_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Experience" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "jobId" TEXT,
    "isAnonymous" BOOLEAN NOT NULL DEFAULT true,
    "major" TEXT NOT NULL,
    "degree" TEXT NOT NULL,
    "schoolLevel" TEXT,
    "applicationYear" INTEGER NOT NULL,
    "batch" TEXT NOT NULL,
    "stage" "ExperienceStage" NOT NULL,
    "resultStatus" "ExperienceResult" NOT NULL,
    "content" TEXT NOT NULL,
    "helpfulCount" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Experience_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationRecord" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL,
    "resumeVersionId" TEXT,
    "note" TEXT,
    "reminderAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApplicationRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SourceRecord" (
    "id" TEXT NOT NULL,
    "sourceType" "SourceType" NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "companyId" TEXT,
    "jobId" TEXT,
    "fetchedAt" TIMESTAMP(3) NOT NULL,
    "rawSnapshot" TEXT NOT NULL,
    "extractedData" JSONB NOT NULL,
    "confidence" INTEGER NOT NULL,
    "status" "ReviewStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SourceRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChangeProposal" (
    "id" TEXT NOT NULL,
    "sourceRecordId" TEXT NOT NULL,
    "targetType" "ChangeTargetType" NOT NULL,
    "targetId" TEXT,
    "changeType" "ChangeType" NOT NULL,
    "beforeData" JSONB,
    "afterData" JSONB NOT NULL,
    "status" "ReviewStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChangeProposal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Company_name_key" ON "Company"("name");

-- CreateIndex
CREATE INDEX "Company_industry_idx" ON "Company"("industry");

-- CreateIndex
CREATE INDEX "Company_companyType_idx" ON "Company"("companyType");

-- CreateIndex
CREATE INDEX "Company_status_idx" ON "Company"("status");

-- CreateIndex
CREATE INDEX "Company_lastVerifiedAt_idx" ON "Company"("lastVerifiedAt");

-- CreateIndex
CREATE INDEX "Job_companyId_idx" ON "Job"("companyId");

-- CreateIndex
CREATE INDEX "Job_jobFamily_idx" ON "Job"("jobFamily");

-- CreateIndex
CREATE INDEX "Job_status_idx" ON "Job"("status");

-- CreateIndex
CREATE INDEX "Job_deadline_idx" ON "Job"("deadline");

-- CreateIndex
CREATE INDEX "Experience_userId_idx" ON "Experience"("userId");

-- CreateIndex
CREATE INDEX "Experience_companyId_idx" ON "Experience"("companyId");

-- CreateIndex
CREATE INDEX "Experience_jobId_idx" ON "Experience"("jobId");

-- CreateIndex
CREATE INDEX "Experience_major_idx" ON "Experience"("major");

-- CreateIndex
CREATE INDEX "Experience_stage_idx" ON "Experience"("stage");

-- CreateIndex
CREATE INDEX "Experience_status_idx" ON "Experience"("status");

-- CreateIndex
CREATE INDEX "ApplicationRecord_userId_status_idx" ON "ApplicationRecord"("userId", "status");

-- CreateIndex
CREATE INDEX "ApplicationRecord_reminderAt_idx" ON "ApplicationRecord"("reminderAt");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationRecord_userId_jobId_key" ON "ApplicationRecord"("userId", "jobId");

-- CreateIndex
CREATE INDEX "SourceRecord_sourceUrl_fetchedAt_idx" ON "SourceRecord"("sourceUrl", "fetchedAt");

-- CreateIndex
CREATE INDEX "SourceRecord_status_idx" ON "SourceRecord"("status");

-- CreateIndex
CREATE INDEX "SourceRecord_companyId_idx" ON "SourceRecord"("companyId");

-- CreateIndex
CREATE INDEX "SourceRecord_jobId_idx" ON "SourceRecord"("jobId");

-- CreateIndex
CREATE INDEX "ChangeProposal_status_reviewedAt_idx" ON "ChangeProposal"("status", "reviewedAt");

-- CreateIndex
CREATE INDEX "ChangeProposal_targetType_targetId_idx" ON "ChangeProposal"("targetType", "targetId");

-- AddForeignKey
ALTER TABLE "Job" ADD CONSTRAINT "Job_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Experience" ADD CONSTRAINT "Experience_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Experience" ADD CONSTRAINT "Experience_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Experience" ADD CONSTRAINT "Experience_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationRecord" ADD CONSTRAINT "ApplicationRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationRecord" ADD CONSTRAINT "ApplicationRecord_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationRecord" ADD CONSTRAINT "ApplicationRecord_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SourceRecord" ADD CONSTRAINT "SourceRecord_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SourceRecord" ADD CONSTRAINT "SourceRecord_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChangeProposal" ADD CONSTRAINT "ChangeProposal_sourceRecordId_fkey" FOREIGN KEY ("sourceRecordId") REFERENCES "SourceRecord"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChangeProposal" ADD CONSTRAINT "ChangeProposal_reviewedBy_fkey" FOREIGN KEY ("reviewedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
