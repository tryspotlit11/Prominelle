import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getAuditSiteByDomain, ensureAuditSite, getLatestRun, getRunPages } from "@/lib/audit";
import { runFanOut, getLatestFanOut } from "@/lib/audit/fan-out";
import { safeFetch } from "@/lib/net-guard";
import { parseHtml } from "@/lib/audit/parse";

export const maxDuration = 120;

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { siteId, domain, clientId, brandContext } = body;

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

  const latestRun = await getLatestRun(targetSiteId);
  let pageStructures: { url: string; structure: ReturnType<typeof parseHtml> }[] = [];

  if (latestRun) {
    const dbPages = await getRunPages(latestRun.id);
    for (const p of dbPages.slice(0, 10)) {
      try {
        const { ok, body: html } = await safeFetch(p.url, {
          timeoutMs: 8000,
          maxBytes: 1_000_000,
          headers: { "User-Agent": "Mozilla/5.0 (compatible; ReachRadar/1.0)", Accept: "text/html" },
        });
        if (ok) {
          pageStructures.push({ url: p.url, structure: parseHtml(html) });
        }
      } catch {
        // skip pages that fail to fetch
      }
    }
  }

  if (pageStructures.length === 0) {
    try {
      const homeUrl = `https://${domain || "example.com"}/`;
      const { ok, body: html } = await safeFetch(homeUrl, {
        timeoutMs: 8000,
        maxBytes: 1_000_000,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; ReachRadar/1.0)", Accept: "text/html" },
      });
      if (ok) {
        pageStructures.push({ url: homeUrl, structure: parseHtml(html) });
      }
    } catch {
      // proceed with empty pages
    }
  }

  try {
    const result = await runFanOut(
      targetSiteId,
      domain || "",
      brandContext || "",
      pageStructures,
    );
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Fan-out failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const siteId = req.nextUrl.searchParams.get("siteId");
  if (!siteId) {
    return NextResponse.json({ error: "siteId required" }, { status: 400 });
  }

  const result = await getLatestFanOut(siteId);
  return NextResponse.json({ fanOut: result });
}
