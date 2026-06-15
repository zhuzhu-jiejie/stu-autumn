import Link from "next/link";
import { ArrowRight, CheckCircle2, LockKeyhole, MailCheck, Sparkles, X } from "lucide-react";
import { DEMO_OTP_CODE } from "@/lib/auth";

const floatingJobs = [
  { company: "腾讯", role: "后台开发工程师", city: "深圳", status: "官网开放中" },
  { company: "招商银行", role: "数据分析岗", city: "上海", status: "7 天内截止" },
  { company: "国家电网", role: "秋招入口", city: "多省份", status: "等待开放" },
  { company: "普华永道", role: "审计助理", city: "北京", status: "新增经验" },
  { company: "字节跳动", role: "产品运营", city: "杭州", status: "岗位更新" },
  { company: "宁德时代", role: "供应链管培生", city: "宁德", status: "本科可投" },
  { company: "美团", role: "算法工程师", city: "北京", status: "简历筛选中" },
  { company: "中信证券", role: "金融科技岗", city: "深圳", status: "官网确认" }
];

export default function AuthPage() {
  return (
    <div className="auth-showcase">
      <section className="auth-showcase-stage" aria-labelledby="auth-title">
        <header className="auth-showcase-top">
          <Link className="auth-logo" href="/" aria-label="Student Autumn 首页">
            <span>SA</span>
            Student Autumn
          </Link>
          <a className="auth-open-button" href="#continue">
            登录 / 注册
            <ArrowRight aria-hidden="true" size={16} />
          </a>
        </header>

        <div className="floating-jobs" aria-hidden="true">
          {floatingJobs.map((job, index) => (
            <article key={`${job.company}-${job.role}`} className={`floating-job floating-job-${index + 1}`}>
              <strong>{job.company}</strong>
              <span>{job.role}</span>
              <small>{job.city} · {job.status}</small>
            </article>
          ))}
        </div>

        <div className="auth-showcase-copy">
          <p className="eyebrow">Autumn recruitment intelligence</p>
          <h1 id="auth-title">把分散的秋招信息，变成适合你的行动清单。</h1>
          <a className="auth-primary-cta" href="#continue">
            继续使用
            <Sparkles aria-hidden="true" size={17} />
          </a>
        </div>

        <div className="auth-mini-proof" aria-label="平台能力">
          <span><CheckCircle2 aria-hidden="true" size={16} />官网入口聚合</span>
          <span><CheckCircle2 aria-hidden="true" size={16} />岗位状态追踪</span>
          <span><CheckCircle2 aria-hidden="true" size={16} />个性化推荐</span>
        </div>
      </section>

      <div id="continue" className="auth-modal" role="dialog" aria-labelledby="continue-title" aria-modal="true">
        <a className="auth-modal-backdrop" href="/auth" aria-label="关闭登录窗口" />
        <section className="auth-dialog">
          <a className="auth-close" href="/auth" aria-label="关闭">
            <X aria-hidden="true" size={18} />
          </a>
          <div className="auth-dialog-head">
            <span className="auth-dialog-icon"><LockKeyhole aria-hidden="true" size={20} /></span>
            <div>
              <h2 id="continue-title">登录或注册</h2>
              <p>输入邮箱或手机号，用验证码继续。首次登录会自动创建账号。</p>
            </div>
          </div>

          <form className="auth-code-form" action="/api/auth/continue" method="post">
            <label>
              邮箱 / 手机号
              <input name="identifier" required autoComplete="username" placeholder="student@example.com 或 13800138000" />
            </label>
            <label>
              验证码
              <input name="code" required inputMode="numeric" autoComplete="one-time-code" placeholder={`演示验证码：${DEMO_OTP_CODE}`} />
            </label>
            <button type="submit">
              继续
              <ArrowRight aria-hidden="true" size={16} />
            </button>
          </form>

          <p className="auth-dialog-note">
            <MailCheck aria-hidden="true" size={15} />
            当前为本地演示验证码。上线前可接入短信或邮件服务，并保留限流与风控。
          </p>
        </section>
      </div>
    </div>
  );
}
