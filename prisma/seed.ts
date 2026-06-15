import {
  ApplicationStatus,
  ChangeTargetType,
  ChangeType,
  CompanyType,
  ContentStatus,
  ExperienceResult,
  ExperienceStage,
  JobFamily,
  PrismaClient,
  RecruitmentStatus,
  ReviewStatus,
  SourceType
} from "@prisma/client";
import { DEMO_USER_EMAIL, demoUserProfile } from "../src/lib/demo-user";

const prisma = new PrismaClient();

const now = new Date();
const daysFromNow = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
const inactiveRecruitmentStatuses: RecruitmentStatus[] = [RecruitmentStatus.NOT_OPEN, RecruitmentStatus.CLOSED];

const companies: Array<[string, string, CompanyType, RecruitmentStatus]> = [
  ["腾讯", "互联网 / 软件", CompanyType.PRIVATE, RecruitmentStatus.OPEN],
  ["阿里巴巴", "互联网 / 软件", CompanyType.LISTED, RecruitmentStatus.OPEN],
  ["字节跳动", "互联网 / 软件", CompanyType.PRIVATE, RecruitmentStatus.CLOSING_SOON],
  ["华为", "通信 / 半导体", CompanyType.PRIVATE, RecruitmentStatus.OPEN],
  ["中芯国际", "通信 / 半导体", CompanyType.LISTED, RecruitmentStatus.OPEN],
  ["中国移动", "通信 / 半导体", CompanyType.STATE_OWNED, RecruitmentStatus.NOT_OPEN],
  ["比亚迪", "智能制造 / 新能源", CompanyType.LISTED, RecruitmentStatus.OPEN],
  ["宁德时代", "智能制造 / 新能源", CompanyType.LISTED, RecruitmentStatus.CLOSING_SOON],
  ["国家电网", "智能制造 / 新能源", CompanyType.STATE_OWNED, RecruitmentStatus.NOT_OPEN],
  ["招商银行", "金融 / 银行 / 证券", CompanyType.LISTED, RecruitmentStatus.OPEN],
  ["中信证券", "金融 / 银行 / 证券", CompanyType.STATE_OWNED, RecruitmentStatus.OPEN],
  ["摩根士丹利", "金融 / 银行 / 证券", CompanyType.FOREIGN, RecruitmentStatus.OPEN],
  ["宝洁", "快消 / 零售 / 电商", CompanyType.FOREIGN, RecruitmentStatus.CLOSING_SOON],
  ["京东", "快消 / 零售 / 电商", CompanyType.LISTED, RecruitmentStatus.OPEN],
  ["联合利华", "快消 / 零售 / 电商", CompanyType.FOREIGN, RecruitmentStatus.OPEN],
  ["普华永道", "咨询 / 审计 / 法律", CompanyType.FOREIGN, RecruitmentStatus.OPEN],
  ["德勤", "咨询 / 审计 / 法律", CompanyType.FOREIGN, RecruitmentStatus.OPEN],
  ["金杜律师事务所", "咨询 / 审计 / 法律", CompanyType.PRIVATE, RecruitmentStatus.NOT_OPEN],
  ["药明康德", "医药 / 生物 / 化工", CompanyType.LISTED, RecruitmentStatus.OPEN],
  ["恒瑞医药", "医药 / 生物 / 化工", CompanyType.LISTED, RecruitmentStatus.OPEN],
  ["巴斯夫", "医药 / 生物 / 化工", CompanyType.FOREIGN, RecruitmentStatus.SUPPLEMENTARY],
  ["中国建筑", "建筑 / 地产 / 交通", CompanyType.STATE_OWNED, RecruitmentStatus.OPEN],
  ["上海市政设计院", "建筑 / 地产 / 交通", CompanyType.PUBLIC_INSTITUTION, RecruitmentStatus.NOT_OPEN],
  ["央视网", "教育 / 传媒 / 文娱", CompanyType.STATE_OWNED, RecruitmentStatus.OPEN]
];

const jobTemplates = [
  [JobFamily.TECH, "软件研发工程师", ["计算机", "软件工程"], ["Java", "数据库", "Linux"]],
  [JobFamily.DATA, "数据分析师", ["统计学", "数学", "计算机"], ["SQL", "Python", "数据分析"]],
  [JobFamily.PRODUCT, "产品经理", ["不限专业", "计算机", "经管"], ["需求分析", "原型设计", "数据分析"]],
  [JobFamily.OPERATIONS, "用户运营", ["不限专业", "新闻传播", "经管"], ["内容策划", "用户研究", "活动运营"]],
  [JobFamily.MANAGEMENT_TRAINEE, "管理培训生", ["不限专业"], ["沟通协作", "英语", "商业分析"]],
  [JobFamily.FINANCE, "财务分析专员", ["财务管理", "会计学", "金融学"], ["Excel", "财务分析", "审计"]],
  [JobFamily.SUPPLY_CHAIN, "供应链专员", ["物流管理", "工业工程", "管理科学"], ["供应链", "数据分析", "项目管理"]],
  [JobFamily.CONSULTING, "咨询顾问助理", ["不限专业", "经管", "法学"], ["研究分析", "PPT", "访谈"]]
] as const;

