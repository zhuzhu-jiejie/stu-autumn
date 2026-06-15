import {
  ApplicationStatus,
  ChangeTargetType,
  ChangeType,
  CompanyType,
  ContentStatus,
  ExperienceLevel,
  ExperienceResult,
  ExperienceStage,
  IdentityType,
  JobFamily,
  PrismaClient,
  RecruitingExperienceType,
  RecruitmentSeason,
  RecruitmentStatus,
  RecruitmentType,
  ReviewStatus,
  SourceType,
  TargetAudience,
  WorkMode,
} from "@prisma/client";
import { DEMO_USER_EMAIL, demoUserProfile } from "../src/lib/demo-user";

const prisma = new PrismaClient();

const now = new Date();
const daysFromNow = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
const inactiveRecruitmentStatuses: RecruitmentStatus[] = [RecruitmentStatus.NOT_OPEN, RecruitmentStatus.CLOSED];

type CompanySeed = {
  name: string;
  industry: string;
  companyType: CompanyType;
  status: RecruitmentStatus;
  activeRecruitmentTypes: RecruitmentType[];
};

type JobTemplate = {
  jobFamily: JobFamily;
  title: string;
  majors: string[];
  skills: string[];
};

const companies: CompanySeed[] = [
  {
    name: "腾讯",
    industry: "互联网 / 软件",
    companyType: CompanyType.PRIVATE,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.INTERNSHIP, RecruitmentType.SOCIAL],
  },
  {
    name: "阿里巴巴",
    industry: "互联网 / 软件",
    companyType: CompanyType.LISTED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.SPRING, RecruitmentType.INTERNSHIP],
  },
  {
    name: "字节跳动",
    industry: "互联网 / 软件",
    companyType: CompanyType.PRIVATE,
    status: RecruitmentStatus.CLOSING_SOON,
    activeRecruitmentTypes: [RecruitmentType.INTERNSHIP, RecruitmentType.SOCIAL, RecruitmentType.REFERRAL],
  },
  {
    name: "华为",
    industry: "通信 / 半导体",
    companyType: CompanyType.PRIVATE,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.SOCIAL],
  },
  {
    name: "中芯国际",
    industry: "通信 / 半导体",
    companyType: CompanyType.LISTED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.SPRING, RecruitmentType.INTERNSHIP, RecruitmentType.SOCIAL],
  },
  {
    name: "中国移动",
    industry: "通信 / 半导体",
    companyType: CompanyType.STATE_OWNED,
    status: RecruitmentStatus.NOT_OPEN,
    activeRecruitmentTypes: [RecruitmentType.CAMPUS, RecruitmentType.SPRING],
  },
  {
    name: "比亚迪",
    industry: "智能制造 / 新能源",
    companyType: CompanyType.LISTED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.SOCIAL, RecruitmentType.REFERRAL],
  },
  {
    name: "宁德时代",
    industry: "智能制造 / 新能源",
    companyType: CompanyType.LISTED,
    status: RecruitmentStatus.CLOSING_SOON,
    activeRecruitmentTypes: [RecruitmentType.INTERNSHIP, RecruitmentType.SOCIAL],
  },
  {
    name: "国家电网",
    industry: "智能制造 / 新能源",
    companyType: CompanyType.STATE_OWNED,
    status: RecruitmentStatus.NOT_OPEN,
    activeRecruitmentTypes: [RecruitmentType.CAMPUS, RecruitmentType.SPRING],
  },
  {
    name: "招商银行",
    industry: "金融 / 银行 / 证券",
    companyType: CompanyType.LISTED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.INTERNSHIP],
  },
  {
    name: "中信证券",
    industry: "金融 / 银行 / 证券",
    companyType: CompanyType.STATE_OWNED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.SPRING, RecruitmentType.SOCIAL],
  },
  {
    name: "摩根士丹利",
    industry: "金融 / 银行 / 证券",
    companyType: CompanyType.FOREIGN,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.INTERNSHIP, RecruitmentType.SOCIAL, RecruitmentType.REFERRAL],
  },
  {
    name: "宝洁",
    industry: "快消 / 零售 / 电商",
    companyType: CompanyType.FOREIGN,
    status: RecruitmentStatus.CLOSING_SOON,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.INTERNSHIP],
  },
  {
    name: "京东",
    industry: "快消 / 零售 / 电商",
    companyType: CompanyType.LISTED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.INTERNSHIP, RecruitmentType.SOCIAL],
  },
  {
    name: "联合利华",
    industry: "快消 / 零售 / 电商",
    companyType: CompanyType.FOREIGN,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.SPRING],
  },
  {
    name: "普华永道",
    industry: "咨询 / 审计 / 法律",
    companyType: CompanyType.FOREIGN,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.INTERNSHIP],
  },
  {
    name: "德勤",
    industry: "咨询 / 审计 / 法律",
    companyType: CompanyType.FOREIGN,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.SPRING, RecruitmentType.SOCIAL],
  },
  {
    name: "金杜律师事务所",
    industry: "咨询 / 审计 / 法律",
    companyType: CompanyType.PRIVATE,
    status: RecruitmentStatus.NOT_OPEN,
    activeRecruitmentTypes: [RecruitmentType.INTERNSHIP, RecruitmentType.REFERRAL],
  },
  {
    name: "药明康德",
    industry: "医药 / 生物 / 化工",
    companyType: CompanyType.LISTED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.SOCIAL],
  },
  {
    name: "恒瑞医药",
    industry: "医药 / 生物 / 化工",
    companyType: CompanyType.LISTED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.INTERNSHIP, RecruitmentType.SOCIAL],
  },
  {
    name: "巴斯夫",
    industry: "医药 / 生物 / 化工",
    companyType: CompanyType.FOREIGN,
    status: RecruitmentStatus.SUPPLEMENTARY,
    activeRecruitmentTypes: [RecruitmentType.SUPPLEMENTARY, RecruitmentType.INTERNSHIP],
  },
  {
    name: "中国建筑",
    industry: "建筑 / 地产 / 交通",
    companyType: CompanyType.STATE_OWNED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.CAMPUS, RecruitmentType.SOCIAL],
  },
  {
    name: "上海市政设计院",
    industry: "建筑 / 地产 / 交通",
    companyType: CompanyType.PUBLIC_INSTITUTION,
    status: RecruitmentStatus.NOT_OPEN,
    activeRecruitmentTypes: [RecruitmentType.CAMPUS, RecruitmentType.SPRING],
  },
  {
    name: "央视网",
    industry: "教育 / 传媒 / 文娱",
    companyType: CompanyType.STATE_OWNED,
    status: RecruitmentStatus.OPEN,
    activeRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.SOCIAL],
  },
];

