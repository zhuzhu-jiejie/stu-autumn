import type { CSSProperties } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { Sparkles, Telescope } from "lucide-react";
import { AuthTrigger } from "@/components/auth-gate";
import { getSessionUserId } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type GalaxyJob = {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  match: number;
  status: string;
};

const fallbackJobs: GalaxyJob[] = [
  { id: "mock-1", title: "前端开发实习生", company: "星云科技", location: "上海", salary: "12K-18K", match: 86, status: "待投递" },
  { id: "mock-2", title: "Java 后端工程师", company: "腾讯", location: "深圳", salary: "18K-28K", match: 91, status: "开放中" },
  { id: "mock-3", title: "数据分析师", company: "招商银行", location: "上海", salary: "14K-22K", match: 82, status: "即将截止" },
  { id: "mock-4", title: "AI 产品经理", company: "字节跳动", location: "北京", salary: "20K-30K", match: 88, status: "待追踪" },
  { id: "mock-5", title: "算法实习生", company: "商汤科技", location: "上海", salary: "300/天", match: 79, status: "可投递" },
  { id: "mock-6", title: "UI 设计师", company: "小米", location: "北京", salary: "13K-20K", match: 74, status: "已收藏" },
  { id: "mock-7", title: "供应链管培生", company: "京东方", location: "合肥", salary: "10K-16K", match: 68, status: "新发现" },
  { id: "mock-8", title: "金融科技岗", company: "中信证券", location: "深圳", salary: "16K-25K", match: 84, status: "待投递" },
  { id: "mock-9", title: "审计助理", company: "普华永道", location: "广州", salary: "9K-14K", match: 72, status: "开放中" },
  { id: "mock-10", title: "运营分析", company: "美团", location: "北京", salary: "14K-22K", match: 80, status: "待追踪" }
];

const galaxyParticles = Array.from({ length: 118 }, (_, index) => ({
  x: 2 + ((index * 37) % 96),
  y: 37 + Math.sin(index * 0.58) * 10 + ((index * 13) % 15),
  size: 1 + (index % 5) * 0.75,
  delay: (index % 17) * -0.32,
  opacity: 0.22 + (index % 6) * 0.08
}));

const backgroundStars = Array.from({ length: 72 }, (_, index) => ({
  x: 2 + ((index * 41) % 96),
  y: 5 + ((index * 29) % 88),
  size: 1 + (index % 4) * 0.65,
  delay: (index % 13) * -0.48,
  opacity: 0.14 + (index % 5) * 0.09
}));

const placement = [
  { x: 12, y: 26, delay: -1.2, tone: "distant" },
  { x: 77, y: 23, delay: -4.8, tone: "card" },
  { x: 16, y: 71, delay: -8.4, tone: "card" },
  { x: 86, y: 63, delay: -2.6, tone: "distant" },
  { x: 64, y: 78, delay: -6.1, tone: "distant" },
  { x: 35, y: 19, delay: -10.5, tone: "distant" },
  { x: 49, y: 68, delay: -13.2, tone: "card" },
  { x: 91, y: 38, delay: -16.4, tone: "distant" },
  { x: 8, y: 46, delay: -19.2, tone: "distant" },
  { x: 69, y: 13, delay: -22.6, tone: "distant" }
];

