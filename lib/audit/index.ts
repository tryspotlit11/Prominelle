import { createAdminClient } from "@/lib/supabase/admin";
import { assertPublicHost } from "@/lib/net-guard";
import { discoverPages, type CrawlDiscovery } from "./crawl";
import { fetchBotMatrix, type PageFetchSummary } from "./fetch";
import { parseHtml, type PageStructure } from "./parse";
import { safeFetch } from "@/lib/net-guard";
import { BOT_REGISTRY } from "./bots";
import { blockedAnswerBots } from "./summary";
import {
  runAccessChecks,
  type AuditCheck,
  type AccessCheckInput,
} from "./checks/access";
import {
  runContentChecks,
  calculateContentScore,
  type ContentCheck,
} from "./checks/content";

export interface AuditSite {
  id: string;
  clientId: string;
  ownerId: string;
  domain: string;
  pageBudget: number;
  schedule: string;
  lastRunAt: string | null;
  createdAt: string;
}

export interface AuditRun {
  id: string;
  siteId: string;
  status: "queued" | "running" | "done" | "error";
  trigger: "manual" | "cron" | "scan";
  pagesTotal: number;
  pagesDone: number;
  scoreAccess: number | null;
  scoreContent: number | null;
  scoreOverall: number | null;
  startedAt: string | null;
  finishedAt: string | null;
  error: string | null;
}

export interface AuditPageRow {
  id: string;
  runId: string;
  siteId: string;
  url: string;
  httpStatus: number;
  ttfbMs: number;
  scoreAccess: number | null;
  scoreContent: number | null;
}

export interface AuditPageResult {
  url: string;
  httpStatus: number;
  ttfbMs: number;
  checks: AuditCheck[];
  contentChecks: ContentCheck[];
  scoreAccess: number;
  scoreContent: number;
  structure: PageStructure;
}

export interface SiteAuditResult {
  runId: string;
  siteId: string;
  domain: string;
  scoreAccess: number;
  scoreContent: number;
  scoreOverall: number;
  pagesTotal: number;
  pagesDone: number;
  pages: AuditPageResult[];
  siteChecks: AuditCheck[];
  botMatrix: PageFetchSummary;
}

// ── Ensure audit_sites row exists ──────────────────────────────────────

export async function ensureAuditSite(
  clientId: string,
  ownerId: string,
  domain: string,
): Promise<AuditSite | null> {
  const supabase = createAdminClient();

  const { data: existing } = await supabase
    .from("audit_sites")
    .select("*")
    .eq("client_id", clientId)
    .single();

  if (existing) return toAuditSite(existing);

  const { data, error } = await supabase
    .from("audit_sites")
    .insert({ client_id: clientId, owner_id: ownerId, domain })
    .select()
    .single();

  if (error) {
    console.error("[audit] ensureAuditSite failed:", error.message);
    return null;
  }
  return toAuditSite(data);
}

// ── Queue a run ────────────────────────────────────────────────────────

export async function queueAuditRun(
  siteId: string,
  trigger: AuditRun["trigger"] = "manual",
): Promise<string | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("audit_runs")
    .insert({ site_id: siteId, status: "queued", trigger })
    .select("id")
    .single();

  if (error) {
    console.error("[audit] queueAuditRun failed:", error.message);
    return null;
  }
  return data.id;
}

// ── Get run status ─────────────────────────────────────────────────────

export async function getAuditRun(runId: string): Promise<AuditRun | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("audit_runs")
    .select("*")
    .eq("id", runId)
    .single();

  return data ? toAuditRun(data) : null;
}

// ── Get latest run for a site ──────────────────────────────────────────

export async function getLatestRun(siteId: string): Promise<AuditRun | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("audit_runs")
    .select("*")
    .eq("site_id", siteId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  return data ? toAuditRun(data) : null;
}

// ── Get checks for a run ───────────────────────────────────────────────

export async function getRunChecks(
  runId: string,
): Promise<{ checks: AuditCheck[]; botMatrix: Record<string, unknown>[] }> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("audit_checks")
    .select("*")
    .eq("run_id", runId)
    .is("page_id", null)
    .order("check_id");

  const checks: AuditCheck[] = (data || []).map((row: Record<string, unknown>) => ({
    id: row.check_id as string,
    label: (row.evidence as Record<string, unknown>)?.label as string || row.check_id as string,
    status: row.status as AuditCheck["status"],
    severity: row.severity as AuditCheck["severity"],
    evidence: (row.evidence as Record<string, unknown>) || {},
    artefact: (row.artefact as AuditCheck["artefact"]) || null,
  }));

  return { checks, botMatrix: [] };
}

