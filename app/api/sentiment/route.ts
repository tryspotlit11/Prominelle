import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { analyzeSentiment } from "@/lib/sentiment";
import { listDashboardScans } from "@/lib/store";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 120;

/* Backfill: analyse sentiment for a brand's recent scans that were saved
   before sentiment existed (new scans get it at scan time). Only the
   caller's own scans; only answers that name the brand and lack it.
   Body: { domain }. */
const MAX_SCANS = 6;

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { domain?: string };
  const domain = typeof body.domain === "string" ? body.domain.trim().toLowerCase() : "";
  if (!domain) return NextResponse.json({ error: "domain is required" }, { status: 400 });

  const scans = (await listDashboardScans()).filter((s) => s.domain === domain).slice(0, MAX_SCANS);
  if (scans.length === 0) return NextResponse.json({ error: "No scan of this brand yet." }, { status: 404 });

  const admin = createAdminClient();
  let analysed = 0;
  for (const scan of scans) {
    const brand = scan.businessName || scan.domain;
    const todo = scan.questions
      .map((q, i) => ({ key: String(i), text: q.text, q }))
      .filter((x) => x.q.mentioned && x.text && !x.q.sentiment);
    if (todo.length === 0) continue;

    const found = await analyzeSentiment(brand, scan.competitors, todo);
    if (found.size === 0) continue;
    const questions = scan.questions.map((q, i) => (found.has(String(i)) ? { ...q, sentiment: found.get(String(i)) } : q));
    const { error } = await admin.from("scans").update({ questions }).eq("id", scan.id).eq("user_id", user.id);
    if (!error) analysed += found.size;
  }

  return NextResponse.json({ ok: true, analysed });
}
