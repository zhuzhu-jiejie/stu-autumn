"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  GraduationCap,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  MailCheck,
  MessagesSquare,
  Settings,
  Sparkles,
  UserCircle,
  UserPlus,
  UserRoundSearch,
  X
} from "lucide-react";

const DEMO_OTP_CODE = "246810";
const AUTH_EVENT_NAME = "student-autumn:open-auth";
const LOGIN_REQUIRED_HINT = "\u8bf7\u5148\u767b\u5f55\u54e6";

const copy = {
  home: "\u9996\u9875",
  companies: "\u4f01\u4e1a\u5e93",
  jobs: "\u804c\u4f4d\u5e93",
  campus: "\u6821\u62db\u4e13\u533a",
  internships: "\u5b9e\u4e60\u4e13\u533a",
  social: "\u793e\u62db\u4e13\u533a",
  experiences: "\u7ecf\u9a8c\u5206\u4eab",
  applications: "\u6211\u7684\u6295\u9012",
  auth: "\u767b\u5f55/\u6ce8\u518c",
  mainNav: "\u4e3b\u5bfc\u822a",
  profile: "\u6211\u7684\u4e3b\u9875",
  editProfile: "\u6211\u7684\u8d44\u6599",
  admin: "\u540e\u53f0\u7ba1\u7406",
  logout: "\u9000\u51fa\u767b\u5f55",
  closeLogin: "\u5173\u95ed\u767b\u5f55\u7a97\u53e3",
  close: "\u5173\u95ed",
  dialogTitle: "\u767b\u5f55\u6216\u6ce8\u518c",
  dialogIntro: "\u4f7f\u7528\u90ae\u7bb1\u6216\u624b\u673a\u53f7\u9a8c\u8bc1\u7801\u7ee7\u7eed\u3002\u9996\u6b21\u8fdb\u5165\u65f6\u7cfb\u7edf\u4f1a\u81ea\u52a8\u521b\u5efa\u8d26\u53f7\uff0c\u5e76\u5f15\u5bfc\u8865\u5168\u4e2a\u6027\u5316\u8d44\u6599\u3002",
  pointCode: "\u9a8c\u8bc1\u7801\u7ee7\u7eed",
  pointRegister: "\u9996\u6b21\u81ea\u52a8\u6ce8\u518c",
  pointProfile: "\u968f\u540e\u5b8c\u5584\u8d44\u6599",
  loginHelp: "\u767b\u5f55\u8bf4\u660e",
  identifier: "\u90ae\u7bb1 / \u624b\u673a\u53f7",
  identifierPlaceholder: "student@example.com \u6216 13800138000",
  code: "\u9a8c\u8bc1\u7801",
  codePlaceholder: `\u6f14\u793a\u9a8c\u8bc1\u7801\uff1a${DEMO_OTP_CODE}`,
  continue: "\u7ee7\u7eed",
  note: "\u5f53\u524d\u4e3a\u672c\u5730\u6f14\u793a\u9a8c\u8bc1\u7801\u3002\u4e0a\u7ebf\u524d\u53ef\u63a5\u5165\u77ed\u4fe1\u6216\u90ae\u4ef6\u670d\u52a1\uff0c\u5e76\u4fdd\u7559\u9650\u6d41\u4e0e\u98ce\u63a7\u3002"
};

const navItems = [
  { id: "home", label: copy.home, href: "/", icon: LayoutDashboard, public: true },
  { id: "companies", label: copy.companies, href: "/companies", icon: Building2 },
  { id: "jobs", label: copy.jobs, href: "/jobs", icon: BriefcaseBusiness },
  { id: "campus", label: copy.campus, href: "/campus", icon: GraduationCap, public: true },
  { id: "internships", label: copy.internships, href: "/internships", icon: Sparkles, public: true },
  { id: "social", label: copy.social, href: "/social", icon: UserRoundSearch, public: true },
  { id: "experiences", label: copy.experiences, href: "/experiences", icon: MessagesSquare },
  { id: "applications", label: copy.applications, href: "/applications", icon: Sparkles },
  { id: "auth", label: copy.auth, href: "/auth", icon: UserPlus }
];

export type HeaderUser = {
  id: string;
  email: string | null;
  phone: string | null;
  nickname: string;
  school: string | null;
  major: string | null;
  isAdmin: boolean;
};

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

