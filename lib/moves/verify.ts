/* ── Verify: did the step happen? (receipt, level 1) ──────────────────
   The quick, checkable win, days before ChatGPT changes (AthenaHQ
   re-checks the live page; we do it for every move type):
     unblock      the latest Site check no longer finds a blocked AI crawler
     cited_page   the page now names you (we fetch it and look)
     answer_page  your page is live, readable, and not noindex
     fix_fact     your corrected page is live
     reviews      your profile page is live and names you
     hub          you said you claimed it (no API to check)
   Plain HTTP fetches only, no AI. */

import * as cheerio from "cheerio";
import { getSiteBlockers } from "@/lib/audit";
import { productNames } from "@/lib/audit/summary";
import { safeFetch } from "@/lib/net-guard";
import { isLookalike } from "@/lib/report-metrics";
import type { Move, MoveCheck } from "./types";

/** Does their page list YOU? A link to your site settles it. The name alone
    counts only as a whole word, and not when the page links a lookalike
    (usespotlit.ai for Spotlit). */
export function listsYou(page: { text: string; hosts: string[] }, brand: string, domain: string): boolean {
  const own = domain.toLowerCase().replace(/^www\./, "");
  if (page.text.toLowerCase().includes(own) || page.hosts.some((h) => h === own || h.endsWith(`.${own}`))) return true;
  if (page.hosts.some((h) => isLookalike(h, own, brand))) return false;
  const name = brand.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return name.length >= 3 && new RegExp(`(^|[^A-Za-z0-9])${name}([^A-Za-z0-9]|$)`).test(page.text);
}

function hasBrand(text: string, brand: string, domain: string): boolean {
  const t = text.toLowerCase();
  const b = brand.toLowerCase().trim();
  const bare = domain.toLowerCase().replace(/^www\./, "");
  return (b.length >= 3 && t.includes(b)) || t.includes(bare);
}

export function parsePage(html: string, url: string): { text: string; hosts: string[]; noindex: boolean } {
  const $ = cheerio.load(html);
  const noindex = /noindex/i.test($('meta[name="robots"]').attr("content") || "");
  const hosts = new Set<string>();
  $("a[href]").each((_, a) => {
    try {
      hosts.add(new URL($(a).attr("href")!, url).hostname.replace(/^www\./, "").toLowerCase());
    } catch {
      /* not a link we can read */
    }
  });
  $("script, style, noscript").remove();
  return { text: $("body").text().replace(/\s+/g, " "), hosts: [...hosts], noindex };
}

async function readPage(url: string): Promise<{ ok: boolean; text: string; noindex: boolean; status: number; hosts: string[] }> {
  try {
    const res = await safeFetch(url, { timeoutMs: 10_000, maxBytes: 2_000_000 });
    if (!res.ok) return { ok: false, text: "", noindex: false, status: res.status, hosts: [] };
    return { ok: true, status: res.status, ...parsePage(res.body, url) };
  } catch {
    return { ok: false, text: "", noindex: false, status: 0, hosts: [] };
  }
}

/** What your homepage still lacks to tell you apart from a namesake. An
    unreadable homepage returns every gap, so nothing is wrongly skipped. */
