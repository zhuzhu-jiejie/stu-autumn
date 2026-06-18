"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  LayoutDashboard,
  LockKeyhole,
  MailCheck,
  MessagesSquare,
  Sparkles,
  UserPlus,
  X
} from "lucide-react";

const DEMO_OTP_CODE = "246810";
const AUTH_EVENT_NAME = "student-autumn:open-auth";

const navItems = [
  { label: "首页", href: "/", icon: LayoutDashboard, public: true },
  { label: "企业汇总", href: "/companies", icon: Building2 },
  { label: "岗位库", href: "/jobs", icon: BriefcaseBusiness },
  { label: "秋招日历", href: "/calendar", icon: CalendarDays },
  { label: "经验分享", href: "/experiences", icon: MessagesSquare },
  { label: "我的投递", href: "/applications", icon: Sparkles },
  { label: "登录/注册", href: "/auth", icon: UserPlus }
];

type AuthTriggerProps = {
  children: ReactNode;
  className?: string;
};

export function AuthTrigger({ children, className }: AuthTriggerProps) {
  return (
    <button className={className} type="button" onClick={openAuthModal}>
      {children}
    </button>
  );
}

export function AuthGate() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const open = () => {
      clearLegacyAuthHash();
      setIsOpen(true);
    };
    const cleanHash = () => clearLegacyAuthHash();

    window.addEventListener(AUTH_EVENT_NAME, open);
    window.addEventListener("hashchange", cleanHash);
    clearLegacyAuthHash();

    return () => {
      window.removeEventListener(AUTH_EVENT_NAME, open);
      window.removeEventListener("hashchange", cleanHash);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Student Autumn 首页">
          <span className="brand-mark">SA</span>
          <span>Student Autumn</span>
        </Link>
        <nav aria-label="主导航">
          {navItems.map(({ label, href, icon: Icon, public: isPublic }) =>
            isPublic ? (
              <Link key={href} href={href}>
                <Icon aria-hidden="true" size={17} strokeWidth={2} />
                <span>{label}</span>
              </Link>
            ) : (
              <button
                key={href}
                type="button"
                onClick={() => {
                  clearLegacyAuthHash();
                  setIsOpen(true);
                }}
              >
                <Icon aria-hidden="true" size={17} strokeWidth={2} />
                <span>{label}</span>
              </button>
            )
          )}
        </nav>
      </header>

      <div className={`auth-modal galaxy-auth-modal${isOpen ? " is-open" : ""}`} role="dialog" aria-labelledby="continue-title" aria-modal="true">
        <button className="auth-modal-backdrop" type="button" onClick={() => setIsOpen(false)} aria-label="关闭登录窗口" />
        <section className="auth-dialog">
          <button className="auth-close" type="button" onClick={() => setIsOpen(false)} aria-label="关闭">
            <X aria-hidden="true" size={18} />
          </button>
          <div className="auth-dialog-head">
            <span className="auth-dialog-icon"><LockKeyhole aria-hidden="true" size={20} /></span>
            <h2 id="continue-title">登录或注册</h2>
            <p>不区分登录和注册，使用邮箱或手机号验证码继续。首次进入时系统会自动创建账号，并引导补充个性化资料。</p>
            <div className="auth-dialog-points" aria-label="登录说明">
              <span>验证码继续</span>
              <span>首次自动注册</span>
              <span>随后完善资料</span>
            </div>
          </div>

          <div className="auth-dialog-action">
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
          </div>
        </section>
      </div>
    </>
  );
}

function openAuthModal() {
  clearLegacyAuthHash();
  window.dispatchEvent(new Event(AUTH_EVENT_NAME));
}

function clearLegacyAuthHash() {
  if (window.location.hash === "#continue") {
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  }
}
