import { ArrowRight, LockKeyhole, MailCheck, Sparkles, X } from "lucide-react";
import { DEMO_OTP_CODE } from "@/lib/auth";

const recruitCards = [
  { company: "招商银行", role: "数据分析岗", meta: "上海 · 7天内截止", tone: "clear", x: 16, y: 31 },
  { company: "普华永道", role: "审计助理", meta: "北京 · 新增经验", tone: "soft", x: 78, y: 30 },
  { company: "国家电网", role: "秋招入口", meta: "多省份 · 等待开放", tone: "distant", x: 18, y: 69 },
  { company: "腾讯", role: "后台开发工程师", meta: "深圳 · 官网开放中", tone: "clear", x: 82, y: 66 },
  { company: "中信证券", role: "金融科技岗", meta: "深圳 · 网申中", tone: "soft", x: 63, y: 78 }
];

const dataParticles = Array.from({ length: 34 }, (_, index) => ({
  left: 4 + ((index * 29) % 92),
  top: 10 + ((index * 17) % 78),
  delay: (index % 11) * 0.42,
  alpha: 0.24 + (index % 4) * 0.08
}));

export default function AuthPage() {
  return (
    <div className="auth-showcase auth-premium">
      <section className="auth-showcase-stage" aria-labelledby="auth-title">
        <div className="premium-ambient" aria-hidden="true">
          <span className="premium-vignette" />
          <span className="premium-orb premium-orb-left" />
          <span className="premium-orb premium-orb-right" />
          <span className="premium-info-flow" />
          <span className="premium-flow-line premium-flow-line-1" />
          <span className="premium-flow-line premium-flow-line-2" />
          {dataParticles.map((particle, index) => (
            <span
              key={index}
              className="premium-particle"
              style={{
                "--x": `${particle.left}%`,
                "--y": `${particle.top}%`,
                "--d": `${particle.delay}s`,
                "--a": particle.alpha
              } as React.CSSProperties}
            />
          ))}
        </div>

        <div className="recruit-card-field" aria-label="招聘信息片段">
          {recruitCards.map((card) => (
            <article
              key={`${card.company}-${card.role}`}
              className={`recruit-card recruit-card-${card.tone}`}
              style={{ "--x": `${card.x}%`, "--y": `${card.y}%` } as React.CSSProperties}
            >
              <span className="recruit-card-dot" aria-hidden="true" />
              <strong>{card.company}</strong>
              <span>{card.role}</span>
              <small>{card.meta}</small>
            </article>
          ))}
        </div>

        <div className="auth-showcase-copy">
          <p className="eyebrow">Autumn Recruitment Intelligence</p>
          <h1 id="auth-title">把分散的秋招信息，变成适合你的行动清单。</h1>
          <a className="auth-primary-cta" href="#continue">
            继续使用
            <Sparkles aria-hidden="true" size={17} />
          </a>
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
