import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  ensureAuditSite,
  queueAuditRun,
  executeSiteAudit,
  getAuditSiteByDomain,
} from "@/lib/audit";

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { siteId, domain, clientId } = body;

  let targetSiteId = siteId;

  if (!targetSiteId && domain) {
    let site = await getAuditSiteByDomain(user.id, domain);
    if (!site && clientId) {
      site = await ensureAuditSite(clientId, user.id, domain);
    }
    if (site) targetSiteId = site.id;
  }

  if (!targetSiteId) {
    return NextResponse.json(
      { error: "siteId or domain required" },
      { status: 400 },
    );
  }

  const runId = await queueAuditRun(targetSiteId, "manual");
  if (!runId) {
    return NextResponse.json(
      { error: "Could not create audit run" },
      { status: 500 },
    );
  }

  try {
    const result = await executeSiteAudit(targetSiteId, runId);
    return NextResponse.json({
      runId: result.runId,
      status: "done",
      scoreAccess: result.scoreAccess,
      pagesTotal: result.pagesTotal,
      pagesDone: result.pagesDone,
      siteChecks: result.siteChecks,
      botMatrix: result.botMatrix,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Audit failed";
    return NextResponse.json(
      { runId, status: "error", error: message },
      { status: 500 },
    );
  }
}
