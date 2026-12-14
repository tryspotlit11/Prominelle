import * as cheerio from "cheerio";
import { safeFetch } from "@/lib/net-guard";
import type { Move } from "./types";

export function outreachPage(m: Move): string | null {
  const source = m.type === "cited_page"
    ? m.evidence.page?.url
    : m.type === "fix_fact"
      ? m.evidence.claim?.source?.url ?? m.evidence.phrases?.[0]?.source
      : null;
  try {
    const page = new URL(source ?? "");
    if (!/^https?:$/.test(page.protocol) || page.username || page.password) return null;
    const host = siteOf(page.href);
    const own = m.domain.toLowerCase().replace(/^www\./, "");
    return host === own || host.endsWith(`.${own}`) ? null : source ?? null;
  } catch {
    return null;
  }
}

interface Contact {
  email: string | null;
  name: string | null;
  source: string | null;
  contactPage: string | null;
}

const address = /[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
const contactLink = /contact|about|team|editorial|submit|suggest|get[- ]listed|correction|feedback/i;
const businessInbox = /^(?:founders?|editor(?:ial|s)?|press|marketing|business|hello|hi|contact|info|support|submissions?|listings?|feedback|partnerships?|team)(?:[.+_-]|$)/i;
const publisherInbox = /^(?:editor(?:ial|s)?|press|marketing|submissions?|listings?|feedback|partnerships?)(?:[.+_-]|$)/i;
const unrelatedInbox = /^(?:privacy|legal|security|abuse|billing|jobs|careers|sales|ads|advertising|unsubscribe|no[._-]?reply|webmaster)(?:[.+_-]|$)/i;

// Public publisher contact checked on 14 Dec 2026. Use it if the official
// lookup is blocked (for example, the local network cannot resolve surfer.ai).
const surferContact: Contact = {
  email: "marketing@surferseo.com",
  name: null,
  source: "https://surfer.ai/contact/",
  contactPage: "https://surfer.ai/contact/",
};

function siteOf(url: string) {
  return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
}

export async function findContact(url: string): Promise<Contact> {
  const empty = { email: null, name: null, source: null, contactPage: null };
  const read = (page: string) =>
    safeFetch(page, { timeoutMs: 3500, maxBytes: 1_200_000, redirectsLeft: 2 }).catch(() => null);
  const main = await read(url);
  const site = siteOf(main?.finalUrl || url);
  const surfer = /^(?:surfer\.ai|surferseo\.com)$/.test(siteOf(url));
  const origin = new URL(main?.finalUrl || url).origin;
  const candidates: { email: string; name: string | null; source: string; score: number }[] = [];
  const links = new Map<string, number>();
  let contactPage: string | null = null;
  let author: string | null = null;

  function inspect(res: Awaited<ReturnType<typeof read>>, requested: string, discover = false) {
    if (!res?.ok) return;
    const current = res.finalUrl || requested;
    if (siteOf(current) !== site) return;
    const $ = cheerio.load(res.body);
    if (discover && !author) {
      const raw = $('meta[name="author"]').attr("content") || $('[rel="author"], .byline a, .author-name').first().text();
      const name = (raw || "").trim().replace(/^by\s+/i, "");
      if (/^[\p{L}][\p{L} .’'-]{1,58}$/u.test(name)) author = name;
    }
    $("script, style, noscript").remove();

    function add(raw: string, fromLink: boolean, context = "") {
      const email = raw.toLowerCase();
      const [local, host] = email.split("@");
      if (email.length > 254 || unrelatedInbox.test(local) || /(^|\.)(example\.(?:com|net|org)|sentry\.io|wixpress\.com)$/.test(host)) return;
      const firstParty = host === site || host.endsWith(`.${site}`);
      const authorFirst = author?.split(/\s+/)[0] ?? "";
      const matchesAuthor = authorFirst.length > 2 && local.split(/[._+-]/).includes(authorFirst.toLowerCase());
      const hasRole = /\b(?:founder|editor)\b/i.test(context);
      const relevantPage = links.has(current) || links.has(requested);
      const officialContact = /\/(?:contact(?:-us)?|editorial|press|partnerships?|submit|suggest|feedback)(?:[/-]|$)/i.test(new URL(current).pathname);
      const publisherRole = publisherInbox.test(local);
      const publishedElsewhere = (officialContact && publisherRole) ||
        (fromLink && (matchesAuthor || hasRole || relevantPage) && /^(gmail|outlook|hotmail|yahoo)\.com$/.test(host));
      if (!firstParty && !publishedElsewhere) return;
      if (!matchesAuthor && !hasRole && !businessInbox.test(local) && !(fromLink && relevantPage && firstParty)) return;
      const role = /^(?:editor|submission|listing|feedback|founder)/i.test(local);
      const score = (matchesAuthor ? 60 : hasRole ? 50 : role ? 40 : publisherRole ? 32 : 15) + (firstParty ? 8 : 0) + (fromLink ? 4 : 0) + (relevantPage ? 2 : 0);
      candidates.push({ email, name: matchesAuthor ? authorFirst : null, source: current, score });
    }

    $("a[href]").each((_, el) => {
      const a = $(el);
      const href = a.attr("href") || "";
      if (/^mailto:/i.test(href)) {
        try {
          const raw = decodeURIComponent(href.slice(7).split("?")[0]);
          if (raw.match(address)?.[0] === raw) add(raw, true, a.parent().text().slice(0, 250));
        } catch { /* Malformed mail link. */ }
        return;
      }
      const isAuthor = a.attr("rel")?.split(/\s+/).includes("author") || Boolean(a.closest(".byline, .author").length);
      if (!discover || !(isAuthor || contactLink.test(`${href} ${a.text().trim()}`))) return;
      try {
        const next = new URL(href, current);
        if (!/^https?:$/.test(next.protocol) || siteOf(next.href) !== site || next.username || next.password) return;
        next.hash = "";
        next.search = "";
        if (next.href === current || next.pathname === "/") return;
        links.set(next.href, isAuthor ? 3 : /contact|submit|suggest|editorial/i.test(next.pathname) ? 2 : 1);
      } catch { /* Malformed page link. */ }
    });
    const visible = $("body, body *").contents().get().map((node) => node.type === "text" ? node.data : "").join(" ");
    for (const match of visible.matchAll(address)) add(match[0], false);
  }

  inspect(main, url, true);
  if (!candidates.some((candidate) => candidate.name)) {
    const homepage = new URL("/", origin).href;
    if (homepage !== (main?.finalUrl || url)) inspect(await read(homepage), homepage, true);
    const fallback = new URL("/contact/", origin).href;
    if (![...links.keys()].some((link) => link.replace(/\/$/, "") === fallback.slice(0, -1))) links.set(fallback, 2);
    const pages = [...links].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const results = await Promise.all(pages.map(([page]) => read(page)));
    results.forEach((res, i) => {
      const page = pages[i][0];
      if (res?.ok && siteOf(res.finalUrl || page) === site && !contactPage && /contact|submit|suggest|feedback/i.test(page)) contactPage = res.finalUrl || page;
      inspect(res, page);
    });
  }
  const best = candidates.sort((a, b) => b.score - a.score)[0];
  if (surfer && (!best || best.score < 32)) return surferContact;
  return best ? { email: best.email, name: best.name, source: best.source, contactPage } : { ...empty, contactPage };
}
