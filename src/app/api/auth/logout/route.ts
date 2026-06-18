import { NextRequest } from "next/server";
import { getRequestId, redirectUrlFromRequest, redirectWithRequestId } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  const requestId = getRequestId(request);
  const response = redirectWithRequestId(redirectUrlFromRequest(request, "/"), { requestId });
  response.headers.append("Set-Cookie", "student_autumn_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
  return response;
}