export function AuthGate({ currentUser }: { currentUser?: HeaderUser | null }) {
  const [isOpen, setIsOpen] = useState(false);
  const [authHint, setAuthHint] = useState<string | null>(null);

  useEffect(() => {
    const open = () => {
      clearLegacyAuthHash();
      setAuthHint(null);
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
        closeAuthModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!authHint) {
      return;
    }

    const timer = window.setTimeout(() => setAuthHint(null), 5_000);
    return () => window.clearTimeout(timer);
  }, [authHint]);

  function openProtectedAuthModal() {
    if (currentUser) {
      return;
    }

    clearLegacyAuthHash();
    setAuthHint(LOGIN_REQUIRED_HINT);
    setIsOpen(true);
  }

  function openPlainAuthModal() {
    clearLegacyAuthHash();
    setAuthHint(null);
    setIsOpen(true);
  }

  function closeAuthModal() {
    setIsOpen(false);
    setAuthHint(null);
  }

  return (
    <>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Student Autumn">
          <span className="brand-mark">SA</span>
          <span>Student Autumn</span>
        </Link>
        <nav aria-label={copy.mainNav}>
          {navItems.map(({ id, label, href, icon: Icon, public: isPublic }) =>
            currentUser && href === "/auth" ? null : currentUser || isPublic ? (
              <Link key={href} data-testid={`nav-${id}`} href={href}>
                <Icon aria-hidden="true" size={17} strokeWidth={2} />
                <span>{label}</span>
              </Link>
            ) : (
              <button
                key={href}
                data-testid={href === "/auth" ? "auth-nav-trigger" : `protected-nav-${id}`}
                type="button"
                onClick={href === "/auth" ? openPlainAuthModal : openProtectedAuthModal}
              >
                <Icon aria-hidden="true" size={17} strokeWidth={2} />
                <span>{label}</span>
              </button>
            )
          )}
        </nav>

        {currentUser ? (
          <details className="user-menu" data-testid="user-menu">
            <summary className="user-menu-trigger" data-testid="user-menu-trigger">
              <span className="user-avatar" aria-hidden="true">
                {getAvatarInitial(currentUser)}
              </span>
              <span className="user-menu-copy">
                <strong>{currentUser.nickname}</strong>
                <small>{currentUser.school ?? currentUser.email ?? currentUser.phone ?? "Student Autumn"}</small>
              </span>
              <ChevronDown aria-hidden="true" size={16} />
            </summary>

            <div className="user-menu-panel" role="menu">
              <Link data-testid="menu-profile" href="/profile" role="menuitem">
                <UserCircle aria-hidden="true" size={16} />
                {copy.profile}
              </Link>
              <Link
                data-testid="menu-edit-profile"
                href={`/onboarding/profile?userId=${encodeURIComponent(currentUser.id)}`}
                role="menuitem"
              >
                <Settings aria-hidden="true" size={16} />
                {copy.editProfile}
              </Link>
              <Link href="/applications" role="menuitem">
                <Sparkles aria-hidden="true" size={16} />
                {copy.applications}
              </Link>
              {currentUser.isAdmin ? (
                <Link href="/admin" role="menuitem">
                  <LockKeyhole aria-hidden="true" size={16} />
                  {copy.admin}
                </Link>
              ) : null}
              <form action="/api/auth/logout" method="post">
                <button type="submit" role="menuitem">
                  <LogOut aria-hidden="true" size={16} />
                  {copy.logout}
                </button>
              </form>
            </div>
          </details>
        ) : null}
      </header>

      <div className={`auth-modal galaxy-auth-modal${isOpen ? " is-open" : ""}`} role="dialog" aria-labelledby="continue-title" aria-modal="true">
        <button className="auth-modal-backdrop" type="button" onClick={closeAuthModal} aria-label={copy.closeLogin} />
        <div className="auth-modal-stack">
          {authHint ? (
            <p className="auth-required-toast" role="status">
              {authHint}
            </p>
          ) : null}
          <section className="auth-dialog">
            <button className="auth-close" type="button" onClick={closeAuthModal} aria-label={copy.close}>
              <X aria-hidden="true" size={18} />
            </button>
            <div className="auth-dialog-head">
              <span className="auth-dialog-icon">
                <LockKeyhole aria-hidden="true" size={20} />
              </span>
              <div>
                <h2 id="continue-title">{copy.dialogTitle}</h2>
                <p>{copy.dialogIntro}</p>
                <div className="auth-dialog-points" aria-label={copy.loginHelp}>
                  <span>{copy.pointCode}</span>
                  <span>{copy.pointRegister}</span>
                  <span>{copy.pointProfile}</span>
                </div>
              </div>
            </div>

            <div className="auth-dialog-action">
              <form className="auth-code-form" action="/api/auth/continue" method="post">
                <label>
                  {copy.identifier}
                  <input name="identifier" required autoComplete="username" placeholder={copy.identifierPlaceholder} />
                </label>
                <label>
                  {copy.code}
                  <input name="code" required inputMode="numeric" autoComplete="one-time-code" placeholder={copy.codePlaceholder} />
                </label>
                <button type="submit">
                  {copy.continue}
                  <ArrowRight aria-hidden="true" size={16} />
                </button>
              </form>

              <p className="auth-dialog-note">
                <MailCheck aria-hidden="true" size={15} />
                {copy.note}
              </p>
            </div>
          </section>
        </div>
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

function getAvatarInitial(user: HeaderUser) {
  const label = user.nickname || user.email || user.phone || "S";
  return label.trim().slice(0, 1).toUpperCase();
}
