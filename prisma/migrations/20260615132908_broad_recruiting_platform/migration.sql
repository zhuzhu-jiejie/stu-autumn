-- CreateEnum
CREATE TYPE "RecruitmentType" AS ENUM ('CAMPUS', 'AUTUMN', 'SPRING', 'INTERNSHIP', 'SOCIAL', 'SUPPLEMENTARY', 'REFERRAL');

-- CreateEnum
CREATE TYPE "TargetAudience" AS ENUM ('STUDENT', 'FRESH_GRADUATE', 'INTERN', 'JUNIOR_PROFESSIONAL', 'ANY');

-- CreateEnum
CREATE TYPE "ExperienceLevel" AS ENUM ('NO_EXPERIENCE', 'ZERO_TO_ONE', 'ONE_TO_THREE', 'ANY');

-- CreateEnum
CREATE TYPE "RecruitmentSeason" AS ENUM ('AUTUMN', 'SPRING', 'SUMMER_INTERNSHIP', 'DAILY', 'ANY');

-- CreateEnum
CREATE TYPE "WorkMode" AS ENUM ('FULL_TIME', 'INTERNSHIP', 'REMOTE', 'HYBRID', 'ONSITE');

-- CreateEnum
CREATE TYPE "IdentityType" AS ENUM ('STUDENT', 'FRESH_GRADUATE', 'INTERN', 'JUNIOR_PROFESSIONAL');

-- CreateEnum
CREATE TYPE "RecruitingExperienceType" AS ENUM ('WRITTEN_TEST', 'INTERVIEW', 'INTERNSHIP', 'SOCIAL_RECRUITMENT', 'REFERRAL', 'TRANSFER', 'OFFER_REVIEW', 'ONBOARDING');

-- AlterTable
ALTER TABLE "ApplicationRecord" ADD COLUMN     "nextActionAt" TIMESTAMP(3),
ADD COLUMN     "recruitmentType" "RecruitmentType" NOT NULL DEFAULT 'CAMPUS',
ADD COLUMN     "sourceSnapshot" JSONB;

-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "activeRecruitmentTypes" "RecruitmentType"[] DEFAULT ARRAY[]::"RecruitmentType"[],
ADD COLUMN     "campusUrl" TEXT,
ADD COLUMN     "internshipUrl" TEXT,
ADD COLUMN     "recruitmentChannels" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "socialRecruitmentUrl" TEXT;

-- AlterTable
ALTER TABLE "Experience" ADD COLUMN     "candidateType" "IdentityType" NOT NULL DEFAULT 'STUDENT',
ADD COLUMN     "experienceType" "RecruitingExperienceType" NOT NULL DEFAULT 'INTERVIEW',
ADD COLUMN     "recruitmentType" "RecruitmentType" NOT NULL DEFAULT 'CAMPUS',
ADD COLUMN     "workYears" INTEGER;

-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "availableStartDate" TIMESTAMP(3),
ADD COLUMN     "experienceLevel" "ExperienceLevel" NOT NULL DEFAULT 'NO_EXPERIENCE',
ADD COLUMN     "headcount" INTEGER,
ADD COLUMN     "isConversionOpportunity" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "recruitmentType" "RecruitmentType" NOT NULL DEFAULT 'CAMPUS',
ADD COLUMN     "salaryRange" TEXT,
ADD COLUMN     "season" "RecruitmentSeason" NOT NULL DEFAULT 'AUTUMN',
ADD COLUMN     "targetAudience" "TargetAudience" NOT NULL DEFAULT 'STUDENT',
ADD COLUMN     "weeklyAttendanceDays" INTEGER,
ADD COLUMN     "workMode" "WorkMode" NOT NULL DEFAULT 'FULL_TIME';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "availableStartDate" TIMESTAMP(3),
ADD COLUMN     "expectedSalaryRange" TEXT,
ADD COLUMN     "identityType" "IdentityType" DEFAULT 'STUDENT',
ADD COLUMN     "preferredWorkModes" "WorkMode"[] DEFAULT ARRAY[]::"WorkMode"[],
ADD COLUMN     "targetRecruitmentTypes" "RecruitmentType"[] DEFAULT ARRAY[]::"RecruitmentType"[],
ADD COLUMN     "workYears" INTEGER;

-- CreateIndex
CREATE INDEX "ApplicationRecord_userId_recruitmentType_idx" ON "ApplicationRecord"("userId", "recruitmentType");

-- CreateIndex
CREATE INDEX "ApplicationRecord_nextActionAt_idx" ON "ApplicationRecord"("nextActionAt");

-- CreateIndex
CREATE INDEX "Experience_experienceType_idx" ON "Experience"("experienceType");

-- CreateIndex
CREATE INDEX "Experience_candidateType_idx" ON "Experience"("candidateType");

-- CreateIndex
CREATE INDEX "Experience_recruitmentType_idx" ON "Experience"("recruitmentType");

-- CreateIndex
CREATE INDEX "Job_recruitmentType_idx" ON "Job"("recruitmentType");

-- CreateIndex
CREATE INDEX "Job_targetAudience_idx" ON "Job"("targetAudience");

-- CreateIndex
CREATE INDEX "Job_experienceLevel_idx" ON "Job"("experienceLevel");

-- CreateIndex
CREATE INDEX "Job_season_idx" ON "Job"("season");

-- CreateIndex
CREATE INDEX "Job_workMode_idx" ON "Job"("workMode");
