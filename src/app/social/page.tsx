import { RecruitmentSectionPage } from "@/components/recruitment-section-page";

export const dynamic = "force-dynamic";

export default function SocialPage() {
  return (
    <RecruitmentSectionPage
      title="社招专区"
      description="第一阶段只覆盖 0-3 年职场新人，聚合初级岗位、转岗机会、内推入口和适合第一份正式工作的职位。"
      recruitmentTypes={["SOCIAL", "REFERRAL"]}
      targetAudiences={["JUNIOR_PROFESSIONAL", "ANY"]}
      experienceLevels={["ZERO_TO_ONE", "ONE_TO_THREE"]}
      highlights={["0-1 年经验", "1-3 年经验", "初级岗位", "助理岗位", "专员岗位", "跳槽", "转岗", "内推"]}
    />
  );
}
