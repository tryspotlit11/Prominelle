import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureAuditSite, listAuditSites, queueAuditRun } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { clientId, domain } = body;

  if (!clientId || !domain) {
    return NextResponse.json(
      { error: "clientId and domain are required" },
      { status: 400 },
    );
  }

  const site = await ensureAuditSite(clientId, user.id, domain);
  if (!site) {
    return NextResponse.json(
      { error: "Could not create audit site" },
      { status: 500 },
    );
  }

  const runId = await queueAuditRun(site.id, "manual");

  return NextResponse.json({ site, runId });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sites = await listAuditSites(user.id);
  return NextResponse.json({ sites });
}
