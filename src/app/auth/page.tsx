import { ArrowRight, LockKeyhole, MailCheck, Sparkles, X } from "lucide-react";
import { DEMO_OTP_CODE } from "@/lib/auth";

const jobStars = [
  { company: "腾讯", role: "后台开发工程师", city: "深圳", status: "官网开放中", x: 12, y: 18, delay: 0 },
  { company: "招商银行", role: "数据分析岗", city: "上海", status: "7 天内截止", x: 78, y: 18, delay: 2.2 },
  { company: "国家电网", role: "秋招入口", city: "多省份", status: "等待开放", x: 19, y: 70, delay: 4.4 },
  { company: "普华永道", role: "审计助理", city: "北京", status: "新增经验", x: 84, y: 67, delay: 6.6 },
  { company: "字节跳动", role: "产品运营", city: "杭州", status: "岗位更新", x: 35, y: 15, delay: 8.8 },
  { company: "宁德时代", role: "供应链管培生", city: "宁德", status: "本科可投", x: 63, y: 76, delay: 11 },
  { company: "美团", role: "算法工程师", city: "北京", status: "简历筛选中", x: 9, y: 47, delay: 13.2 },
  { company: "中信证券", role: "金融科技岗", city: "深圳", status: "官网确认", x: 88, y: 42, delay: 15.4 },
  { company: "华为", role: "软件测试工程师", city: "西安", status: "校招开放", x: 27, y: 34, delay: 17.6 },
  { company: "小米", role: "供应链计划", city: "武汉", status: "新岗位", x: 68, y: 31, delay: 19.8 },
  { company: "京东", role: "商业分析", city: "北京", status: "内推活跃", x: 43, y: 80, delay: 22 },
  { company: "中金公司", role: "技术管培生", city: "上海", status: "网申中", x: 55, y: 12, delay: 24.2 }
];

const galaxyDots = Array.from({ length: 42 }, (_, index) => ({
  left: 3 + index * 2.3,
  top: 48 + Math.sin(index / 3) * 16 + Math.cos(index / 5) * 5,
  delay: (index % 9) * 0.35,
  size: 2 + (index % 4)
}));

export default function AuthPage() {
  return (
    <div className="auth-showcase auth-night">
      <section className="auth-showcase-stage" aria-labelledby="auth-title">
        <div className="night-sky" aria-hidden="true">
          <span className="shooting-star shooting-star-1" />
          <span className="shooting-star shooting-star-2" />
          <span className="shooting-star shooting-star-3" />
          <div className="milky-way">
            <span className="galaxy-ribbon" />
            {galaxyDots.map((dot, index) => (
              <span
                key={index}
                className="galaxy-dot"
                style={{
                  "--x": `${dot.left}%`,
                  "--y": `${dot.top}%`,
                  "--d": `${dot.delay}s`,
                  "--s": `${dot.size}px`
                } as React.CSSProperties}
              />
            ))}
          </div>
        </div>

        <div className="job-constellation" aria-label="实时招聘信息">
          {jobStars.map((job, index) => (
            <article
              key={`${job.company}-${job.role}`}
              className="job-star"
              style={{
                "--x": `${job.x}%`,
                "--y": `${job.y}%`,
                "--d": `${job.delay}s`
              } as React.CSSProperties}
            >
              <span className="job-star-light" aria-hidden="true" />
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
