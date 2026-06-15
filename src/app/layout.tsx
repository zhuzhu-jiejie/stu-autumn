import type { Metadata } from "next";
import Link from "next/link";
import { BriefcaseBusiness, Building2, CalendarDays, LayoutDashboard, MessagesSquare, Sparkles, UserPlus } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Autumn",
  description: "大学生秋招情报、岗位推荐、经验分享与投递管理平台"
};

const navItems = [
  { label: "首页", href: "/", icon: LayoutDashboard },
  { label: "企业汇总", href: "/companies", icon: Building2 },
  { label: "岗位库", href: "/jobs", icon: BriefcaseBusiness },
  { label: "秋招日历", href: "/calendar", icon: CalendarDays },
  { label: "经验分享", href: "/experiences", icon: MessagesSquare },
  { label: "我的投递", href: "/applications", icon: Sparkles },
  { label: "注册", href: "/register", icon: UserPlus }
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <header className="site-header">
          <Link className="brand" href="/" aria-label="Student Autumn 首页">
            <span className="brand-mark">SA</span>
            <span>Student Autumn</span>
          </Link>
          <nav aria-label="主导航">
            {navItems.map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href}>
                <Icon aria-hidden="true" size={17} strokeWidth={2} />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
