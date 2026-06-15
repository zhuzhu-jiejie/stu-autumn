import Link from "next/link";
import { ArrowRight, Bell, Clock3, Search, ShieldCheck, TrendingUp } from "lucide-react";

const industries = [
  "互联网 / 软件",
  "通信 / 半导体",
  "智能制造 / 新能源",
  "金融 / 银行 / 证券",
  "快消 / 零售 / 电商",
  "咨询 / 审计 / 法律",
  "医药 / 生物 / 化工",
  "教育 / 传媒 / 文娱"
];

const latestIntel = [
  { company: "腾讯", event: "2027 届暑期实习转秋招入口开放", source: "官网确认", time: "2 小时前" },
  { company: "国家电网", event: "计算机类岗位历年入口已更新", source: "管理员维护", time: "今天" },
  { company: "宝洁", event: "管培生网申即将截止", source: "第三方发现", time: "昨天" }
];

const deadlines = [
  { role: "后端开发工程师", company: "招商银行", date: "06-21", status: "7 天内截止" },
  { role: "供应链管培生", company: "京东方", date: "06-24", status: "10 天内截止" },
  { role: "审计助理", company: "普华永道", date: "06-30", status: "本月截止" }
];

const recommendedJobs = [
  { title: "软件研发工程师", company: "中芯国际", match: "88%", reason: "专业匹配 + 城市匹配" },
  { title: "数据分析师", company: "招商银行", match: "82%", reason: "技能关键词匹配" },
  { title: "产品经理", company: "字节跳动", match: "76%", reason: "项目经历相关" }
];

export default function HomePage() {
  return (
    <div className="page-shell">
      <section className="hero-grid" aria-labelledby="home-title">
        <div className="hero-main">
          <p className="eyebrow">秋招情报协作平台</p>
          <h1 id="home-title">把企业入口、岗位状态、经验分享和投递进度放到一个工作台里。</h1>
          <form className="search-panel" action="/jobs">
            <Search aria-hidden="true" size={20} />
            <input name="q" placeholder="搜索企业、岗位、专业、城市或学校" aria-label="搜索企业、岗位、专业、城市或学校" />
            <button type="submit">
              搜索
              <ArrowRight aria-hidden="true" size={16} />
            </button>
          </form>
          <div className="industry-row" aria-label="热门行业赛道">
            {industries.map((industry) => (
              <Link key={industry} href={`/companies?industry=${encodeURIComponent(industry)}`}>
                {industry}
              </Link>
            ))}
          </div>
        </div>

        <aside className="hero-side" aria-label="平台状态">
          <div className="metric-card">
            <span>已维护企业</span>
            <strong>240+</strong>
            <small>覆盖 8 个核心行业赛道</small>
          </div>
          <div className="metric-card">
            <span>今日新增情报</span>
            <strong>36</strong>
            <small>官网确认与第三方发现分层展示</small>
          </div>
          <div className="metric-card">
            <span>即将截止</span>
            <strong>18</strong>
            <small>优先提醒已收藏与高匹配岗位</small>
          </div>
        </aside>
      </section>

      <section className="dashboard-grid">
        <div className="panel span-2">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Latest</p>
              <h2>最新情报流</h2>
            </div>
            <Link href="/companies">查看企业汇总</Link>
          </div>
          <div className="intel-list">
            {latestIntel.map((item) => (
              <article key={`${item.company}-${item.event}`} className="intel-item">
                <div>
                  <strong>{item.company}</strong>
                  <p>{item.event}</p>
                </div>
                <span>{item.source} · {item.time}</span>
              </article>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading compact">
            <Clock3 aria-hidden="true" size={20} />
            <h2>即将截止</h2>
          </div>
          <div className="deadline-list">
            {deadlines.map((item) => (
              <Link key={`${item.company}-${item.role}`} href="/jobs">
                <span>{item.date}</span>
                <strong>{item.company}</strong>
                <small>{item.role} · {item.status}</small>
              </Link>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading compact">
            <TrendingUp aria-hidden="true" size={20} />
            <h2>推荐岗位</h2>
          </div>
          <div className="recommendation-list">
            {recommendedJobs.map((job) => (
              <article key={`${job.company}-${job.title}`}>
                <div>
                  <strong>{job.title}</strong>
                  <span>{job.company}</span>
                </div>
                <b>{job.match}</b>
                <small>{job.reason}</small>
              </article>
            ))}
          </div>
        </div>

        <div className="panel span-2">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Workspace</p>
              <h2>我的投递摘要</h2>
            </div>
            <Link href="/applications">进入工作台</Link>
          </div>
          <div className="status-strip">
            {["收藏 12", "待投递 5", "笔试 3", "面试 2", "Offer 1", "已结束 4"].map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>

        <div className="panel trust-panel">
          <ShieldCheck aria-hidden="true" size={24} />
          <h2>可信来源优先</h2>
          <p>官网确认、第三方发现、用户纠错和后台审核分层记录，避免自动采集直接覆盖高可信数据。</p>
        </div>

        <div className="panel trust-panel">
          <Bell aria-hidden="true" size={24} />
          <h2>提醒从数据出发</h2>
          <p>截止时间、状态变化和收藏岗位会进入提醒队列；AI 只做建议，不伪造招聘事实。</p>
        </div>
      </section>
    </div>
  );
}
