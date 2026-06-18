import {
  ChangeTargetType,
  ChangeType,
  CompanyType,
  ExperienceLevel,
  JobFamily,
  PrismaClient,
  RecruitmentSeason,
  RecruitmentStatus,
  RecruitmentType,
  ReviewStatus,
  SourceType,
  TargetAudience,
  WorkMode
} from "@prisma/client";

const prisma = new PrismaClient();

const now = new Date();
const daysFromNow = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

const companies = [
  {
    name: "Tencent",
    industry: "Internet / Software",
    companyType: CompanyType.PRIVATE,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.INTERNSHIP, RecruitmentType.SOCIAL]
  },
  {
    name: "Alibaba",
    industry: "Internet / Software",
    companyType: CompanyType.LISTED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.SPRING, RecruitmentType.INTERNSHIP]
  },
  {
    name: "China Mobile",
    industry: "Telecom / Infrastructure",
    companyType: CompanyType.STATE_OWNED,
    status: RecruitmentStatus.CLOSING_SOON,
    activeRecruitmentTypes: [RecruitmentType.CAMPUS, RecruitmentType.SPRING]
  },
  {
    name: "BYD",
    industry: "Smart Manufacturing / Energy",
    companyType: CompanyType.LISTED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.SOCIAL, RecruitmentType.REFERRAL]
  },
  {
    name: "China Merchants Bank",
    industry: "Finance / Banking",
    companyType: CompanyType.LISTED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.INTERNSHIP]
  },
  {
    name: "PwC",
    industry: "Consulting / Audit",
    companyType: CompanyType.FOREIGN,
    status: RecruitmentStatus.SUPPLEMENTARY,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.INTERNSHIP]
  }
];

const jobTemplates = [
  {
    jobFamily: JobFamily.TECH,
    title: "Software Engineer",
    majors: ["Computer Science", "Software Engineering"],
    skills: ["Java", "React", "SQL"]
  },
  {
    jobFamily: JobFamily.DATA,
    title: "Data Analyst",
    majors: ["Statistics", "Mathematics", "Computer Science"],
    skills: ["SQL", "Python", "Data Analysis"]
  },
  {
    jobFamily: JobFamily.PRODUCT,
    title: "Product Trainee",
    majors: ["Any Major", "Business", "Computer Science"],
    skills: ["User Research", "Prototyping", "Analytics"]
  },
  {
    jobFamily: JobFamily.CONSULTING,
    title: "Consulting Analyst",
    majors: ["Any Major", "Business", "Law"],
    skills: ["Research", "Presentation", "Communication"]
  }
];

function pickRecruitmentType(activeTypes: RecruitmentType[], offset: number) {
  return activeTypes[offset % activeTypes.length] ?? RecruitmentType.CAMPUS;
}

function targetAudienceFor(type: RecruitmentType) {
  if (type === RecruitmentType.INTERNSHIP) return TargetAudience.INTERN;
  if (type === RecruitmentType.SOCIAL || type === RecruitmentType.REFERRAL) return TargetAudience.JUNIOR_PROFESSIONAL;
  return TargetAudience.FRESH_GRADUATE;
}

function experienceLevelFor(type: RecruitmentType, index: number) {
  if (type === RecruitmentType.SOCIAL || type === RecruitmentType.REFERRAL) {
    return index % 2 === 0 ? ExperienceLevel.ZERO_TO_ONE : ExperienceLevel.ONE_TO_THREE;
  }

  return ExperienceLevel.NO_EXPERIENCE;
}

function seasonFor(type: RecruitmentType) {
  if (type === RecruitmentType.AUTUMN) return RecruitmentSeason.AUTUMN;
  if (type === RecruitmentType.SPRING) return RecruitmentSeason.SPRING;
  if (type === RecruitmentType.INTERNSHIP) return RecruitmentSeason.SUMMER_INTERNSHIP;
  return RecruitmentSeason.DAILY;
}

function workModeFor(type: RecruitmentType, index: number) {
  if (type === RecruitmentType.INTERNSHIP) return WorkMode.INTERNSHIP;
  if (type === RecruitmentType.SOCIAL || type === RecruitmentType.REFERRAL) {
    return index % 2 === 0 ? WorkMode.HYBRID : WorkMode.ONSITE;
  }

  return WorkMode.FULL_TIME;
}

function isActiveStatus(status: RecruitmentStatus) {
  return status !== RecruitmentStatus.CLOSED && status !== RecruitmentStatus.NOT_OPEN;
}

