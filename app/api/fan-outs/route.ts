import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureAuditSite, getAuditSiteByDomain } from "@/lib/audit";
import { listClients } from "@/lib/clients";
import { MAX_FANOUT_PROMPTS, runPromptFanOuts } from "@/lib/fan-outs";
import { listDashboardScans } from "@/lib/store";

export const maxDuration = 120;

/* Predict the searches behind every tracked prompt of one brand, and check
   them against the brand's own pages. Body: { domain }. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { domain?: string };
  const domain = typeof body.domain === "string" ? body.domain.trim().toLowerCase() : "";
  if (!domain) return NextResponse.json({ error: "domain is required" }, { status: 400 });

  /* Only a brand this account tracks, and only its own prompts. */
  const scans = (await listDashboardScans()).filter((s) => s.domain === domain);
  if (scans.length === 0) return NextResponse.json({ error: "No scan of this brand yet." }, { status: 404 });

  const seen = new Set<string>();
  const questions: string[] = [];
  for (const q of scans[0].questions) {
    const k = q.question.trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    questions.push(q.question);
  }

  let site = await getAuditSiteByDomain(user.id, domain);
  if (!site) {
    const client = (await listClients(user.id)).find((c) => c.domain === domain);
    if (client) site = await ensureAuditSite(client.id, user.id, domain);
  }
  if (!site) return NextResponse.json({ error: "Add this brand in Brands first." }, { status: 400 });

  try {
    const count = await runPromptFanOuts(site.id, domain, questions.slice(0, MAX_FANOUT_PROMPTS));
    return NextResponse.json({ ok: true, prompts: count });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Prediction failed" }, { status: 500 });
  }
}
