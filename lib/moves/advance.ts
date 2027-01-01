/* ── The daily cron's moves pass ──────────────────────────────────────
   Runs after the rescan passes in /api/cron/rescan (never waits on
   ChatGPT, plain DB reads and a few page fetches):
     1. sync the moves of brands scanned in the last 2 days (new data →
        new moves, retired moves, fresh receipts and verdicts)
     2. re-check the step of moves being measured whose check failed or
        is 3+ days old (did the page add you yet?)
     3. on Mondays, email each tracked brand's owner this week's moves and
        the latest receipts, once per ISO week
   Autopilot (12 Dec): the safe jobs a team would do every week, so the
   founder only decides and ships:
     · pre-write the drafts of this week's picks and quick wins
     · a weekly Facts check per brand (tracked answers vs your site)
     · a drop alert email when the newest scan names you a lot less
   Never: send, publish or post anything for the founder.
   Bounded so it fits beside the rescans in the 300 s budget. */

import { Resend } from "resend";
import { listClients, type Client } from "@/lib/clients";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteOrigin } from "@/lib/site-url";
import { applyCheck, prewriteDrafts } from "./actions";
import { runFactsCheck } from "./facts-check";
import { isoWeek, loadBrandContext, syncMoves } from "./sync";
import { listPieces } from "@/lib/content/store";
import { waitingCount, waitingItems } from "./waiting";
import { getFacts, listMoves, listOpenMoves, saveFacts, setEmailWeek } from "./store";
import { QUICK_MIN, TYPE_LABEL, VERDICT_LABEL, awaitingListing, type Move } from "./types";
import type { ReportModel } from "@/lib/report-metrics";

const MAX_SYNC = 15;
const MAX_CHECKS = 20;
/* each is one AI call: kept small so the cron stays inside 300 s */
const MAX_FACT_CHECKS = 2;
const MAX_DRAFTS = 8;
const hasAI = () => Boolean(process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY || process.env.GITHUB_MODELS_TOKEN);
const DAY = 86_400_000;

let resend: Resend | null = null;

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

export function buildMovesEmail(brand: string, picks: Move[], receipts: Move[], url: string, waiting = 0): string {
  const row = (m: Move) =>
    `<li style="margin:0 0 14px"><span style="color:#888;font-size:11px">${esc(TYPE_LABEL[m.type])} · ~${m.effortMin} min</span><br><span style="color:#fff;font-size:15px">${esc(m.title)}</span><br><span style="color:#999;font-size:13px">${esc(m.why)}</span></li>`;
  const rec = (m: Move) =>
    `<li style="margin:0 0 8px;color:#ccc;font-size:13px">${esc(m.title)}: <b style="color:${m.verdict === "worked" ? "#4fd1a5" : "#ddd"}">${esc(m.verdict ? (m.type === "cited_page" && !m.bet ? "Not listed" : VERDICT_LABEL[m.verdict]) : awaitingListing(m) ? "Pitched, not listed yet" : "Measuring")}</b>${m.result && m.result.fact === undefined ? ` (named in ${m.result.after.named} of ${m.result.after.runs} answers since, ${m.result.before.named} of ${m.result.before.runs} before)` : ""}</li>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#0a0a0a">
<div style="background:#111;border:1px solid #222;border-radius:12px;padding:32px">
<p style="color:#888;font-size:11px;letter-spacing:0.08em;margin:0 0 12px">PROMINELLE · WHAT TO DO NEXT</p>
<h1 style="font-size:20px;margin:0 0 20px;color:#fff">What to do next to get ${esc(brand)} named by AI</h1>
${waiting > 0 ? `<p style="color:#ecd08c;font-size:14px;margin:0 0 18px">${waiting} ${waiting === 1 ? "thing is" : "things are"} finished and waiting for you. <a href="${url}#waiting" style="color:#ecd08c">Review</a></p>` : ""}
<ul style="padding:0;list-style:none;margin:0">${picks.map(row).join("")}</ul>
${receipts.length ? `<h2 style="font-size:14px;color:#fff;margin:24px 0 10px">Receipts</h2><ul style="padding-left:18px;margin:0">${receipts.map(rec).join("")}</ul>` : ""}
<a href="${url}" style="display:inline-block;margin-top:24px;background:#fff;color:#000;text-decoration:none;padding:10px 22px;border-radius:8px;font-size:14px;font-weight:600">Open Recommendations</a>
<p style="color:#555;font-size:12px;margin:22px 0 0">Each one comes with a ready draft. Nothing is sent or published until you approve it. "Earned" means ChatGPT named you clearly more often for those questions; we record what changed, we don't claim the change caused it.</p>
</div></body></html>`;
}

async function emailOf(ownerId: string): Promise<string | null> {
  const { data } = await createAdminClient().from("profiles").select("email").eq("id", ownerId).maybeSingle();
  return (data?.email as string) || null;
}

