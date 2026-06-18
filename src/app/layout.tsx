import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AuthGate } from "@/components/auth-gate";
import { getSessionUserId } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Autumn",
  description: "大学生秋招情报、岗位推荐、经验分享与投递管理平台",
  icons: {
    icon: "/favicon.svg"
  }
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const currentUser = await getLayoutUser();

  return (
    <html lang="zh-CN">
      <body>
        <AuthGate currentUser={currentUser} />
        <main>{children}</main>
      </body>
    </html>
  );
}

async function getLayoutUser() {
  const cookieHeader = (await cookies()).toString();
  const userId = getSessionUserId(new Request("http://student-autumn.local", { headers: { cookie: cookieHeader } }));
  if (!userId) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      phone: true,
      nickname: true,
      school: true,
      major: true,
      isAdmin: true
    }
  });
}
