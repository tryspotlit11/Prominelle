import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listClients } from "@/lib/clients";
import {
  ensureAuditSite,
  queueAuditRun,
  executeSiteAudit,
  getAuditSiteByDomain,
  getLatestRun,
  siteCheckState,
} from "@/lib/audit";

export const maxDuration = 300;

/* Run the site check for one of the user's own brands. Body: { domain,
   auto? }. auto = the page opened with nothing fresh: skip when a fresh
   or running check already exists. Without auto ("Check again") it always
   runs. */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { domain?: string; auto?: boolean };
  const domain = typeof body.domain === "string" ? body.domain.trim().toLowerCase() : "";
  if (!domain) {
    return NextResponse.json({ error: "domain required" }, { status: 400 });
  }

  /* Only a brand this account owns. */
  let site = await getAuditSiteByDomain(user.id, domain);
  if (!site) {
    const client = (await listClients(user.id)).find((c) => c.domain === domain);
    if (client) site = await ensureAuditSite(client.id, user.id, domain);
  }
  if (!site) {
    return NextResponse.json({ error: "Add this brand in Brands first." }, { status: 404 });
  }

  if (body.auto) {
    const state = siteCheckState(await getLatestRun(site.id));
    if (state !== "stale") return NextResponse.json({ status: state === "running" ? "running" : "fresh" });
  }

  const runId = await queueAuditRun(site.id, body.auto ? "scan" : "manual");
  if (!runId) {
    return NextResponse.json({ error: "Could not start the check" }, { status: 500 });
  }

  try {
    const result = await executeSiteAudit(site.id, runId);
    return NextResponse.json({ runId: result.runId, status: "done", scoreAccess: result.scoreAccess });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Check failed";
    return NextResponse.json({ runId, status: "error", error: message }, { status: 500 });
  }
}