/** The newest scan vs the one before: named in fewer answers by 15+ points. */
export function dropOf(model: ReportModel): { before: number; after: number; lost: string[]; scanId: string } | null {
  const t = model.timeline;
  if (t.length < 2) return null;
  const [a, b] = [t[t.length - 2], t[t.length - 1]];
  if (a.you.answers < 3 || b.you.answers < 3) return null;
  const before = Math.round((a.you.mentions / a.you.answers) * 100);
  const after = Math.round((b.you.mentions / b.you.answers) * 100);
  if (before < 20 || before - after < 15) return null;
  const namedIn = (scanId: string) => new Set(model.runs.filter((r) => r.scanId === scanId && r.youNamed).map((r) => r.key));
  const was = namedIn(a.scanId);
  const now = namedIn(b.scanId);
  const lost = [...was].filter((k) => !now.has(k)).map((k) => model.runs.find((r) => r.key === k)?.question ?? k).slice(0, 5);
  return { before, after, lost, scanId: b.scanId };
}

function buildDropEmail(brand: string, d: NonNullable<ReturnType<typeof dropOf>>, url: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#0a0a0a">
<div style="background:#111;border:1px solid #222;border-radius:12px;padding:32px">
<p style="color:#888;font-size:11px;letter-spacing:0.08em;margin:0 0 12px">PROMINELLE · DROP ALERT</p>
<h1 style="font-size:20px;margin:0 0 12px;color:#fff">ChatGPT names ${esc(brand)} less this week</h1>
<p style="color:#ccc;font-size:14px;margin:0 0 16px">Named in ${d.before}% of answers in the last scan, ${d.after}% in the newest.</p>
${d.lost.length ? `<p style="color:#888;font-size:12px;margin:0 0 6px">Questions where you dropped out</p><ul style="padding-left:18px;margin:0;color:#ddd;font-size:13px">${d.lost.map((q) => `<li style="margin:0 0 6px">${esc(q)}</li>`).join("")}</ul>` : ""}
<a href="${url}" style="display:inline-block;margin-top:22px;background:#fff;color:#000;text-decoration:none;padding:10px 22px;border-radius:8px;font-size:14px;font-weight:600">See who replaced you</a>
<p style="color:#555;font-size:12px;margin:22px 0 0">One scan can be noise: ChatGPT's answers vary. If the next scan is low too, Recommendations will have fixes for these questions.</p>
</div></body></html>`;
}

export async function advanceMoves(now = Date.now()): Promise<{ synced: number; checked: number; emailed: number; drafts: number; factChecks: number; alerts: number }> {
  const db = createAdminClient();
  let synced = 0;
  let checked = 0;
  let emailed = 0;
  let drafts = 0;
  let factChecks = 0;
  let alerts = 0;
  const week = isoWeek(new Date(now));

  /* 1 · sync brands with fresh scans */
  const since = new Date(now - 2 * DAY).toISOString();
  const { data: recent } = await db.from("scans").select("user_id, domain").gte("created_at", since).not("user_id", "is", null).limit(200);
  const pairs = [...new Map((recent ?? []).map((r) => [`${r.user_id}|${r.domain}`, { owner: r.user_id as string, domain: r.domain as string }])).values()].slice(0, MAX_SYNC);
  const clientCache = new Map<string, Client[]>();
  const clientsOf = async (owner: string) => {
    if (!clientCache.has(owner)) clientCache.set(owner, await listClients(owner).catch(() => []));
    return clientCache.get(owner)!;
  };
  for (const p of pairs) {
    const client = (await clientsOf(p.owner)).find((c) => c.domain === p.domain);
    if (!client) continue;
    try {
      const ctx = await loadBrandContext(p.owner, client);
      if (!ctx) continue;
      let facts = ctx.facts;

      /* autopilot · weekly Facts check (tracked answers only: no new ChatGPT cost) */
      const last = facts.check ? Date.parse(facts.check.checkedAt) : 0;
      if (factChecks < MAX_FACT_CHECKS && now - last > 7 * DAY && hasAI()) {
        try {
          const check = await runFactsCheck(p.owner, client, ctx.model, facts);
          facts = { ...facts, check };
          factChecks += 1;
        } catch (err) {
          console.error(`[moves] facts ${p.domain}:`, err);
        }
      }

      const moves = await syncMoves(p.owner, client, { ...ctx, facts });
      synced += 1;

      /* autopilot · drafts ready before the founder opens the move */
      if (drafts < MAX_DRAFTS) {
        const ready = moves.filter((m) => m.pickedWeek === week || (m.status === "new" && m.effortMin <= QUICK_MIN));
        drafts += await prewriteDrafts(ready, Math.min(3, MAX_DRAFTS - drafts)).catch(() => 0);
      }

      /* autopilot · drop alert, once per scan */
      const drop = dropOf(ctx.model);
      if (drop && client.id && facts.alertScan !== drop.scanId && process.env.RESEND_API_KEY) {
        const to = await emailOf(p.owner);
        if (to) {
          const brand = client.brand?.brandName || client.brandName || client.displayName || client.domain;
          try {
            resend ??= new Resend(process.env.RESEND_API_KEY);
            await resend.emails.send({
              from: "Prominelle <hello@prominelle.com>",
              to,
              subject: `${brand}: ChatGPT names you less (${drop.before}% → ${drop.after}%)`,
              html: buildDropEmail(brand, drop, `${siteOrigin()}/app/prompts`),
            });
            const fresh = (await getFacts(p.owner, client.id).catch(() => null)) ?? facts;
            await saveFacts(p.owner, client.id, { ...fresh, alertScan: drop.scanId });
            alerts += 1;
          } catch (err) {
            console.error(`[moves] alert ${p.domain}:`, err);
          }
        }
      }
    } catch (err) {
      console.error(`[moves] sync ${p.domain}:`, err);
    }
  }

  /* 2 · step checks */
  const open = (await listOpenMoves()).filter(
    (m) => m.status === "measuring" && (!m.check || (!m.check.ok && now - Date.parse(m.check.checkedAt) > DAY) || now - Date.parse(m.check.checkedAt) > 3 * DAY),
  );
  for (const m of open.slice(0, MAX_CHECKS)) {
    try {
      const client = (await clientsOf(m.ownerId)).find((c) => c.domain === m.domain);
      const brand = client?.brand?.brandName || client?.brandName || client?.displayName || m.domain;
      await applyCheck(m, brand);
      checked += 1;
    } catch (err) {
      console.error(`[moves] check ${m.id}:`, err);
    }
  }

  /* 3 · Monday email */
  if (new Date(now).getUTCDay() === 1 && process.env.RESEND_API_KEY) {
    const { data: tracked } = await db
      .from("clients")
      .select("id, owner_id, domain, brand_name, display_name, moves_email_week")
      .eq("tracking_enabled", true)
      .eq("status", "active")
      .limit(100);
    let mondaySyncs = 0;
    for (const c of tracked ?? []) {
      if (c.moves_email_week === week) continue;
      let { data: rows } = await db.from("moves").select("*").eq("owner_id", c.owner_id).eq("domain", c.domain).limit(100);
      /* no scan since last week: pick this week's moves now */
      if (!(rows ?? []).some((r) => r.picked_week === week) && mondaySyncs < MAX_SYNC) {
        const client = (await clientsOf(c.owner_id as string)).find((x) => x.domain === c.domain);
        if (client) {
          mondaySyncs += 1;
          await syncMoves(client.ownerId, client).catch((err) => console.error(`[moves] monday sync ${c.domain}:`, err));
          ({ data: rows } = await db.from("moves").select("*").eq("owner_id", c.owner_id).eq("domain", c.domain).limit(100));
        }
      }
      const all = (rows ?? []) as Record<string, unknown>[];
      const picks = all.filter((r) => r.picked_week === week && (r.status === "new" || r.status === "in_progress"));
      if (picks.length === 0) continue;
      const to = await emailOf(c.owner_id as string);
      if (!to) continue;
      const asMove = (r: Record<string, unknown>) =>
        ({ type: r.type, status: r.status, bet: r.bet, title: r.title, why: r.why, effortMin: r.effort_min, verdict: r.verdict, result: r.result }) as unknown as Move;
      const receipts = all.filter((r) => r.status === "measuring" || (r.status === "done" && r.measured_at && now - Date.parse(String(r.measured_at)) < 8 * DAY));
      const brand = (c.brand_name as string) || (c.display_name as string) || (c.domain as string);
      const waiting = await Promise.all([listMoves(c.owner_id as string, c.domain as string), listPieces(c.owner_id as string, c.domain as string)])
        .then(([m, p]) => waitingCount(waitingItems(m, p, now)))
        .catch(() => 0);
      try {
        resend ??= new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: "Prominelle <hello@prominelle.com>",
          to,
          subject: waiting > 0 ? `${brand}: ${waiting} ${waiting === 1 ? "thing" : "things"} waiting for you` : `${brand}: what to do next`,
          html: buildMovesEmail(brand, picks.map(asMove), receipts.slice(0, 5).map(asMove), `${siteOrigin()}/app/moves`, waiting),
        });
        await setEmailWeek(c.id as string, week);
        emailed += 1;
      } catch (err) {
        console.error(`[moves] email ${c.domain}:`, err);
      }
    }
  }

  return { synced, checked, emailed, drafts, factChecks, alerts };
}
