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
  "教育 / 传媒 / 文娱",
];

const latestIntel = [
  { company: "腾讯", event: "暑期实习和秋招入口同步开放", source: "官网确认", time: "2 小时前" },
  { company: "中芯国际", event: "春招补录岗位更新，新增设备与工艺方向", source: "后台维护", time: "今天" },
  { company: "字节跳动", event: "0-3 年社招岗位新增内推入口", source: "用户反馈", time: "昨天" },
];

const deadlines = [
  { role: "后端开发工程师", company: "招商银行", date: "06-21", status: "7 天内截止" },
  { role: "供应链实习生", company: "京东", date: "06-24", status: "10 天内截止" },
  { role: "审计助理", company: "普华永道", date: "06-30", status: "本月截止" },
];

const recommendedJobs = [
  { title: "软件研发工程师", company: "中芯国际", match: "92%", reason: "秋招 + 专业匹配 + 城市匹配" },
  { title: "数据分析实习生", company: "招商银行", match: "88%", reason: "实习 + 技能关键词匹配" },
  { title: "产品经理", company: "字节跳动", match: "81%", reason: "0-3 年社招 + 项目经历相关" },
];

const popularCompanies = ["腾讯", "华为", "招商银行", "普华永道", "比亚迪", "字节跳动"];

export default function HomePage() {
  return (
    <div className="page-shell">
      <section className="hero-grid" aria-labelledby="home-title">
        <div className="hero-main">
          <p className="eyebrow">招聘情报平台</p>
          <h1 id="home-title">面向应届生、实习生和 0-3 年职场新人的招聘情报平台</h1>
          <form className="search-panel" action="/jobs">
            <Search aria-hidden="true" size={20} />
            <input name="q" placeholder="搜索企业、职位、招聘类型、城市或技能" aria-label="搜索企业、职位、招聘类型、城市或技能" />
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
            <span>覆盖企业</span>
            <strong>240+</strong>
            <small>聚合官网、校招、实习、社招和内推入口</small>
          </div>
          <div className="metric-card">
            <span>今日新增情报</span>
            <strong>36</strong>
            <small>职位新增、状态变化、来源更新分层展示</small>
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
              <h2>最新招聘情报</h2>
            </div>
            <Link href="/jobs">查看职位库</Link>
          </div>
          <div className="intel-list">
            {latestIntel.map((item) => (
              <article key={`${item.company}-${item.event}`} className="intel-item">
                <div>
                  <strong>{item.company}</strong>
                  <p>{item.event}</p>
                </div>
                <span>
                  {item.source} / {item.time}
                </span>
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
                <small>
                  {item.role} / {item.status}
                </small>
              </Link>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading compact">
            <TrendingUp aria-hidden="true" size={20} />
            <h2>推荐职位</h2>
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

        <div className="panel">
          <div className="panel-heading compact">
            <ShieldCheck aria-hidden="true" size={20} />
            <h2>热门企业</h2>
          </div>
          <div className="status-strip">
            {popularCompanies.map((company) => (
              <Link key={company} href={`/companies?q=${encodeURIComponent(company)}`}>
                {company}
              </Link>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading compact">
            <Bell aria-hidden="true" size={20} />
            <h2>热门经验</h2>
          </div>
          <div className="status-strip">
            {["笔试经验", "面试经验", "实习复盘", "社招转岗", "Offer 复盘"].map((item) => (
              <Link key={item} href="/experiences">
                {item}
              </Link>
            ))}
          </div>
        </div>

        <div className="panel span-2">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Workspace</p>
              <h2>我的投递概览</h2>
            </div>
            <Link href="/applications">进入工作台</Link>
          </div>
          <div className="status-strip">
            {["收藏 12", "待投递 5", "笔试 3", "面试 2", "Offer 1", "已结束 4"].map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
