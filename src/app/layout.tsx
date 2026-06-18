import type { Metadata } from "next";
import { AuthGate } from "@/components/auth-gate";
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Autumn",
  description: "大学生秋招情报、岗位推荐、经验分享与投递管理平台",
  icons: {
    icon: "/favicon.svg"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <AuthGate />
        <main>{children}</main>
      </body>
    </html>
  );
}