const jobTemplates: JobTemplate[] = [
  {
    jobFamily: JobFamily.TECH,
    title: "软件研发工程师",
    majors: ["计算机", "软件工程"],
    skills: ["Java", "数据库", "Linux"],
  },
  {
    jobFamily: JobFamily.DATA,
    title: "数据分析师",
    majors: ["统计学", "数学", "计算机"],
    skills: ["SQL", "Python", "数据分析"],
  },
  {
    jobFamily: JobFamily.PRODUCT,
    title: "产品经理",
    majors: ["不限专业", "计算机", "经管"],
    skills: ["需求分析", "原型设计", "数据分析"],
  },
  {
    jobFamily: JobFamily.OPERATIONS,
    title: "用户运营",
    majors: ["不限专业", "新闻传播", "经管"],
    skills: ["内容策划", "用户研究", "活动运营"],
  },
  {
    jobFamily: JobFamily.MANAGEMENT_TRAINEE,
    title: "管理培训生",
    majors: ["不限专业"],
    skills: ["沟通协作", "英语", "商业分析"],
  },
  {
    jobFamily: JobFamily.FINANCE,
    title: "财务分析专员",
    majors: ["财务管理", "会计学", "金融学"],
    skills: ["Excel", "财务分析", "审计"],
  },
  {
    jobFamily: JobFamily.SUPPLY_CHAIN,
    title: "供应链专员",
    majors: ["物流管理", "工业工程", "管理科学"],
    skills: ["供应链", "数据分析", "项目管理"],
  },
  {
    jobFamily: JobFamily.CONSULTING,
    title: "咨询顾问助理",
    majors: ["不限专业", "经管", "法学"],
    skills: ["研究分析", "PPT", "访谈"],
  },
];

