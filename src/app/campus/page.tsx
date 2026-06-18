import { RecruitmentSectionPage } from "@/components/recruitment-section-page";

export const dynamic = "force-dynamic";

export default function CampusPage() {
  return (
    <RecruitmentSectionPage
      title="校招专区"
      description="集中查看面向在校生和应届生的校招、秋招、春招、提前批和补录信息。秋招和春招仍然作为重点栏目保留。"
      recruitmentTypes={["CAMPUS", "AUTUMN", "SPRING", "SUPPLEMENTARY"]}
      targetAudiences={["STUDENT", "FRESH_GRADUATE", "ANY"]}
      highlights={["秋招", "春招", "暑期实习", "提前批", "补录", "宣讲会", "双选会", "校招日历"]}
    />
  );
}
