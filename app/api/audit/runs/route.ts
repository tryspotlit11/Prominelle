import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getAuditRun, getRunChecks } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const runId = req.nextUrl.searchParams.get("id");
  if (!runId) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  const run = await getAuditRun(runId);
  if (!run) {
    return NextResponse.json({ error: "Run not found" }, { status: 404 });
  }

  const { checks } = await getRunChecks(runId);

  return NextResponse.json({ run, checks });
}