// ── Execute audit ──────────────────────────────────────────────────────

export async function executeSiteAudit(
  siteId: string,
  runId: string,
): Promise<SiteAuditResult> {
  const supabase = createAdminClient();

  const { data: site } = await supabase
    .from("audit_sites")
    .select("*")
    .eq("id", siteId)
    .single();

  if (!site) throw new Error(`Audit site ${siteId} not found`);

  const domain = site.domain as string;
  const pageBudget = (site.page_budget as number) || 50;

  await supabase
    .from("audit_runs")
    .update({ status: "running", started_at: new Date().toISOString() })
    .eq("id", runId);

  try {
    await assertPublicHost(domain);

    // 1. Discover pages
    const discovery = await discoverPages(domain, pageBudget);

    // 2. Fetch bot matrix for the homepage
    const homepageUrl = `https://${domain}/`;
    const botMatrix = await fetchBotMatrix(homepageUrl, BOT_REGISTRY);

    // 3. Fetch homepage HTML for parsing
    const { ok, body: html } = await safeFetch(homepageUrl, {
      timeoutMs: 10_000,
      maxBytes: 2_000_000,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; Prominelle/1.0)", Accept: "text/html" },
    });

    const pageStructure = ok ? parseHtml(html) : parseHtml("");

    // 4. Run site-level access checks
    const siteChecks = await runAccessChecks({
      domain,
      pageUrl: homepageUrl,
      robots: discovery.robots,
      fetchSummary: botMatrix,
      pageStructure,
      sitemapFound: discovery.sitemapFound,
      discoveredPages: discovery.pages,
    });

    // 5. Audit top pages (Phase 1: access checks only)
    const pageResults: AuditPageResult[] = [];
    const pagesToAudit = discovery.pages.slice(0, Math.min(pageBudget, 10));

    await supabase
      .from("audit_runs")
      .update({ pages_total: pagesToAudit.length })
      .eq("id", runId);

    for (const page of pagesToAudit) {
      try {
        const pageFetch = await fetchBotMatrix(page.url, BOT_REGISTRY.filter(b => b.cls === "search"));

        const { ok: pageOk, body: pageHtml } = await safeFetch(page.url, {
          timeoutMs: 10_000,
          maxBytes: 1_000_000,
          headers: { "User-Agent": "Mozilla/5.0 (compatible; Prominelle/1.0)", Accept: "text/html" },
        });

        const pgStruct = pageOk ? parseHtml(pageHtml) : parseHtml("");

        const pageChecks = await runAccessChecks({
          domain,
          pageUrl: page.url,
          robots: discovery.robots,
          fetchSummary: pageFetch,
          pageStructure: pgStruct,
          sitemapFound: discovery.sitemapFound,
          discoveredPages: discovery.pages,
        });

        const avgTtfb = pageFetch.results.length
          ? Math.round(pageFetch.results.reduce((s, r) => s + r.ttfbMs, 0) / pageFetch.results.length)
          : 0;

        const scoreAccess = calculateAccessScore(pageChecks);

        const contentChecks = runContentChecks(pgStruct);
        const scoreContent = calculateContentScore(contentChecks);

        pageResults.push({
          url: page.url,
          httpStatus: pageFetch.results[0]?.status ?? 0,
          ttfbMs: avgTtfb,
          checks: pageChecks,
          contentChecks,
          scoreAccess,
          scoreContent,
          structure: pgStruct,
        });

        const { data: pageRow } = await supabase
          .from("audit_pages")
          .insert({
            run_id: runId,
            site_id: siteId,
            url: page.url,
            http_status: pageFetch.results[0]?.status ?? 0,
            ttfb_ms: avgTtfb,
            score_access: scoreAccess,
            score_content: scoreContent,
          })
          .select("id")
          .single();

        if (pageRow) {
          const allChecks = [
            ...pageChecks.map((c) => ({
              page_id: pageRow.id,
              run_id: runId,
              site_id: siteId,
              check_id: c.id,
              status: c.status,
              severity: c.severity,
              evidence: { ...c.evidence, label: c.label },
              artefact: c.artefact,
            })),
            ...contentChecks.map((c) => ({
              page_id: pageRow.id,
              run_id: runId,
              site_id: siteId,
              check_id: c.id,
              status: c.status,
              severity: c.severity,
              evidence: { ...c.evidence, label: c.label },
              artefact: c.artefact,
            })),
          ];

          await supabase.from("audit_checks").insert(allChecks);
        }

        await supabase
          .from("audit_runs")
          .update({ pages_done: pageResults.length })
          .eq("id", runId);
      } catch (err) {
        console.error(`[audit] page ${page.url} failed:`, err);
      }
    }

    // 6. Save site-level checks (page_id = null)
    const siteCheckRows = siteChecks.map((c) => ({
      page_id: null,
      run_id: runId,
      site_id: siteId,
      check_id: c.id,
      status: c.status,
      severity: c.severity,
      evidence: { ...c.evidence, label: c.label },
      artefact: c.artefact,
    }));

    await supabase.from("audit_checks").insert(siteCheckRows);

    // 7. Calculate overall scores
    const overallAccess = calculateAccessScore(siteChecks);
    const avgContent = pageResults.length > 0
      ? Math.round(pageResults.reduce((s, p) => s + p.scoreContent, 0) / pageResults.length)
      : 0;
    const overallScore = Math.round((overallAccess * 0.5) + (avgContent * 0.5));

    await supabase
      .from("audit_runs")
      .update({
        status: "done",
        score_access: overallAccess,
        score_content: avgContent,
        score_overall: overallScore,
        pages_done: pageResults.length,
        finished_at: new Date().toISOString(),
      })
      .eq("id", runId);

    await supabase
      .from("audit_sites")
      .update({ last_run_at: new Date().toISOString() })
      .eq("id", siteId);

    return {
      runId,
      siteId,
      domain,
      scoreAccess: overallAccess,
      scoreContent: avgContent,
      scoreOverall: overallScore,
      pagesTotal: pagesToAudit.length,
      pagesDone: pageResults.length,
      pages: pageResults,
      siteChecks,
      botMatrix,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    await supabase
      .from("audit_runs")
      .update({
        status: "error",
        error: message,
        finished_at: new Date().toISOString(),
      })
      .eq("id", runId);

    throw err;
  }
}

