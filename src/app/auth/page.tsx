import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Clock3, Radar, ShieldCheck } from "lucide-react";

const featureTiles = [
  { label: "官网入口聚合", value: "240+", icon: Radar },
  { label: "岗位状态追踪", value: "实时", icon: Clock3 },
  { label: "规则推荐解释", value: "可解释", icon: BriefcaseBusiness },
  { label: "来源可信分层", value: "安全", icon: ShieldCheck }
];

const intelLines = [
  "腾讯 · 软件研发工程师 · 官网确认",
  "招商银行 · 数据分析师 · 7 天内截止",
  "普华永道 · 审计助理 · 经验新增",
  "国家电网 · 秋招入口 · 等待开放"
];

export default function AuthPage() {
  return (
    <div className="auth-landing">
      <section className="auth-stage" aria-labelledby="auth-title">
        <div className="auth-orbit" aria-hidden="true">
          {intelLines.map((line, index) => (
            <span key={line} style={{ "--i": index } as React.CSSProperties}>{line}</span>
          ))}
        </div>

        <div className="auth-copy">
          <p className="eyebrow">Student Autumn</p>
          <h1 id="auth-title">把秋招情报整理成可以行动的求职工作台。</h1>
          <p>企业官网入口、岗位状态、经验分享、截止提醒和个人推荐都在一个地方。先创建账号，再补充画像，让推荐越来越贴近你。</p>
          <div className="auth-feature-grid">
            {featureTiles.map(({ label, value, icon: Icon }) => (
              <article key={label}>
                <Icon aria-hidden="true" size={19} />
                <strong>{value}</strong>
                <span>{label}</span>
              </article>
            ))}
          </div>
        </div>

        <aside className="auth-card" aria-label="登录和注册">
          <div className="auth-tabs" aria-label="账号操作">
            <a href="#login">登录</a>
            <a href="#register">注册</a>
          </div>

          <form id="login" className="auth-mini-form">
            <h2>登录</h2>
            <label>
              邮箱
              <input name="email" type="email" autoComplete="email" placeholder="student@example.com" />
            </label>
            <label>
              密码
              <input name="password" type="password" autoComplete="current-password" placeholder="下一阶段接入登录" />
            </label>
            <button type="button" disabled>登录功能开发中</button>
          </form>

          <form id="register" className="auth-mini-form" action="/api/register" method="post">
            <h2>创建账号</h2>
            <label>
              邮箱
              <input name="email" type="email" autoComplete="email" required placeholder="student@example.com" />
            </label>
            <label>
              昵称
              <input name="nickname" required placeholder="例如：秋招同学" />
            </label>
            <label>
              密码
              <input name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="至少 8 位，包含字母和数字" />
            </label>
            <label>
              确认密码
              <input name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} />
            </label>
            <button type="submit">
              创建账号
              <ArrowRight aria-hidden="true" size={16} />
            </button>
          </form>

          <p className="auth-card-note">
            注册后会进入画像补全页，用于生成更准确的岗位推荐。
          </p>
          <Link className="auth-skip-link" href="/">先浏览平台</Link>
        </aside>
      </section>
    </div>
  );
}