async function main() {
  await prisma.$transaction([
    prisma.changeProposal.deleteMany(),
    prisma.sourceRecord.deleteMany(),
    prisma.applicationRecord.deleteMany(),
    prisma.experience.deleteMany(),
    prisma.job.deleteMany(),
    prisma.company.deleteMany()
  ]);

  const user = await prisma.user.upsert({
    where: { email: DEMO_USER_EMAIL },
    update: {
      targetIndustries: demoUserProfile.targetIndustries,
      targetCities: demoUserProfile.targetCities,
      skills: demoUserProfile.skills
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
      isAdmin: true
    }
  });

  const createdCompanies = [];
  for (const [name, industry, companyType, status] of companies) {
    const company = await prisma.company.upsert({
      where: { name },
      update: {
        industry,
        companyType,
        status,
        lastVerifiedAt: now
      },
      create: {
        name,
        industry,
        companyType,
        websiteUrl: `https://www.example.com/${encodeURIComponent(name)}`,
        careerUrl: `https://careers.example.com/${encodeURIComponent(name)}`,
        status,
        sourceConfidence: status === RecruitmentStatus.NOT_OPEN ? 70 : 88,
        lastVerifiedAt: now,
        undergraduateOpen: !inactiveRecruitmentStatuses.includes(status),
        majorSummary: "本科可投，部分岗位不限专业，技术类岗位优先计算机相关专业"
      }
    });
    createdCompanies.push(company);
  }

  const createdJobs = [];
  let index = 0;
  for (const company of createdCompanies) {
    const templatesForCompany = [jobTemplates[index % jobTemplates.length], jobTemplates[(index + 3) % jobTemplates.length]];
    for (const [jobFamily, title, majors, skills] of templatesForCompany) {
      const deadline = daysFromNow(7 + (index % 24));
      const job = await prisma.job.create({
        data: {
          companyId: company.id,
          title,
          jobFamily,
          cities: ["上海", "杭州", "深圳", "北京"].slice(0, 2 + (index % 3)),
          degreeRequirement: index % 5 === 0 ? "硕士及以上" : "本科及以上",
          majorRequirements: [...majors],
          skillKeywords: [...skills],
          description: `${company.name}${title}岗位，关注候选人的结构化表达、专业基础、项目经历和学习能力。`,
          applyUrl: `${company.careerUrl}/jobs/${index}`,
          status: company.status === RecruitmentStatus.NOT_OPEN ? RecruitmentStatus.NOT_OPEN : RecruitmentStatus.OPEN,
          deadline,
          sourceUrl: company.careerUrl,
          sourceType: SourceType.OFFICIAL,
          lastSeenAt: now
        }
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
        batch: "秋招提前批",
        stage: i % 2 === 0 ? ExperienceStage.WRITTEN_TEST : ExperienceStage.FIRST_INTERVIEW,
        resultStatus: i % 4 === 0 ? ExperienceResult.OFFER : ExperienceResult.WAITING,
        content: `流程包括网申、测评和结构化面试。建议提前整理 ${job.title} 相关项目，并关注岗位 JD 的关键词。`,
        helpfulCount: 8 + i,
        status: ContentStatus.PUBLISHED
      }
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
          ApplicationStatus.OFFER
        ][i],
        note: "示例投递记录，用于本地工作台体验。",
        reminderAt: daysFromNow(i + 2)
      }
    });
  }

  const source = await prisma.sourceRecord.create({
    data: {
      sourceType: SourceType.THIRD_PARTY,
      sourceUrl: "https://example.com/third-party/autumn",
      companyId: createdCompanies[0].id,
      jobId: createdJobs[0].id,
      fetchedAt: now,
      rawSnapshot: "第三方平台发现腾讯软件研发工程师入口更新。",
      extractedData: { status: "OPEN", deadline: daysFromNow(14).toISOString() },
      confidence: 65,
      status: ReviewStatus.PENDING
    }
  });

  await prisma.changeProposal.create({
    data: {
      sourceRecordId: source.id,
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