// ── Site check freshness ───────────────────────────────────────────────
/* The site check runs on its own: after a scan, and when the Site check
   page opens with nothing fresh. A result is kept for a week — robots.txt
   rarely changes, and visiting a site as 16 bots over and over can get us
   blocked. "Check again" still forces a new run. */

export const SITE_CHECK_MAX_AGE_DAYS = 7;
/* A run still "running" after this long died with its function. */
const STUCK_MINUTES = 10;

export function siteCheckState(run: AuditRun | null, now = Date.now()): "fresh" | "running" | "stale" {
  if (!run) return "stale";
  if (run.status === "queued" || run.status === "running") {
    const started = new Date(run.startedAt ?? run.finishedAt ?? 0).getTime();
    return started && now - started < STUCK_MINUTES * 60_000 ? "running" : "stale";
  }
  if (run.status !== "done" || !run.finishedAt) return "stale";
  return now - new Date(run.finishedAt).getTime() < SITE_CHECK_MAX_AGE_DAYS * 86_400_000 ? "fresh" : "stale";
}

/* Run the site check for a brand unless a fresh one exists. Never throws:
   it is called in the background after a scan. */
export async function refreshSiteCheck(clientId: string, ownerId: string, domain: string): Promise<void> {
  try {
    const site = (await getAuditSiteByDomain(ownerId, domain)) ?? (await ensureAuditSite(clientId, ownerId, domain));
    if (!site) return;
    if (siteCheckState(await getLatestRun(site.id)) !== "stale") return;
    const runId = await queueAuditRun(site.id, "scan");
    if (runId) await executeSiteAudit(site.id, runId);
  } catch (err) {
    console.error("[site-check] background run failed:", err instanceof Error ? err.message : err);
  }
}

/* For the Overview alert: the AI answer crawlers blocked on a brand's site
   in its latest finished check, or null when there is no finished check. */
/* The newest check that finished: what the page shows, even while a new
   one runs. */
export async function getLatestFinishedRun(siteId: string): Promise<AuditRun | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("audit_runs")
    .select("*")
    .eq("site_id", siteId)
    .eq("status", "done")
    .order("created_at", { ascending: false })
    .limit(1);
  return data?.[0] ? toAuditRun(data[0]) : null;
}

export async function getSiteBlockers(ownerId: string, domain: string): Promise<{ bots: string[]; checkedAt: string } | null> {
  const site = await getAuditSiteByDomain(ownerId, domain);
  if (!site) return null;
  const run = await getLatestFinishedRun(site.id);
  if (!run) return null;
  const { checks } = await getRunChecks(run.id);
  return { bots: blockedAnswerBots(checks), checkedAt: run.finishedAt ?? "" };
}

// ── Score calculation ──────────────────────────────────────────────────

