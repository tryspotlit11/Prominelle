/* ── Google Search Console (18 Dec, step 10) ──────────────────────────
   The proof that SEO and GEO meet: Google clicks to a page before and
   after a move, and the site's own Google searches as seeds for Prompt
   research. Read-only scope (webmasters.readonly). Needs two env vars:
   GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET (a Google Cloud OAuth client
   with <site>/api/gsc/callback as a redirect URI). Without them the
   connect button says so and nothing else changes. */

import { createAdminClient } from "@/lib/supabase/admin";
import { siteOrigin } from "@/lib/site-url";

export const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";

export function gscEnabled(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function gscRedirectUri(): string {
  return `${siteOrigin()}/api/gsc/callback`;
}

export interface GscConnection {
  email: string | null;
  sites: string[];
  createdAt: string;
}

export async function getGscConnection(ownerId: string): Promise<(GscConnection & { refreshToken: string }) | null> {
  const { data, error } = await createAdminClient().from("gsc_connections").select("email, refresh_token, sites, created_at").eq("owner_id", ownerId).maybeSingle();
  if (error || !data) return null;
  return {
    email: (data.email as string) || null,
    refreshToken: data.refresh_token as string,
    sites: Array.isArray(data.sites) ? (data.sites as string[]) : [],
    createdAt: data.created_at as string,
  };
}

export async function saveGscConnection(ownerId: string, refreshToken: string, email: string | null, sites: string[]): Promise<void> {
  const { error } = await createAdminClient()
    .from("gsc_connections")
    .upsert({ owner_id: ownerId, refresh_token: refreshToken, email, sites, updated_at: new Date().toISOString() }, { onConflict: "owner_id" });
  if (error) throw new Error(`Could not save the Search Console connection: ${error.message}`);
}

export async function deleteGscConnection(ownerId: string): Promise<void> {
  const conn = await getGscConnection(ownerId);
  if (conn) {
    await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(conn.refreshToken)}`, { method: "POST" }).catch(() => null);
  }
  await createAdminClient().from("gsc_connections").delete().eq("owner_id", ownerId);
}

export async function exchangeCode(code: string): Promise<{ refreshToken: string; accessToken: string; email: string | null }> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      redirect_uri: gscRedirectUri(),
      grant_type: "authorization_code",
    }),
  });
  const data = (await res.json().catch(() => ({}))) as { refresh_token?: string; access_token?: string; id_token?: string; error?: string };
  if (!res.ok || !data.refresh_token || !data.access_token) throw new Error(data.error || "Google didn't return a token.");
  /* the id_token came straight from Google's token endpoint over TLS */
  let email: string | null = null;
  try {
    const payload = JSON.parse(Buffer.from((data.id_token ?? "").split(".")[1] ?? "", "base64url").toString("utf8")) as { email?: string };
    email = payload.email ?? null;
  } catch {
    email = null;
  }
  return { refreshToken: data.refresh_token, accessToken: data.access_token, email };
}

const tokens = new Map<string, { token: string; until: number }>();

/** Google no longer accepts the saved sign-in: only connecting again helps. */
export class GoogleExpiredError extends Error {}

export async function googleToken(refreshToken: string): Promise<string> {
  const hit = tokens.get(refreshToken);
  if (hit && hit.until > Date.now()) return hit.token;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const data = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string };
  if (data.error === "invalid_grant") throw new GoogleExpiredError("Google access expired. Connect it again.");
  if (!res.ok || !data.access_token) throw new Error(`Google sign-in failed (${res.status} ${data.error ?? "no answer"})`);
  tokens.set(refreshToken, { token: data.access_token, until: Date.now() + Math.max(60, (data.expires_in ?? 3600) - 120) * 1000 });
  return data.access_token;
}

export async function listSites(token: string): Promise<string[]> {
  const res = await fetch("https://www.googleapis.com/webmasters/v3/sites", { headers: { Authorization: `Bearer ${token}` } });
  const data = (await res.json().catch(() => ({}))) as { siteEntry?: { siteUrl: string; permissionLevel: string }[] };
  return (data.siteEntry ?? []).filter((s) => s.permissionLevel !== "siteUnverifiedUser").map((s) => s.siteUrl);
}

/** The Search Console property for a domain: the domain property first. */
export function siteFor(domain: string, sites: string[]): string | null {
  const d = domain.toLowerCase().replace(/^www\./, "");
  return (
    sites.find((s) => s.toLowerCase() === `sc-domain:${d}`) ??
    sites.find((s) => /^https?:\/\//.test(s) && new URL(s).hostname.replace(/^www\./, "").toLowerCase() === d) ??
    null
  );
}

const day = (d: Date) => d.toISOString().slice(0, 10);

async function query(ownerId: string, domain: string, body: Record<string, unknown>): Promise<{ keys?: string[]; clicks: number; impressions: number }[] | null> {
  const conn = await getGscConnection(ownerId);
  if (!conn) return null;
  const site = siteFor(domain, conn.sites);
  if (!site) return null;
  const token = await googleToken(conn.refreshToken);
  const res = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => ({}))) as { rows?: { keys?: string[]; clicks: number; impressions: number }[] };
  return data.rows ?? [];
}

/** The site's top Google searches (last 28 days), 3+ words, for research. */
export async function getGscQueries(ownerId: string, domain: string): Promise<{ query: string; clicks: number; impressions: number }[]> {
  if (!gscEnabled()) return [];
  const end = new Date(Date.now() - 2 * 86_400_000);
  const start = new Date(end.getTime() - 28 * 86_400_000);
  const rows = await query(ownerId, domain, { startDate: day(start), endDate: day(end), dimensions: ["query"], rowLimit: 200 });
  return (rows ?? [])
    .map((r) => ({ query: r.keys?.[0] ?? "", clicks: r.clicks, impressions: r.impressions }))
    .filter((r) => r.query.split(/\s+/).length >= 3)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 25);
}

export interface AiClicks {
  days: number;
  clicks: number;
  impressions: number;
  dates: string[];
  clickValues: number[];
  shownValues: number[];
  pages: { url: string; clicks: number; impressions: number }[];
}

/** Clicks from Google's own AI answers (AI Overviews, AI Mode): Search
    Console's generativeAi scope, data since 18 May 2026, ~2 days behind.
    null = this site isn't in the connected account, or Google didn't answer. */
export async function getAiClicks(ownerId: string, domain: string, days = 28): Promise<AiClicks | null> {
  if (!gscEnabled()) return null;
  const end = Date.parse(day(new Date(Date.now() - 2 * 86_400_000)));
  const range = { startDate: day(new Date(end - (days - 1) * 86_400_000)), endDate: day(new Date(end)), scope: "generativeAi" };
  const [byDay, byPage] = await Promise.all([
    query(ownerId, domain, { ...range, dimensions: ["date"], rowLimit: 200 }),
    query(ownerId, domain, { ...range, dimensions: ["page"], rowLimit: 10 }),
  ]);
  if (!byDay) return null;
  const step = days > 31 ? 7 : 1;
  const points = Math.ceil(days / step);
  const clickValues = Array.from({ length: points }, () => 0);
  const shownValues = Array.from({ length: points }, () => 0);
  for (const r of byDay) {
    const i = points - 1 - Math.floor((end - Date.parse(r.keys?.[0] ?? "")) / (step * 86_400_000));
    if (!(i >= 0 && i < points)) continue;
    clickValues[i] += r.clicks;
    shownValues[i] += r.impressions;
  }
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  return {
    days,
    clicks: sum(clickValues),
    impressions: sum(shownValues),
    dates: Array.from({ length: points }, (_, i) => new Date(end - (points - 1 - i) * step * 86_400_000).toISOString()),
    clickValues,
    shownValues,
    pages: (byPage ?? []).map((r) => ({ url: r.keys?.[0] ?? "", clicks: r.clicks, impressions: r.impressions })).filter((p) => p.url),
  };
}

export interface PageClicks {
  before: { clicks: number; impressions: number; days: number };
  after: { clicks: number; impressions: number; days: number };
}

/** Google clicks to one page: the 28 days before a move vs since it went live.
    Search Console data lags ~2 days, so "since" ends 2 days ago. */
export async function getPageClicks(ownerId: string, domain: string, url: string, since: string): Promise<PageClicks | null> {
  if (!gscEnabled()) return null;
  const start = new Date(since);
  const lagEnd = new Date(Date.now() - 2 * 86_400_000);
  const beforeStart = new Date(start.getTime() - 28 * 86_400_000);
  const beforeEnd = new Date(start.getTime() - 86_400_000);
  const page = url.split("#")[0];
  const variants = [page, page.endsWith("/") ? page.slice(0, -1) : `${page}/`];
  const filter = { dimensionFilterGroups: [{ groupType: "or", filters: variants.map((v) => ({ dimension: "page", operator: "equals", expression: v })) }] };
  const total = (rows: { clicks: number; impressions: number }[] | null) =>
    (rows ?? []).reduce((a, r) => ({ clicks: a.clicks + r.clicks, impressions: a.impressions + r.impressions }), { clicks: 0, impressions: 0 });
  const [b, a] = await Promise.all([
    query(ownerId, domain, { startDate: day(beforeStart), endDate: day(beforeEnd), ...filter }),
    lagEnd > start ? query(ownerId, domain, { startDate: day(start), endDate: day(lagEnd), ...filter }) : Promise.resolve([]),
  ]);
  if (b === null && a === null) return null;
  const afterDays = Math.max(0, Math.round((lagEnd.getTime() - start.getTime()) / 86_400_000) + 1);
  return { before: { ...total(b), days: 28 }, after: { ...total(a), days: afterDays } };
}
