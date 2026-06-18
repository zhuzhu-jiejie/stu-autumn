import { NextRequest, NextResponse } from "next/server";
import { getRequestId, jsonError, withRequestIdHeaders } from "@/lib/api-response";
import { demoUserProfile } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";
import { scoreJobForUser } from "@/lib/recommendation";

export async function GET(request: NextRequest) {
  const requestId = getRequestId(request);
  try {
    const jobs = await prisma.job.findMany({
      include: {
        company: {
          select: { industry: true, name: true }
        }
      },
      take: 20
    });

    const recommendations = jobs.map((job) => ({
      jobId: job.id,
      title: job.title,
      company: job.company.name,
      score: scoreJobForUser({
        user: {
          major: demoUserProfile.major,
          degree: demoUserProfile.degree,
          targetIndustries: demoUserProfile.targetIndustries,
          targetCities: demoUserProfile.targetCities,
          skills: demoUserProfile.skills,
          identityType: "FRESH_GRADUATE",
          workYears: 0,
          targetRecruitmentTypes: ["AUTUMN", "SPRING", "INTERNSHIP"],
          preferredWorkModes: ["FULL_TIME", "HYBRID", "INTERNSHIP"]
        },
        job: {
          status: job.status,
          industry: job.company.industry,
          cities: job.cities,
          degreeRequirement: job.degreeRequirement,
          majorRequirements: job.majorRequirements,
          skillKeywords: job.skillKeywords,
          recruitmentType: job.recruitmentType,
          targetAudience: job.targetAudience,
          experienceLevel: job.experienceLevel,
          workMode: job.workMode,
          availableStartDate: job.availableStartDate,
          deadline: job.deadline
        }
      }).score
    }));

    return NextResponse.json({ recommendations, requestId }, { headers: withRequestIdHeaders(requestId) });
  } catch (error) {
    return jsonError(error, { status: 500, requestId });
  }
}
