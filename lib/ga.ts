/* ── AI traffic (23 Dec): visits each AI sent, from the founder's own GA4 ──
   Read-only, on the same Google connection as Search Console (lib/gsc.ts,
   gsc_connections). GA4 sees a visit from an AI when the click carries the
   AI's address; app clicks often arrive as "direct", so every number is
   "at least". Clicks from Google's own AI answers count as normal Google
   visits in GA4, so they come from Search Console instead (getAiClicks).
   The chosen property lives in clients.facts.ga. */

import { defaultFacts, getFacts, saveFacts } from "@/lib/moves/store";
import type { Client } from "@/lib/clients";
import { getGscConnection, GoogleExpiredError, googleToken, gscEnabled } from "@/lib/gsc";

export const GA_SCOPE = "https://www.googleapis.com/auth/analytics.readonly";

export interface GaProperty {
  /** "properties/123456" */
  property: string;
  name: string;
}

/** The AIs a visit can come from: how GA4 writes the source → the name shown. */
export const AI_SOURCES = [
  { name: "ChatGPT", domain: "chatgpt.com", re: /chatgpt|openai/i },
  { name: "Gemini", domain: "gemini.google.com", re: /gemini|bard\.google/i },
  { name: "Perplexity", domain: "perplexity.ai", re: /perplexity/i },
  { name: "Claude", domain: "claude.ai", re: /claude\.ai|^claude$|anthropic/i },
  { name: "Copilot", domain: "copilot.microsoft.com", re: /copilot/i },
  { name: "Other AI", domain: null, re: /deepseek|(^|\.)grok\.com|^grok$|meta\.ai|mistral|(^|\.)poe\.com|(^|\.)you\.com|phind/i },
] as const;
const SOURCE_FILTER = "chatgpt|openai|gemini|bard\\.google|perplexity|claude|anthropic|copilot|deepseek|grok|meta\\.ai|mistral|poe\\.com|you\\.com|phind";

export function aiOf(source: string): (typeof AI_SOURCES)[number] | null {
  return AI_SOURCES.find((s) => s.re.test(source)) ?? null;
}

export interface AiTraffic {
  days: number;
  /** One date per point, oldest first (weekly points over 90 days). */
  dates: string[];
  sources: { name: string; domain: string | null; visits: number; before: number; keyEvents: number; values: number[] }[];
  visits: number;
  before: number;
  keyEvents: number;
  pages: { path: string; visits: number; keyEvents: number }[];
}

export type GaState =
  | { state: "ready"; property: GaProperty; traffic: AiTraffic; choices: GaProperty[] }
  /** Several properties and none is clearly this site's: the founder picks. */
  | { state: "pick"; choices: GaProperty[] }
  /** Google is not connected, or without Analytics. */
  | { state: "connect" }
  /** The saved Google sign-in stopped working. */
  | { state: "expired" }
  | { state: "none" }
  | { state: "error" };

class ScopeError extends Error {}

async function google<T>(token: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: { message?: string; details?: { reason?: string }[] } };
  if (!res.ok) {
    if (res.status === 403 && (data.error?.details?.some((d) => d.reason === "ACCESS_TOKEN_SCOPE_INSUFFICIENT") || /insufficient.*scope/i.test(data.error?.message ?? ""))) throw new ScopeError("scope");
    throw new Error(`Google Analytics ${res.status}: ${data.error?.message ?? "no answer"}`);
  }
  return data;
}

async function properties(token: string): Promise<GaProperty[]> {
  const data = await google<{ accountSummaries?: { propertySummaries?: { property: string; displayName: string }[] }[] }>(token, "https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200");
  return (data.accountSummaries ?? []).flatMap((a) => a.propertySummaries ?? []).map((p) => ({ property: p.property, name: p.displayName }));
}

/** The property whose web stream is this domain; null when none or several are. */
async function matchProperty(token: string, list: GaProperty[], domain: string): Promise<GaProperty | null> {
  const own = domain.replace(/^www\./, "").toLowerCase();
  const hits = await Promise.all(
    list.slice(0, 25).map(async (p) => {
      const d = await google<{ dataStreams?: { webStreamData?: { defaultUri?: string } }[] }>(token, `https://analyticsadmin.googleapis.com/v1beta/${p.property}/dataStreams`).catch(() => ({ dataStreams: [] }));
      return (d.dataStreams ?? []).some((s) => {
        try {
          const uri = s.webStreamData?.defaultUri ?? "";
          return new URL(uri.startsWith("http") ? uri : `https://${uri}`).hostname.replace(/^www\./, "").toLowerCase() === own;
        } catch {
          return false;
        }
      });
    }),
  );
  const found = list.filter((_, i) => hits[i]);
  return found.length === 1 ? found[0] : null;
}

export async function saveGaProperty(ownerId: string, client: Client, ga: GaProperty | null): Promise<void> {
  const facts = (await getFacts(ownerId, client.id)) ?? defaultFacts(client);
  await saveFacts(ownerId, client.id, { ...facts, ga });
}

/** The properties this Google account can read (for checking a choice). */
export async function listGaProperties(ownerId: string): Promise<GaProperty[]> {
  const conn = await getGscConnection(ownerId);
  return conn ? properties(await googleToken(conn.refreshToken)) : [];
}

