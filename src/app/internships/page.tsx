import { RecruitmentSectionPage } from "@/components/recruitment-section-page";

export const dynamic = "force-dynamic";

export default function InternshipsPage() {
  return (
    <RecruitmentSectionPage
      title="实习专区"
      description="面向在校生、实习生和准备求职的低年级学生，聚合日常实习、暑期实习、远程实习和可转正机会。"
      recruitmentTypes={["INTERNSHIP"]}
      targetAudiences={["STUDENT", "INTERN", "ANY"]}
      highlights={["日常实习", "暑期实习", "可转正", "每周出勤", "到岗时间", "远程/混合/现场"]}
    />
  );
}