export async function identityGaps(domain: string, brand: string): Promise<{ intro: boolean; schema: boolean; profiles: boolean; footer: boolean }> {
  const all = { intro: true, schema: true, profiles: false, footer: true };
  const res = await safeFetch(`https://${domain}/`, { timeoutMs: 8000, maxBytes: 2_000_000 }).catch(() => null);
  if (!res?.ok) return all;
  const own = domain.toLowerCase().replace(/^www\./, "");
  const $ = cheerio.load(res.body);
  const ld = $('script[type="application/ld+json"]').toArray().map((s) => $(s).text()).join(" ");
  const hasOrg = /"@type"\s*:\s*"(Organization|Corporation|SoftwareApplication|OnlineBusiness|LocalBusiness)"/.test(ld) && ld.toLowerCase().includes(brand.toLowerCase());
  $("script, style, noscript").remove();
  const footer = $("footer").text().toLowerCase();
  const top = $("body").text().replace(/\s+/g, " ").slice(0, 2500).toLowerCase();
  return {
    intro: !(top.includes(own) && top.includes(brand.toLowerCase())),
    schema: !hasOrg,
    profiles: hasOrg && !/"sameAs"\s*:\s*\[\s*"/.test(ld),
    footer: !footer.includes(own),
  };
}

/* Three answers, like Trakkr's live check: "verified" (live and the change
   is there), "live" (the page opens but we couldn't read the change: a
   firewall or JavaScript), "not_live" (not there yet). Only verified counts
   as ok. */
const PRICE_RE = /([$€£₹]\s?\d|\d+\s?(usd|eur|gbp)|\/\s?(mo|month|yr|year)\b|per (user|seat|month))/i;

export async function verifyMove(m: Move, brand: string): Promise<MoveCheck> {
  const at = new Date().toISOString();
  const done = (ok: boolean, label: string, state?: MoveCheck["state"]): MoveCheck => ({ ok, label, checkedAt: at, state: state ?? (ok ? "verified" : "not_live") });
  const blocked = (s: number) => s === 401 || s === 403 || s === 429 || s === 503;

  /* SaaS kinds (12 Dec) */
  const kind = m.evidence.kind;
  if (kind === "conversation") {
    const page = m.evidence.page;
    const url = m.liveUrl ?? (page?.siteOnly ? null : page?.url);
    /* Reddit doesn't let our server read threads, and we don't go around that */
    const p = url && !/(^|\.)reddit\.com$/.test(new URL(url).hostname) ? await readPage(url) : null;
    if (p?.ok && listsYou(p, brand, m.domain)) return done(true, `Verified: the thread names ${brand}.`);
    return done(true, "Counted from the day you posted. This site doesn't let us read the thread, so open it now and then to see your reply is still up.", "live");
  }
  if (kind === "facts_page") {
    const url = m.liveUrl ?? `https://${m.domain}/pricing`;
    const p = await readPage(url);
    if (!p.ok) return blocked(p.status) ? done(false, "The page opens, but it blocked our check. Check it yourself in a private window.", "live") : done(false, `No pricing page at ${url} yet.`);
    return PRICE_RE.test(p.text) ? done(true, "Verified live: prices are in the page's HTML, so ChatGPT can read them.") : done(false, "The page is live, but prices still aren't in the HTML (they may load with JavaScript).", "live");
  }
  if (kind === "identity") {
    const p = await readPage(m.liveUrl ?? `https://${m.domain}/`);
    if (!p.ok) return blocked(p.status) ? done(false, "Your homepage blocked our check. Check it in a private window.", "live") : done(false, `Your homepage doesn't open (${p.status || "no answer"}).`);
    const top = p.text.slice(0, 2500).toLowerCase();
    const named = brand.length >= 3 && top.includes(brand.toLowerCase());
    return named && top.includes(m.domain.toLowerCase().replace(/^www\./, ""))
      ? done(true, `Verified live: your homepage says ${brand} and ${m.domain} together near the top.`)
      : done(false, `Your homepage doesn't say ${brand} and ${m.domain} together near the top yet.`, "live");
  }
  if (kind === "cited_not_named" || kind === "improve_page") {
    const url = m.liveUrl ?? m.evidence.page?.url;
    if (!url) return done(false, "No page to check.");
    const p = await readPage(url);
    if (!p.ok) return blocked(p.status) ? done(false, "The page opens, but it blocked our check.", "live") : done(false, `The page doesn't open (${p.status || "no answer"}).`);
    return hasBrand(p.text.slice(0, 1500), brand, m.domain) ? done(true, `Verified live: ${brand} is named near the top of the page.`) : done(false, `${brand} isn't named near the top of the page yet.`, "live");
  }
  if (kind === "wrong_fact" && m.evidence.claim) {
    const url = m.liveUrl;
    if (!url) return done(true, "Marked as fixed. Add the page you corrected to have it checked.", "live");
    const p = await readPage(url);
    if (!p.ok) return blocked(p.status) ? done(false, "The page opens, but it blocked our check.", "live") : done(false, `The page doesn't open (${p.status || "no answer"}).`);
    if (p.noindex) return done(false, "The page says noindex, so AI may skip it.", "live");
    return done(true, "Verified live: your corrected page is readable. ChatGPT's search answers usually update in about a week.");
  }

  switch (m.type) {
    case "unblock": {
      const site = await getSiteBlockers(m.ownerId, m.domain).catch(() => null);
      if (!site) return done(false, "No Site check yet. Run one from Site check.");
      const left = productNames(site.bots);
      return left.length === 0 ? done(true, "Site check: AI answer crawlers can read your site.") : done(false, `Still blocked: ${left.join(", ")}.`);
    }
    case "cited_page": {
      const url = m.evidence.page?.url;
      if (!url) return done(false, "No page to check.");
      const p = await readPage(url);
      if (!p.ok) return done(false, `We couldn't read the page (${p.status || "no answer"}). We'll try again tomorrow.`, blocked(p.status) || p.status === 0 ? "live" : "not_live");
      return listsYou(p, brand, m.domain) ? done(true, `${m.evidence.page!.domain} now lists ${brand}.`) : done(false, `${m.evidence.page!.domain} doesn't list ${brand} yet.`);
    }
    case "answer_page":
    case "fix_fact":
    case "reviews": {
      if (!m.liveUrl) return done(false, "Paste the live link to check it.");
      const p = await readPage(m.liveUrl);
      if (!p.ok) return blocked(p.status) ? done(false, "The page opens, but it blocked our check. Check it in a private window.", "live") : done(false, `The link doesn't open (${p.status || "no answer"}).`);
      if (p.noindex) return done(false, "The page says noindex, so search engines and AI may skip it.", "live");
      if (m.type === "reviews" && !hasBrand(p.text, brand, m.domain)) return done(false, `The profile page doesn't show ${brand} yet.`);
      return done(true, m.type === "reviews" ? "Verified live: your profile is up." : "Verified live: your page is up and readable.");
    }
    case "hub":
    default:
      return done(true, "Marked as claimed.");
  }
}
