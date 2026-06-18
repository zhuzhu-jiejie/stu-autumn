import { redirect } from "next/navigation";
import { OnboardingProfileForm } from "@/components/onboarding-profile-form";

const copy = {
  newAccount: "New account",
  personalization: "Personalization",
  title: "\u5b8c\u5584\u4e2a\u4eba\u753b\u50cf",
  intro: "\u5148\u8865\u5165\u51e0\u9879\u4f1a\u76f4\u63a5\u5f71\u54cd\u63a8\u8350\u8d28\u91cf\u7684\u4fe1\u606f\u3002\u5bc6\u7801\u53ef\u4ee5\u73b0\u5728\u8bbe\u7f6e\uff0c\u4e5f\u53ef\u4ee5\u4e4b\u540e\u518d\u8865\u3002"
};

export default async function ProfileOnboardingPage({ searchParams }: { searchParams: Promise<{ userId?: string; new?: string }> }) {
  const { userId, new: isNewUser } = await searchParams;

  if (!userId) {
    redirect("/auth#continue");
  }

  return (
    <div className="page-shell onboarding-shell">
      <section className="page-heading onboarding-heading">
        <div>
          <p className="eyebrow">{isNewUser ? copy.newAccount : copy.personalization}</p>
          <h1>{copy.title}</h1>
          <p>{copy.intro}</p>
        </div>
      </section>

      <OnboardingProfileForm userId={userId} />
    </div>
  );
}
