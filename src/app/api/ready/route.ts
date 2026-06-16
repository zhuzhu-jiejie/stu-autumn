import { NextResponse } from "next/server";
import { checkDatabaseReadiness } from "@/lib/health";
import { securityHeaders } from "@/lib/security";

export async function GET() {
  const readiness = await checkDatabaseReadiness();
  return NextResponse.json(readiness, {
    status: readiness.status === "ok" ? 200 : 503,
    headers: securityHeaders
  });
}
