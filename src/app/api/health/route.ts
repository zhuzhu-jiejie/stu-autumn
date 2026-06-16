import { NextResponse } from "next/server";
import { checkApplicationHealth } from "@/lib/health";
import { securityHeaders } from "@/lib/security";

export async function GET() {
  return NextResponse.json(await checkApplicationHealth(), { headers: securityHeaders });
}
