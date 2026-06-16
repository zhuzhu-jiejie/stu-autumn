import type { Metadata } from "next";
import Link from "next/link";
import {
  BriefcaseBusiness,
  Building2,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  MessagesSquare,
  Settings,
  Sparkles,
  UserRoundSearch,
} from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Autumn",
  description: "面向应届生、实习生和 0-3 年职场新人的招聘情报、职位发现、经验分享与投递管理平台。",
};

const navItems = [
  { label: "首页", href: "/", icon: LayoutDashboard },
  { label: "企业库", href: "/companies", icon: Building2 },
  { label: "职位库", href: "/jobs", icon: BriefcaseBusiness },
  { label: "校招专区", href: "/campus", icon: GraduationCap },
  { label: "实习专区", href: "/internships", icon: Sparkles },
  { label: "社招专区", href: "/social", icon: UserRoundSearch },
  { label: "经验分享", href: "/experiences", icon: MessagesSquare },
  { label: "我的投递", href: "/applications", icon: Sparkles },
  { label: "后台管理", href: "/admin", icon: Settings },
  { label: "登录/注册", href: "/auth", icon: LogIn },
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
