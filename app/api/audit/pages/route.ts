import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getRunPages, getPageChecks } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const runId = req.nextUrl.searchParams.get("runId");
  const pageId = req.nextUrl.searchParams.get("pageId");

  if (pageId) {
    const { accessChecks, contentChecks } = await getPageChecks(pageId);
    return NextResponse.json({ accessChecks, contentChecks });
  }

  if (!runId) {
    return NextResponse.json({ error: "runId required" }, { status: 400 });
  }

  const pages = await getRunPages(runId);
  return NextResponse.json({ pages });
}
