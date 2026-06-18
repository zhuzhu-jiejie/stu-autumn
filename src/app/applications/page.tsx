import { ClipboardList } from "lucide-react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApplicationBoard } from "@/components/application-board";
import { getSessionUserId } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage() {
  const cookieHeader = (await cookies()).toString();
  const userId = getSessionUserId(new Request("http://student-autumn.local", { headers: { cookie: cookieHeader } }));
  if (!userId) {
    redirect("/auth");
  }

  const records = await prisma.applicationRecord.findMany({
    where: { userId },
    include: {
      company: { select: { name: true, status: true } },
      job: { select: { title: true, deadline: true } }
    },
    orderBy: [{ reminderAt: "asc" }, { updatedAt: "desc" }]
  });

  return (
    <div className="page-shell wide-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Applications</p>
          <h1>我的投递</h1>
          <p>按状态管理收藏、准备、笔试、面试和 Offer。状态更新只作用于当前用户自己的投递记录。</p>
        </div>
        <div className="heading-stat">
          <ClipboardList aria-hidden="true" size={22} />
          <strong>{records.length}</strong>
          <span>条投递记录</span>
        </div>
      </section>

      <ApplicationBoard records={records} />
    </div>
  );
}