function calculateAccessScore(checks: AuditCheck[]): number {
  if (checks.length === 0) return 0;

  const weights: Record<AuditCheck["severity"], number> = {
    critical: 25,
    high: 15,
    medium: 8,
    low: 4,
  };

  let totalWeight = 0;
  let earnedWeight = 0;

  for (const check of checks) {
    const w = weights[check.severity];
    totalWeight += w;
    if (check.status === "pass") earnedWeight += w;
    else if (check.status === "warn") earnedWeight += w * 0.5;
  }

  return totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
}

// ── List audit sites for a user ────────────────────────────────────────

export async function listAuditSites(ownerId: string): Promise<AuditSite[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("audit_sites")
    .select("*")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });

  return (data || []).map(toAuditSite);
}

export async function getAuditSiteByDomain(
  ownerId: string,
  domain: string,
): Promise<AuditSite | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("audit_sites")
    .select("*")
    .eq("owner_id", ownerId)
    .eq("domain", domain)
    .single();

  return data ? toAuditSite(data) : null;
}

/** The site's pages from the latest finished Site check (URLs only), so
    moves can improve a page you already have before suggesting a new one. */
export async function getSitePages(ownerId: string, domain: string): Promise<{ url: string; title: string }[]> {
  const site = await getAuditSiteByDomain(ownerId, domain);
  if (!site) return [];
  const run = await getLatestFinishedRun(site.id);
  if (!run) return [];
  const { data } = await createAdminClient().from("audit_pages").select("url, http_status").eq("run_id", run.id).limit(200);
  return (data ?? [])
    .filter((r) => !r.http_status || (r.http_status as number) < 400)
    .map((r) => ({ url: r.url as string, title: "" }));
}

// ── Get pages for a run ───────────────────────────────────────────────

export async function getRunPages(runId: string): Promise<AuditPageRow[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("audit_pages")
    .select("*")
    .eq("run_id", runId)
    .order("score_content", { ascending: true, nullsFirst: false });

  return (data || []).map(toAuditPageRow);
}

// ── Get checks for a specific page ────────────────────────────────────

export async function getPageChecks(
  pageId: string,
): Promise<{ accessChecks: AuditCheck[]; contentChecks: AuditCheck[] }> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("audit_checks")
    .select("*")
    .eq("page_id", pageId)
    .order("check_id");

  const rows = data || [];
  const accessChecks = rows
    .filter((r: Record<string, unknown>) => (r.check_id as string).startsWith("A"))
    .map(toAuditCheckFromRow);
  const contentChecks = rows
    .filter((r: Record<string, unknown>) => (r.check_id as string).startsWith("C"))
    .map(toAuditCheckFromRow);

  return { accessChecks, contentChecks };
}

function toAuditCheckFromRow(row: Record<string, unknown>): AuditCheck {
  return {
    id: row.check_id as string,
    label: (row.evidence as Record<string, unknown>)?.label as string || row.check_id as string,
    status: row.status as AuditCheck["status"],
    severity: row.severity as AuditCheck["severity"],
    evidence: (row.evidence as Record<string, unknown>) || {},
    artefact: (row.artefact as AuditCheck["artefact"]) || null,
  };
}

function toAuditPageRow(row: Record<string, unknown>): AuditPageRow {
  return {
    id: row.id as string,
    runId: row.run_id as string,
    siteId: row.site_id as string,
    url: row.url as string,
    httpStatus: (row.http_status as number) || 0,
    ttfbMs: (row.ttfb_ms as number) || 0,
    scoreAccess: (row.score_access as number) ?? null,
    scoreContent: (row.score_content as number) ?? null,
  };
}

// ── Row mappers ────────────────────────────────────────────────────────

function toAuditSite(row: Record<string, unknown>): AuditSite {
  return {
    id: row.id as string,
    clientId: row.client_id as string,
    ownerId: row.owner_id as string,
    domain: row.domain as string,
    pageBudget: (row.page_budget as number) || 50,
    schedule: (row.schedule as string) || "weekly",
    lastRunAt: (row.last_run_at as string) || null,
    createdAt: row.created_at as string,
  };
}

function toAuditRun(row: Record<string, unknown>): AuditRun {
  return {
    id: row.id as string,
    siteId: row.site_id as string,
    status: row.status as AuditRun["status"],
    trigger: row.trigger as AuditRun["trigger"],
    pagesTotal: (row.pages_total as number) || 0,
    pagesDone: (row.pages_done as number) || 0,
    scoreAccess: (row.score_access as number) ?? null,
    scoreContent: (row.score_content as number) ?? null,
    scoreOverall: (row.score_overall as number) ?? null,
    startedAt: (row.started_at as string) || null,
    finishedAt: (row.finished_at as string) || null,
    error: (row.error as string) || null,
  };
}
