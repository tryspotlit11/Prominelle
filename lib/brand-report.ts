/* ── Brand report ────────────────────────────────────────────────────────
   The one loader behind every Brand report page (Overview, Prompts,
   Citations, Competitors). Loads, then hands off to lib/report-metrics.ts.

   A report is always about ONE brand — Otterly and Trakkr both scope every
   report page to a single brand, because mixing brands turns numbers into
   noise ("12 of 40 answers name you" — which "you"?).

   · A brand is selected in the switcher → that brand.
   · Nothing selected → the most recently scanned brand; the switcher
     shows that brand too (lib/focus-brand.ts), so the user is never misled.
   ───────────────────────────────────────────────────────────────────── */

import { getCurrentUser } from "@/lib/auth";
import { listClientsShared } from "@/lib/clients";
import { nextRescanDate } from "@/lib/rescan";
import { getPlanId } from "@/lib/entitlements";
import { canAccess } from "@/lib/plans";
import { getScanRepeatStats, listDashboardScans, type AnswerEngine, type DashboardScanSummary } from "@/lib/store";
import { buildReport, parseFilters, type ReportModel } from "@/lib/report-metrics";
import type { RepeatStats } from "@/lib/variants";
import type { TrackedRival } from "@/lib/scan-setup";

/* How fresh the report is (RadarKit's "Next update" pill): when the brand
   was last checked, and when weekly tracking checks it next. */
export interface Freshness {
  lastChecked: string;
  tracking: boolean;
  /** ISO date of the next weekly check, null when tracking is off or due now. */
  nextCheck: string | null;
  /** Says this instead of "Checked … ago" (the public /demo, whose scans are fixed). */
  note?: string;
}

export interface BrandReport {
  model: ReportModel;
  /** Every saved scan of this brand, newest first (ignores filters). */
  history: DashboardScanSummary[];
  latestId: string;
  category: string;
  /** Same question asked several times in the latest scan, by question key. */
  repeat: Record<string, RepeatStats>;
  focusedFromAll: boolean;
  brandCount: number;
  freshness: Freshness;
  /** The brand row: its id and stored competitor list (Competitors → Manage). */
  client: { id: string; competitors: TrackedRival[] } | null;
  /** Which AI and country this report shows, and what else there is
      (absent on the sample and share pages: ChatGPT only). */
  aiView?: AiView;
}

export const AI_LABEL: Record<AnswerEngine, string> = {
  chatgpt: "ChatGPT",
  google_ai_mode: "Google AI Mode",
  gemini: "Gemini",
};
const AI_ORDER: AnswerEngine[] = ["chatgpt", "google_ai_mode", "gemini"];

export interface AiView {
  engine: AnswerEngine;
  /** lowercase ISO-2 or "global" */
  country: string;
  mainCountry: string;
  /** every AI, with its visibility in the latest scan (null = not asked yet) */
  engines: { engine: AnswerEngine; label: string; score: number | null }[];
  /** main country first */
  countries: string[];
  /** the chosen AI/country has no answers yet: the report shows ChatGPT */
  missing: boolean;
}

/* The main fields of a scan are ChatGPT in the brand's main country. The
   other AIs and countries live in scan.views (migration 029), each with
   the same questions; showing one = swapping its answers in, so every
   page and number of the report works the same for every AI. */
function mainCountryOf(s: DashboardScanSummary): string | null {
  return s.views?.find((v) => v.engine !== "chatgpt")?.country ?? null;
}

export function chooseView(history: DashboardScanSummary[], params?: Params): { history: DashboardScanSummary[]; view: AiView } {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const latest = history[0];
  const main = history.map(mainCountryOf).find((c): c is string => Boolean(c)) ?? "global";
  const wantAi = one(params?.ai);
  const engine: AnswerEngine = AI_ORDER.includes(wantAi as AnswerEngine) ? (wantAi as AnswerEngine) : "chatgpt";
  const wantCountry = (one(params?.country) || "").toLowerCase();
  const countries = [main, ...new Set(history.flatMap((s) => (s.views ?? []).map((v) => v.country)).values())].filter(
    (c, i, all) => all.indexOf(c) === i,
  );
  const country = countries.includes(wantCountry) ? wantCountry : main;

  const pick = (s: DashboardScanSummary): DashboardScanSummary | null => {
    if (engine === "chatgpt" && country === main) return s;
    const v = s.views?.find((x) => x.engine === engine && x.country === country);
    return v ? { ...s, questions: v.questions, score: v.score } : null;
  };
  const picked = history.map(pick).filter((s): s is DashboardScanSummary => s !== null);
  const missing = picked.length === 0;

  const scoreIn = (e: AnswerEngine): number | null => {
    if (e === "chatgpt" && country === main) return latest.score;
    return latest.views?.find((x) => x.engine === e && x.country === country)?.score ?? null;
  };
  return {
    history: missing ? history : picked,
    view: {
      engine: missing ? "chatgpt" : engine,
      country: missing ? main : country,
      mainCountry: main,
      engines: AI_ORDER.map((e) => ({ engine: e, label: AI_LABEL[e], score: scoreIn(e) })),
      countries,
      missing,
    },
  };
}

type Params = Record<string, string | string[] | undefined>;

export async function loadBrandReport(params?: Params): Promise<BrandReport | null> {
  const scans = await listDashboardScans();
  if (scans.length === 0) return null;

  const domain = scans[0].domain;
  const { history, view: aiView } = chooseView(scans.filter((s) => s.domain === domain), params);
  const brandCount = new Set(scans.map((s) => s.domain)).size;
  const latest = history[0];

  /* the brand list is already in flight from the layout; fetch it beside the scan */
  const [repeatStats, clients, planId] = await Promise.all([
    getScanRepeatStats(latest.id),
    getCurrentUser().then((u) => (u ? listClientsShared(u.id).catch(() => []) : [])),
    /* free plans get no weekly re-scans (lib/rescan.ts), whatever the brand row says */
    getCurrentUser().then((u) => (u ? getPlanId(u.id).catch(() => "free" as const) : ("free" as const))),
  ]);
  const canTrack = canAccess(planId, "tracking");
  const client = clients.find((c) => c.domain === domain);
  const tracking = canTrack && Boolean(client?.trackingEnabled);
  const next = tracking ? nextRescanDate(client?.lastRescanAt ?? latest.createdAt, planId) : null;
  const freshness: Freshness = {
    lastChecked: latest.createdAt,
    tracking,
    nextCheck: next && next.getTime() > Date.now() ? next.toISOString() : null,
  };

  const repeat: Record<string, RepeatStats> = {};
  for (const q of latest.questions ?? []) {
    const stats = q.slot ? repeatStats?.[q.slot] : undefined;
    if (stats && stats.runCount > 0) repeat[q.slot || q.question] = stats;
  }

  return {
    /* the brand's stored competitor list re-labels every scan on read */
    model: buildReport(history, parseFilters(params), Date.now(), client?.competitors ?? []),
    history,
    latestId: latest.id,
    category: latest.category,
    repeat,
    focusedFromAll: brandCount > 1,
    brandCount,
    freshness,
    client: client ? { id: client.id, competitors: client.competitors } : null,
    aiView,
  };
}