function pickRecruitmentType(company: CompanySeed, offset: number): RecruitmentType {
  return company.activeRecruitmentTypes[offset % company.activeRecruitmentTypes.length] ?? RecruitmentType.CAMPUS;
}

function targetAudienceFor(type: RecruitmentType): TargetAudience {
  if (type === RecruitmentType.INTERNSHIP) return TargetAudience.INTERN;
  if (type === RecruitmentType.SOCIAL || type === RecruitmentType.REFERRAL) return TargetAudience.JUNIOR_PROFESSIONAL;
  return TargetAudience.FRESH_GRADUATE;
}

function experienceLevelFor(type: RecruitmentType, index: number): ExperienceLevel {
  if (type === RecruitmentType.SOCIAL || type === RecruitmentType.REFERRAL) {
    return index % 2 === 0 ? ExperienceLevel.ZERO_TO_ONE : ExperienceLevel.ONE_TO_THREE;
  }

  return ExperienceLevel.NO_EXPERIENCE;
}

function seasonFor(type: RecruitmentType): RecruitmentSeason {
  if (type === RecruitmentType.AUTUMN) return RecruitmentSeason.AUTUMN;
  if (type === RecruitmentType.SPRING) return RecruitmentSeason.SPRING;
  if (type === RecruitmentType.INTERNSHIP) return RecruitmentSeason.SUMMER_INTERNSHIP;
  return RecruitmentSeason.DAILY;
}

function workModeFor(type: RecruitmentType, index: number): WorkMode {
  if (type === RecruitmentType.INTERNSHIP) return WorkMode.INTERNSHIP;
  if (type === RecruitmentType.SOCIAL || type === RecruitmentType.REFERRAL) {
    return index % 2 === 0 ? WorkMode.HYBRID : WorkMode.ONSITE;
  }

  return WorkMode.FULL_TIME;
}

function experienceTypeFor(type: RecruitmentType): RecruitingExperienceType {
  if (type === RecruitmentType.INTERNSHIP) return RecruitingExperienceType.INTERNSHIP;
  if (type === RecruitmentType.SOCIAL) return RecruitingExperienceType.SOCIAL_RECRUITMENT;
  if (type === RecruitmentType.REFERRAL) return RecruitingExperienceType.REFERRAL;
  return RecruitingExperienceType.INTERVIEW;
}

function identityFor(type: RecruitmentType): IdentityType {
  if (type === RecruitmentType.INTERNSHIP) return IdentityType.INTERN;
  if (type === RecruitmentType.SOCIAL || type === RecruitmentType.REFERRAL) {
    return IdentityType.JUNIOR_PROFESSIONAL;
  }

  return IdentityType.FRESH_GRADUATE;
}

