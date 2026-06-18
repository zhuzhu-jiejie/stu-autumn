import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BriefcaseBusiness, GraduationCap, Mail, MapPin, Settings, UserCircle } from "lucide-react";
import { getSessionUserId } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const copy = {
  fallbackContact: "\u672a\u7ed1\u5b9a\u8054\u7cfb\u65b9\u5f0f",
  editProfile: "\u7f16\u8f91\u8d44\u6599\u4e0e\u5934\u50cf",
  basicInfo: "\u57fa\u672c\u4fe1\u606f",
  school: "\u5b66\u6821",
  degree: "\u5b66\u5386",
  grade: "\u5e74\u7ea7",
  graduationYear: "\u6bd5\u4e1a\u5e74\u4efd",
  jobProfile: "\u6c42\u804c\u753b\u50cf",
  major: "\u4e13\u4e1a",
  targetCities: "\u610f\u5411\u57ce\u5e02",
  targetIndustries: "\u610f\u5411\u884c\u4e1a",
  skills: "\u6280\u80fd\u6807\u7b7e",
  accountSecurity: "\u8d26\u53f7\u5b89\u5168",
  accountSecurityNote: "\u5f53\u524d\u4f7f\u7528\u9a8c\u8bc1\u7801\u767b\u5f55\u3002\u540e\u7eed\u53ef\u4ee5\u5728\u8fd9\u91cc\u8865\u5145\u5934\u50cf\u4e0a\u4f20\u3001\u90ae\u7bb1/\u624b\u673a\u53f7\u6362\u7ed1\u3001\u5bc6\u7801\u4fee\u6539\u548c\u7b2c\u4e09\u65b9\u767b\u5f55\u7ba1\u7406\u3002",
  quickLinks: "\u5feb\u6377\u5165\u53e3",
  jobs: "\u5c97\u4f4d\u5e93",
  applications: "\u6211\u7684\u6295\u9012",
  empty: "\u672a\u586b\u5199"
};

export default async function ProfilePage() {
  const cookieHeader = (await cookies()).toString();
  const userId = getSessionUserId(new Request("http://student-autumn.local", { headers: { cookie: cookieHeader } }));
  if (!userId) {
    redirect("/auth");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      phone: true,
      nickname: true,
      school: true,
      degree: true,
      grade: true,
      major: true,
      graduationYear: true,
      targetIndustries: true,
      targetCities: true,
      skills: true
    }
  });

  if (!user) {
    redirect("/auth");
  }

  const contact = user.email ?? user.phone ?? copy.fallbackContact;

  return (
    <div className="page-shell profile-shell">
      <section className="profile-hero">
        <div className="profile-avatar-large" aria-hidden="true">
          {user.nickname.slice(0, 1).toUpperCase()}
        </div>
        <div>
          <p className="eyebrow">Profile</p>
          <h1>{user.nickname}</h1>
          <p>{contact}</p>
          <Link className="link-button" href={`/onboarding/profile?userId=${encodeURIComponent(user.id)}`}>
            <Settings aria-hidden="true" size={16} />
            {copy.editProfile}
          </Link>
        </div>
      </section>

      <section className="profile-grid">
        <article className="panel profile-panel">
          <UserCircle aria-hidden="true" size={20} />
          <h2>{copy.basicInfo}</h2>
          <dl>
            <div><dt>{copy.school}</dt><dd>{user.school ?? copy.empty}</dd></div>
            <div><dt>{copy.degree}</dt><dd>{user.degree ?? copy.empty}</dd></div>
            <div><dt>{copy.grade}</dt><dd>{user.grade ?? copy.empty}</dd></div>
            <div><dt>{copy.graduationYear}</dt><dd>{user.graduationYear ?? copy.empty}</dd></div>
          </dl>
        </article>

        <article className="panel profile-panel">
          <GraduationCap aria-hidden="true" size={20} />
          <h2>{copy.jobProfile}</h2>
          <dl>
            <div><dt>{copy.major}</dt><dd>{user.major ?? copy.empty}</dd></div>
            <div><dt>{copy.targetCities}</dt><dd>{formatTags(user.targetCities)}</dd></div>
            <div><dt>{copy.targetIndustries}</dt><dd>{formatTags(user.targetIndustries)}</dd></div>
            <div><dt>{copy.skills}</dt><dd>{formatTags(user.skills)}</dd></div>
          </dl>
        </article>

        <article className="panel profile-panel">
          <Mail aria-hidden="true" size={20} />
          <h2>{copy.accountSecurity}</h2>
          <p>{copy.accountSecurityNote}</p>
        </article>

        <article className="panel profile-panel">
          <BriefcaseBusiness aria-hidden="true" size={20} />
          <h2>{copy.quickLinks}</h2>
          <div className="profile-links">
            <Link href="/jobs"><MapPin aria-hidden="true" size={15} />{copy.jobs}</Link>
            <Link href="/applications"><BriefcaseBusiness aria-hidden="true" size={15} />{copy.applications}</Link>
          </div>
        </article>
      </section>
    </div>
  );
}

function formatTags(tags: string[]) {
  return tags.length > 0 ? tags.join(" / ") : copy.empty;
}