export default async function HomePage() {
  const isAuthenticated = Boolean(await getHomeUserId());
  const jobs = await getGalaxyJobs();
  const heroJobs = jobs.slice(0, placement.length);

  return (
    <div className="home-galaxy">
      <section className="galaxy-stage" aria-labelledby="home-title">
        <div className="galaxy-sky" aria-hidden="true">
          <span className="galaxy-noise" />
          <span className="galaxy-haze galaxy-haze-a" />
          <span className="galaxy-haze galaxy-haze-b" />
          <span className="galaxy-haze galaxy-haze-c" />
          {backgroundStars.map((star, index) => (
            <span
              key={index}
              className="sky-star"
              style={{
                "--x": `${star.x}%`,
                "--y": `${star.y}%`,
                "--s": `${star.size}px`,
                "--d": `${star.delay}s`,
                "--a": star.opacity
              } as CSSProperties}
            />
          ))}
          <span className="meteor meteor-a" />
          <span className="meteor meteor-b" />
          <span className="meteor meteor-c" />
        </div>

        <div className="career-milky-way" aria-hidden="true">
          <span className="galaxy-cloud" />
          <span className="galaxy-stream galaxy-stream-a" />
          <span className="galaxy-stream galaxy-stream-b" />
          <span className="galaxy-stream galaxy-stream-c" />
          {galaxyParticles.map((particle, index) => (
            <span
              key={index}
              className="galaxy-particle"
              style={{
                "--x": `${particle.x}%`,
                "--y": `${particle.y}%`,
                "--s": `${particle.size}px`,
                "--d": `${particle.delay}s`,
                "--a": particle.opacity
              } as CSSProperties}
            />
          ))}
        </div>

        <div className="job-sky-field" aria-label="岗位信息星图">
          {heroJobs.map((job, index) => {
            const spot = placement[index];
            const isCard = spot.tone === "card";

            return (
              <article
                key={job.id}
                className={isCard ? "job-signal job-signal-card" : "job-signal job-signal-distant"}
                style={{
                  "--x": `${spot.x}%`,
                  "--y": `${spot.y}%`,
                  "--d": `${spot.delay}s`
                } as CSSProperties}
              >
                <span className="job-signal-light" aria-hidden="true" />
                {isCard ? (
                  <>
                    <strong>{job.title}</strong>
                    <span>{job.company} · {job.location}</span>
                    <small>{job.salary} · AI Match {job.match}%</small>
                    <em>{job.status}</em>
                  </>
                ) : (
                  <strong>{job.title}</strong>
                )}
              </article>
            );
          })}
        </div>

        <div className="home-galaxy-copy">
          <p className="home-kicker">Recruitment Intelligence Map</p>
          <h1 id="home-title">让每一个岗位，都在你的职业星河中被看见</h1>
          <p>
            自动整理岗位信息、追踪投递进度、分析匹配程度，让杂乱的招聘信息变成清晰可探索的职业地图。
          </p>
          <div className="home-cta-row">
            {isAuthenticated ? (
              <>
                <Link className="home-primary-cta" data-testid="home-primary-cta" href="/jobs">
                  开始探索岗位星河
                  <Sparkles aria-hidden="true" size={18} />
                </Link>
                <Link className="home-secondary-cta" data-testid="home-secondary-cta" href="/applications">
                  查看我的岗位库
                  <Telescope aria-hidden="true" size={18} />
                </Link>
              </>
            ) : (
              <>
                <AuthTrigger className="home-primary-cta">
                  开始探索岗位星河
                  <Sparkles aria-hidden="true" size={18} />
                </AuthTrigger>
                <AuthTrigger className="home-secondary-cta">
                  查看我的岗位库
                  <Telescope aria-hidden="true" size={18} />
                </AuthTrigger>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

async function getHomeUserId() {
  const cookieHeader = (await cookies()).toString();
  return getSessionUserId(new Request("http://student-autumn.local", { headers: { cookie: cookieHeader } }));
}

async function getGalaxyJobs(): Promise<GalaxyJob[]> {
  try {
    const jobs = await prisma.job.findMany({
      include: {
        company: {
          select: {
            name: true
          }
        }
      },
      orderBy: [{ status: "asc" }, { deadline: "asc" }],
      take: 18
    });

    if (jobs.length === 0) {
      return fallbackJobs;
    }

    return jobs.map((job, index) => ({
      id: job.id,
      title: job.title,
      company: job.company.name,
      location: job.cities.slice(0, 2).join(" / ") || "全国",
      salary: deriveSalary(index),
      match: 68 + ((index * 7) % 27),
      status: statusText(job.status)
    }));
  } catch {
    return fallbackJobs;
  }
}

function statusText(status: string) {
  const labels: Record<string, string> = {
    NOT_OPEN: "待开放",
    OPEN: "开放中",
    CLOSING_SOON: "即将截止",
    CLOSED: "已结束",
    SUPPLEMENTARY: "补录中"
  };

  return labels[status] ?? "待追踪";
}

function deriveSalary(index: number) {
  const salaries = ["12K-18K", "15K-25K", "18K-30K", "10K-16K", "300/天", "面议"];
  return salaries[index % salaries.length];
}