async function main() {
  await prisma.$transaction([
    prisma.changeProposal.deleteMany(),
    prisma.sourceRecord.deleteMany(),
    prisma.applicationRecord.deleteMany(),
    prisma.experience.deleteMany(),
    prisma.job.deleteMany(),
    prisma.company.deleteMany(),
  ]);

  const user = await prisma.user.upsert({
    where: { email: DEMO_USER_EMAIL },
    update: {
      nickname: demoUserProfile.nickname,
      school: demoUserProfile.school,
      degree: demoUserProfile.degree,
      grade: demoUserProfile.grade,
      major: demoUserProfile.major,
      graduationYear: demoUserProfile.graduationYear,
      targetIndustries: demoUserProfile.targetIndustries,
      targetCities: demoUserProfile.targetCities,
      skills: demoUserProfile.skills,
      identityType: IdentityType.FRESH_GRADUATE,
      workYears: 0,
      targetRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.SPRING, RecruitmentType.INTERNSHIP],
      preferredWorkModes: [WorkMode.FULL_TIME, WorkMode.HYBRID, WorkMode.INTERNSHIP],
      expectedSalaryRange: "15k-25k",
    },
    create: {
      email: DEMO_USER_EMAIL,
      passwordHash: "local-demo-only",
      nickname: demoUserProfile.nickname,
      school: demoUserProfile.school,
      degree: demoUserProfile.degree,
      grade: demoUserProfile.grade,
      major: demoUserProfile.major,
      graduationYear: demoUserProfile.graduationYear,
      targetIndustries: demoUserProfile.targetIndustries,
      targetCities: demoUserProfile.targetCities,
      skills: demoUserProfile.skills,
      identityType: IdentityType.FRESH_GRADUATE,
      workYears: 0,
      targetRecruitmentTypes: [RecruitmentType.AUTUMN, RecruitmentType.SPRING, RecruitmentType.INTERNSHIP],
      preferredWorkModes: [WorkMode.FULL_TIME, WorkMode.HYBRID, WorkMode.INTERNSHIP],
      expectedSalaryRange: "15k-25k",
      isAdmin: true,
    },
  });

  const createdCompanies = [];
  for (const companySeed of companies) {
    const slug = encodeURIComponent(companySeed.name);
    const company = await prisma.company.upsert({
      where: { name: companySeed.name },
      update: {
        industry: companySeed.industry,
        companyType: companySeed.companyType,
        status: companySeed.status,
        campusUrl: `https://campus.example.com/${slug}`,
        internshipUrl: `https://intern.example.com/${slug}`,
        socialRecruitmentUrl: `https://jobs.example.com/${slug}`,
        recruitmentChannels: ["官网", "公众号", "内推", "第三方平台"],
        activeRecruitmentTypes: companySeed.activeRecruitmentTypes,
        lastVerifiedAt: now,
      },
      create: {
        name: companySeed.name,
        industry: companySeed.industry,
        companyType: companySeed.companyType,
        websiteUrl: `https://www.example.com/${slug}`,
        careerUrl: `https://careers.example.com/${slug}`,
        campusUrl: `https://campus.example.com/${slug}`,
        internshipUrl: `https://intern.example.com/${slug}`,
        socialRecruitmentUrl: `https://jobs.example.com/${slug}`,
        recruitmentChannels: ["官网", "公众号", "内推", "第三方平台"],
        activeRecruitmentTypes: companySeed.activeRecruitmentTypes,
        status: companySeed.status,
        sourceConfidence: companySeed.status === RecruitmentStatus.NOT_OPEN ? 70 : 88,
        lastVerifiedAt: now,
        undergraduateOpen: !inactiveRecruitmentStatuses.includes(companySeed.status),
        majorSummary: "本科可投，部分岗位不限专业，技术类岗位优先计算机相关专业。",
      },
    });
    createdCompanies.push(company);
  }

  const createdJobs = [];
  let index = 0;
  for (const company of createdCompanies) {
    const companySeed = companies.find((item) => item.name === company.name)!;
    const templatesForCompany = [jobTemplates[index % jobTemplates.length], jobTemplates[(index + 3) % jobTemplates.length]];
    for (const [templateIndex, template] of templatesForCompany.entries()) {
      const recruitmentType = pickRecruitmentType(companySeed, templateIndex);
      const workMode = workModeFor(recruitmentType, index);
      const deadline = daysFromNow(7 + (index % 24));
      const job = await prisma.job.create({
        data: {
          companyId: company.id,
          title: template.title,
          jobFamily: template.jobFamily,
          cities: ["上海", "杭州", "深圳", "北京"].slice(0, 2 + (index % 3)),
          degreeRequirement: index % 5 === 0 ? "硕士及以上" : "本科及以上",
          majorRequirements: [...template.majors],
          skillKeywords: [...template.skills],
          description: `${company.name}${template.title}岗位，关注候选人的结构化表达、专业基础、项目经历和学习能力。`,
          applyUrl: `${company.careerUrl}/jobs/${index}`,
          status: company.status === RecruitmentStatus.NOT_OPEN ? RecruitmentStatus.NOT_OPEN : RecruitmentStatus.OPEN,
          recruitmentType,
          targetAudience: targetAudienceFor(recruitmentType),
          experienceLevel: experienceLevelFor(recruitmentType, index),
          season: seasonFor(recruitmentType),
          workMode,
          salaryRange:
            recruitmentType === RecruitmentType.SOCIAL || recruitmentType === RecruitmentType.REFERRAL ? "18k-30k" : null,
          headcount: recruitmentType === RecruitmentType.INTERNSHIP ? 8 + (index % 5) : 20 + (index % 10),
          isConversionOpportunity: recruitmentType === RecruitmentType.INTERNSHIP && index % 2 === 0,
          weeklyAttendanceDays: recruitmentType === RecruitmentType.INTERNSHIP ? 3 + (index % 3) : null,
          availableStartDate: recruitmentType === RecruitmentType.INTERNSHIP ? daysFromNow(14 + index) : null,
          deadline,
          sourceUrl: company.careerUrl,
          sourceType: SourceType.OFFICIAL,
          lastSeenAt: now,
        },
      });
      createdJobs.push(job);
      index += 1;
    }
  }

  for (let i = 0; i < 12; i += 1) {
    const job = createdJobs[i];
    const company = createdCompanies.find((item) => item.id === job.companyId)!;
    await prisma.experience.create({
      data: {
        userId: user.id,
        companyId: company.id,
        jobId: job.id,
        isAnonymous: i % 2 === 0,
        major: i % 3 === 0 ? "软件工程" : "金融学",
        degree: "本科",
        schoolLevel: "普通本科",
        applicationYear: 2026,
        batch: job.recruitmentType === RecruitmentType.SPRING ? "春招正式批" : "秋招提前批",
        stage: i % 2 === 0 ? ExperienceStage.WRITTEN_TEST : ExperienceStage.FIRST_INTERVIEW,
        experienceType: experienceTypeFor(job.recruitmentType),
        candidateType: identityFor(job.recruitmentType),
        workYears:
          job.recruitmentType === RecruitmentType.SOCIAL || job.recruitmentType === RecruitmentType.REFERRAL
            ? i % 3
            : null,
        recruitmentType: job.recruitmentType,
        resultStatus: i % 4 === 0 ? ExperienceResult.OFFER : ExperienceResult.WAITING,
        content: `流程包括网申、测评和结构化面试。建议提前整理 ${job.title} 相关项目，并关注岗位 JD 的关键词。`,
        helpfulCount: 8 + i,
        status: ContentStatus.PUBLISHED,
      },
    });
  }

  for (let i = 0; i < 6; i += 1) {
    const job = createdJobs[i];
    const company = createdCompanies.find((item) => item.id === job.companyId)!;
    await prisma.applicationRecord.upsert({
      where: { userId_jobId: { userId: user.id, jobId: job.id } },
      update: {},
      create: {
        userId: user.id,
        companyId: company.id,
        jobId: job.id,
        status: [
          ApplicationStatus.SAVED,
          ApplicationStatus.PREPARING,
          ApplicationStatus.APPLIED,
          ApplicationStatus.WRITTEN_TEST,
          ApplicationStatus.INTERVIEW,
          ApplicationStatus.OFFER,
        ][i],
        recruitmentType: job.recruitmentType,
        note: "示例投递记录，用于本地工作台体验。",
        reminderAt: daysFromNow(i + 2),
        nextActionAt: daysFromNow(i + 4),
        sourceSnapshot: {
          jobTitle: job.title,
          companyName: company.name,
          recruitmentType: job.recruitmentType,
          sourceUrl: job.sourceUrl,
        },
      },
    });
  }

  const source = await prisma.sourceRecord.create({
    data: {
      sourceType: SourceType.THIRD_PARTY,
      sourceUrl: "https://example.com/third-party/broad-recruiting",
      companyId: createdCompanies[0].id,
      jobId: createdJobs[0].id,
      fetchedAt: now,
      rawSnapshot: "第三方平台发现腾讯软件研发工程师入口更新。",
      extractedData: {
        status: "OPEN",
        deadline: daysFromNow(14).toISOString(),
        recruitmentType: createdJobs[0].recruitmentType,
      },
      confidence: 65,
      status: ReviewStatus.PENDING,
    },
  });

  await prisma.changeProposal.create({
    data: {
      sourceRecordId: source.id,
      targetType: ChangeTargetType.JOB,
      targetId: createdJobs[0].id,
      changeType: ChangeType.UPDATE,
      beforeData: { deadline: createdJobs[0].deadline?.toISOString() },
      afterData: {
        deadline: daysFromNow(14).toISOString(),
        recruitmentType: createdJobs[0].recruitmentType,
      },
      status: ReviewStatus.PENDING,
    },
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