async function main() {
  await prisma.$transaction([
    prisma.changeProposal.deleteMany(),
    prisma.sourceRecord.deleteMany(),
    prisma.applicationRecord.deleteMany(),
    prisma.experience.deleteMany(),
    prisma.job.deleteMany(),
    prisma.company.deleteMany()
  ]);

  const createdCompanies = [];
  for (const companySeed of companies) {
    const slug = encodeURIComponent(companySeed.name.toLowerCase().replace(/\s+/g, "-"));
    const company = await prisma.company.create({
      data: {
        name: companySeed.name,
        industry: companySeed.industry,
        companyType: companySeed.companyType,
        websiteUrl: `https://www.example.com/${slug}`,
        careerUrl: `https://careers.example.com/${slug}`,
        campusUrl: `https://campus.example.com/${slug}`,
        internshipUrl: `https://intern.example.com/${slug}`,
        socialRecruitmentUrl: `https://jobs.example.com/${slug}`,
        recruitmentChannels: ["official", "wechat", "referral", "third-party"],
        activeRecruitmentTypes: companySeed.activeRecruitmentTypes,
        status: companySeed.status,
        sourceConfidence: isActiveStatus(companySeed.status) ? 88 : 70,
        lastVerifiedAt: now,
        undergraduateOpen: isActiveStatus(companySeed.status),
        majorSummary: "Most roles accept undergraduate candidates; technical roles prefer related majors."
      }
    });

    createdCompanies.push(company);
  }

  const createdJobs = [];
  let index = 0;
  for (const company of createdCompanies) {
    const companySeed = companies.find((item) => item.name === company.name)!;
    const templatesForCompany = [jobTemplates[index % jobTemplates.length], jobTemplates[(index + 2) % jobTemplates.length]];

    for (const template of templatesForCompany) {
      const recruitmentType = pickRecruitmentType(companySeed.activeRecruitmentTypes, index);
      const workMode = workModeFor(recruitmentType, index);
      const job = await prisma.job.create({
        data: {
          companyId: company.id,
          title: template.title,
          jobFamily: template.jobFamily,
          cities: ["Shanghai", "Hangzhou", "Shenzhen", "Beijing"].slice(0, 2 + (index % 3)),
          degreeRequirement: index % 5 === 0 ? "Master or above" : "Bachelor or above",
          majorRequirements: [...template.majors],
          skillKeywords: [...template.skills],
          description: `${company.name} ${template.title} role for campus, internship, or junior hiring scenarios.`,
          applyUrl: `${company.careerUrl}/jobs/${index}`,
          status: company.status === RecruitmentStatus.NOT_OPEN ? RecruitmentStatus.NOT_OPEN : RecruitmentStatus.OPEN,
          recruitmentType,
          targetAudience: targetAudienceFor(recruitmentType),
          experienceLevel: experienceLevelFor(recruitmentType, index),
          season: seasonFor(recruitmentType),
          workMode,
          salaryRange: recruitmentType === RecruitmentType.SOCIAL || recruitmentType === RecruitmentType.REFERRAL ? "18k-30k" : null,
          headcount: recruitmentType === RecruitmentType.INTERNSHIP ? 8 + (index % 5) : 20 + (index % 10),
          isConversionOpportunity: recruitmentType === RecruitmentType.INTERNSHIP && index % 2 === 0,
          weeklyAttendanceDays: recruitmentType === RecruitmentType.INTERNSHIP ? 3 + (index % 3) : null,
          availableStartDate: recruitmentType === RecruitmentType.INTERNSHIP ? daysFromNow(14 + index) : null,
          deadline: daysFromNow(7 + index),
          sourceUrl: company.careerUrl,
          sourceType: SourceType.OFFICIAL,
          lastSeenAt: now
        }
      });

      createdJobs.push(job);
      index += 1;
    }
  }

  const sourceRecord = await prisma.sourceRecord.create({
    data: {
      sourceType: SourceType.THIRD_PARTY,
      sourceUrl: "https://example.com/third-party/broad-recruiting",
      companyId: createdCompanies[0].id,
      jobId: createdJobs[0].id,
      fetchedAt: now,
      rawSnapshot: "Third-party platform reported an updated software engineer recruiting entry.",
      extractedData: {
        status: "OPEN",
        deadline: daysFromNow(14).toISOString(),
        recruitmentType: createdJobs[0].recruitmentType
      },
      confidence: 65,
      status: ReviewStatus.PENDING
    }
  });

  await prisma.changeProposal.create({
    data: {
      sourceRecordId: sourceRecord.id,
      targetType: ChangeTargetType.JOB,
      targetId: createdJobs[0].id,
      changeType: ChangeType.UPDATE,
      beforeData: { deadline: createdJobs[0].deadline?.toISOString() },
      afterData: {
        deadline: daysFromNow(14).toISOString(),
        recruitmentType: createdJobs[0].recruitmentType
      },
      status: ReviewStatus.PENDING
    }
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