interface Report {
  rows?: { dimensionValues: { value: string }[]; metricValues: { value: string }[] }[];
}

const DAY = 86_400_000;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Pure: GA4 rows → one line per AI. `now` is the first day not counted. */
export function shapeTraffic(byDay: Report, byPage: Report, days: number, now: number): AiTraffic {
  const end = Date.parse(iso(now));
  const start = end - days * DAY;
  /* daily points up to a month, weekly after that, so the line stays readable */
  const step = days > 31 ? 7 : 1;
  const points = Math.ceil(days / step);
  const dates = Array.from({ length: points }, (_, i) => new Date(end - (points - 1 - i) * step * DAY - DAY).toISOString());
  const by = new Map<string, AiTraffic["sources"][number]>();
  for (const r of byDay.rows ?? []) {
    const [d, source] = r.dimensionValues.map((v) => v.value);
    const ai = aiOf(source);
    const t = Date.parse(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`);
    if (!ai || !Number.isFinite(t) || t >= end) continue;
    const e = by.get(ai.name) ?? { name: ai.name, domain: ai.domain, visits: 0, before: 0, keyEvents: 0, values: Array.from({ length: points }, () => 0) };
    const visits = Number(r.metricValues[0]?.value) || 0;
    if (t < start) e.before += visits;
    else {
      e.visits += visits;
      e.keyEvents += Number(r.metricValues[1]?.value) || 0;
      e.values[points - 1 - Math.floor((end - DAY - t) / (step * DAY))] += visits;
    }
    by.set(ai.name, e);
  }
  const sources = [...by.values()].filter((s) => s.visits + s.before > 0).sort((a, b) => b.visits - a.visits);
  const pages = new Map<string, { path: string; visits: number; keyEvents: number }>();
  for (const r of byPage.rows ?? []) {
    const [path, source] = r.dimensionValues.map((v) => v.value);
    if (!aiOf(source) || !path || path === "(not set)") continue;
    const e = pages.get(path) ?? { path, visits: 0, keyEvents: 0 };
    e.visits += Number(r.metricValues[0]?.value) || 0;
    e.keyEvents += Number(r.metricValues[1]?.value) || 0;
    pages.set(path, e);
  }
  const sum = (k: "visits" | "before" | "keyEvents") => sources.reduce((a, s) => a + s[k], 0);
  return { days, dates, sources, visits: sum("visits"), before: sum("before"), keyEvents: sum("keyEvents"), pages: [...pages.values()].sort((a, b) => b.visits - a.visits).slice(0, 10) };
}

const cache = new Map<string, { at: number; traffic: AiTraffic }>();

async function report(token: string, property: string, days: number): Promise<AiTraffic> {
  const id = `${property}|${days}`;
  const hit = cache.get(id);
  if (hit && Date.now() - hit.at < 10 * 60_000) return hit.traffic;
  const now = Date.now();
  const filter = { filter: { fieldName: "sessionSource", stringFilter: { matchType: "PARTIAL_REGEXP", value: SOURCE_FILTER, caseSensitive: false } } };
  const metrics = [{ name: "sessions" }, { name: "keyEvents" }];
  const data = await google<{ reports?: Report[] }>(token, `https://analyticsdata.googleapis.com/v1beta/${property}:batchRunReports`, {
    requests: [
      { dateRanges: [{ startDate: iso(now - days * 2 * DAY), endDate: iso(now - DAY) }], dimensions: [{ name: "date" }, { name: "sessionSource" }], metrics, dimensionFilter: filter, limit: 10000 },
      { dateRanges: [{ startDate: iso(now - days * DAY), endDate: iso(now - DAY) }], dimensions: [{ name: "landingPage" }, { name: "sessionSource" }], metrics, dimensionFilter: filter, limit: 500 },
    ],
  });
  const traffic = shapeTraffic(data.reports?.[0] ?? {}, data.reports?.[1] ?? {}, days, now);
  if (cache.size > 500) cache.clear();
  cache.set(id, { at: now, traffic });
  return traffic;
}

export async function loadAiTraffic(ownerId: string, client: Client, days: number): Promise<GaState> {
  if (!gscEnabled()) return { state: "connect" };
  const conn = await getGscConnection(ownerId);
  if (!conn) return { state: "connect" };
  try {
    const token = await googleToken(conn.refreshToken);
    const choices = await properties(token);
    if (choices.length === 0) return { state: "none" };
    const saved = (await getFacts(ownerId, client.id))?.ga ?? null;
    let property = choices.find((c) => c.property === saved?.property) ?? null;
    if (!property) {
      property = await matchProperty(token, choices, client.domain);
      if (!property) return { state: "pick", choices };
      await saveGaProperty(ownerId, client, property).catch(() => {});
    }
    return { state: "ready", property, traffic: await report(token, property.property, days), choices };
  } catch (err) {
    if (err instanceof ScopeError) return { state: "connect" };
    if (err instanceof GoogleExpiredError) return { state: "expired" };
    console.error("[ga]", err);
    return { state: "error" };
  }
}
