import {
  ChangeTargetType,
  ChangeType,
  CompanyType,
  JobFamily,
  PrismaClient,
  RecruitmentStatus,
  ReviewStatus,
  SourceType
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
    undergraduateOpen: true,
    sourceConfidence: 90
  },
  {
    name: "Alibaba",
    industry: "Internet / Software",
    companyType: CompanyType.LISTED,
    status: RecruitmentStatus.OPEN,
    undergraduateOpen: true,
    sourceConfidence: 88
  },
  {
    name: "China Mobile",
    industry: "Telecom / Infrastructure",
    companyType: CompanyType.STATE_OWNED,
    status: RecruitmentStatus.CLOSING_SOON,
    undergraduateOpen: true,
    sourceConfidence: 84
  },
  {
    name: "PwC",
    industry: "Consulting / Audit",
    companyType: CompanyType.FOREIGN,
    status: RecruitmentStatus.SUPPLEMENTARY,
    undergraduateOpen: true,
    sourceConfidence: 82
  }
] as const;

const jobTemplates = [
  {
    family: JobFamily.TECH,
    title: "Software Engineer",
    majors: ["Computer Science", "Software Engineering"],
    skills: ["Java", "React", "SQL"],
    description: "Build product features, backend services, and internal tools for autumn campus recruitment candidates."
  },
  {
    family: JobFamily.DATA,
    title: "Data Analyst",
    majors: ["Statistics", "Mathematics", "Computer Science"],
    skills: ["SQL", "Python", "Data Analysis"],
    description: "Analyze recruitment funnel data and create actionable reports for campus hiring teams."
  },
  {
    family: JobFamily.PRODUCT,
    title: "Product Trainee",
    majors: ["Any Major", "Computer Science", "Business"],
    skills: ["User Research", "Prototyping", "Analytics"],
    description: "Work with design and engineering teams to improve student-facing recruiting products."
  },
  {
    family: JobFamily.CONSULTING,
    title: "Consulting Analyst",
    majors: ["Any Major", "Business", "Law"],
    skills: ["Research", "Presentation", "Communication"],
    description: "Support client research, interview preparation, and structured business analysis."
  }
] as const;

async function main() {
  await prisma.$transaction([
    prisma.changeProposal.deleteMany(),
    prisma.sourceRecord.deleteMany(),
    prisma.applicationRecord.deleteMany(),
    prisma.experience.deleteMany(),
    prisma.job.deleteMany(),
    prisma.company.deleteMany(),
    prisma.user.deleteMany({ where: { email: "demo@student-autumn.local" } })
  ]);

  const createdCompanies = [];
  for (const companyInput of companies) {
    const company = await prisma.company.create({
      data: {
        ...companyInput,
        websiteUrl: `https://www.example.com/${encodeURIComponent(companyInput.name)}`,
        careerUrl: `https://careers.example.com/${encodeURIComponent(companyInput.name)}`,
        lastVerifiedAt: now,
        majorSummary: "Open to undergraduate applicants. Some roles accept all majors; technical roles prefer relevant backgrounds."
      }
    });
    createdCompanies.push(company);
  }

  const createdJobs = [];
  let index = 0;
  for (const company of createdCompanies) {
    const templatesForCompany = [jobTemplates[index % jobTemplates.length], jobTemplates[(index + 1) % jobTemplates.length]];
    for (const template of templatesForCompany) {
      const job = await prisma.job.create({
        data: {
          companyId: company.id,
          title: template.title,
          jobFamily: template.family,
          cities: ["Shanghai", "Hangzhou", "Shenzhen", "Beijing"].slice(0, 2 + (index % 3)),
          degreeRequirement: index % 3 === 0 ? "Bachelor or above" : "Bachelor",
          majorRequirements: [...template.majors],
          skillKeywords: [...template.skills],
          description: template.description,
          applyUrl: `${company.careerUrl}/jobs/${index}`,
          status: company.status === RecruitmentStatus.CLOSED ? RecruitmentStatus.CLOSED : RecruitmentStatus.OPEN,
          deadline: daysFromNow(7 + index * 3),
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
      sourceUrl: "https://example.com/third-party/autumn",
      companyId: createdCompanies[0].id,
      jobId: createdJobs[0].id,
      fetchedAt: now,
      rawSnapshot: "Third-party platform found an updated software engineer autumn recruitment deadline.",
      extractedData: { status: "OPEN", deadline: daysFromNow(14).toISOString() },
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
      afterData: { deadline: daysFromNow(14).toISOString() },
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
