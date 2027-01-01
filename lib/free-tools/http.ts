/* Fetching for the free tools. Every address here was typed by a stranger, so
   each hop is checked by assertPublicHost before it is requested, only the
   normal web ports are allowed, and bodies are capped. */

import { BlockedHostError, assertPublicHost } from "@/lib/net-guard";

export const UA = "Mozilla/5.0 (compatible; Prominelle/1.0; +https://prominelle.com)";

/** A message that is safe and useful to show to the visitor. */
export class ToolInputError extends Error {}

export function toUrl(input: string): URL {
  const raw = input.trim();
  if (!raw) throw new ToolInputError("Enter a website address first.");
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new ToolInputError("That does not look like a web address. Try something like example.com/page.");
  }
  checkShape(u);
  u.hash = "";
  return u;
}

function checkShape(u: URL) {
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new ToolInputError("Only http and https addresses work here.");
  if (u.port && u.port !== "80" && u.port !== "443") throw new ToolInputError("Only the normal web ports work here.");
  if (u.username || u.password) throw new ToolInputError("Remove the username and password from the address.");
  if (!u.hostname.includes(".") && !u.hostname.startsWith("[")) throw new ToolInputError("Enter a full domain, like example.com.");
}

/** Bare host: "https://www.a.com/x" → "www.a.com". */
export function toHost(input: string): string {
  return toUrl(input).hostname.toLowerCase().replace(/\.$/, "");
}

const TWO_PART = /\.(co|com|org|net|gov|edu|ac|gob|nom|or|ne|go|gen)\.[a-z]{2}$/;

/** The registered domain: "blog.a.co.uk" → "a.co.uk". Covers the common
    two-part endings, not the whole public suffix list. */
export function rootDomain(host: string): string {
  const parts = host.split(".");
  const keep = TWO_PART.test(host) ? 3 : 2;
  return parts.slice(-keep).join(".");
}

export type Hop = { url: string; status: number; location?: string };
export type Page = {
  ok: boolean;
  status: number;
  url: string;
  hops: Hop[];
  headers: Record<string, string>;
  html: string;
  bytes: number;
  truncated: boolean;
  /** ms until the headers of the last hop arrived */
  ttfb: number;
  /** ms for the last hop, body included */
  total: number;
};

export async function request(url: URL, opts: { method?: "GET" | "HEAD"; ua?: string; timeoutMs?: number } = {}): Promise<Response> {
  checkShape(url);
  await assertPublicHost(url.hostname.replace(/^\[|\]$/g, ""));
  return fetch(url, {
    method: opts.method ?? "GET",
    redirect: "manual",
    headers: { "User-Agent": opts.ua ?? UA, Accept: "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "en" },
    signal: AbortSignal.timeout(opts.timeoutMs ?? 12_000),
  });
}

const isRedirect = (s: number) => s >= 300 && s < 400 && s !== 304;

/** Follow redirects one by one, keeping every hop. */
export async function trace(start: URL, opts: { ua?: string; maxHops?: number; timeoutMs?: number } = {}): Promise<{ hops: Hop[]; last: Response; url: URL; ttfb: number; began: number; loop: boolean }> {
  const hops: Hop[] = [];
  const seen = new Set<string>();
  let url = start;
  for (;;) {
    const began = Date.now();
    const res = await request(url, { ua: opts.ua, timeoutMs: opts.timeoutMs });
    const ttfb = Date.now() - began;
    const location = isRedirect(res.status) ? res.headers.get("location") : null;
    seen.add(url.href);
    if (!location) {
      hops.push({ url: url.href, status: res.status });
      return { hops, last: res, url, ttfb, began, loop: false };
    }
    res.body?.cancel().catch(() => {});
    const next = new URL(location, url);
    hops.push({ url: url.href, status: res.status, location: next.href });
    if (seen.has(next.href) || hops.length > (opts.maxHops ?? 10)) return { hops, last: res, url, ttfb, began, loop: true };
    url = next;
  }
}

async function readBody(res: Response, max: number): Promise<{ text: string; bytes: number; truncated: boolean }> {
  const reader = res.body?.getReader();
  if (!reader) return { text: "", bytes: 0, truncated: false };
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  let truncated = false;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    bytes += value.length;
    if (bytes >= max) {
      truncated = true;
      reader.cancel().catch(() => {});
      break;
    }
  }
  const charset = /charset=["']?([\w-]+)/i.exec(res.headers.get("content-type") ?? "")?.[1] ?? "utf-8";
  let decoder: TextDecoder;
  try {
    decoder = new TextDecoder(charset);
  } catch {
    decoder = new TextDecoder();
  }
  return { text: decoder.decode(Buffer.concat(chunks)), bytes, truncated };
}

/** Load a page the way a crawler does: no scripts are run. */
export async function load(input: string | URL, opts: { ua?: string; max?: number; timeoutMs?: number } = {}): Promise<Page> {
  const start = typeof input === "string" ? toUrl(input) : input;
  let t;
  try {
    t = await trace(start, opts);
  } catch (err) {
    throw readable(err, start.hostname);
  }
  if (t.loop) throw new ToolInputError(`${start.hostname} keeps redirecting and never lands on a page.`);
  try {
    const body = await readBody(t.last, opts.max ?? 3_000_000);
    return {
      ok: t.last.ok,
      status: t.last.status,
      url: t.url.href,
      hops: t.hops,
      headers: Object.fromEntries(t.last.headers.entries()),
      html: body.text,
      bytes: body.bytes,
      truncated: body.truncated,
      ttfb: t.ttfb,
      total: Date.now() - t.began,
    };
  } catch (err) {
    throw readable(err, start.hostname);
  }
}

/** load(), but the page must be a readable web page. */
export async function loadPage(input: string | URL, opts: { ua?: string } = {}): Promise<Page> {
  const page = await load(input, opts);
  const host = new URL(page.url).hostname;
  if (!page.ok) {
    throw new ToolInputError(
      [401, 403, 429, 503].includes(page.status)
        ? `${host} refused our visit (HTTP ${page.status}). Its firewall blocks tools like this one, so we can't read the page.`
        : `${host} answered with HTTP ${page.status}, so there is no page to check.`,
    );
  }
  const type = page.headers["content-type"] ?? "";
  if (type && !/html|xml|text\/plain/i.test(type)) throw new ToolInputError(`That address is a file (${type.split(";")[0]}), not a web page.`);
  return page;
}

export function readable(err: unknown, host: string): Error {
  if (err instanceof ToolInputError) return err;
  if (err instanceof BlockedHostError) return new ToolInputError(`We could not find ${host}. Check the spelling.`);
  const name = err instanceof Error ? err.name : "";
  if (name === "TimeoutError" || name === "AbortError") return new ToolInputError(`${host} took too long to answer.`);
  return new ToolInputError(`We could not connect to ${host}. The site may be down, or it may turn tools like ours away.`);
}

/** Status of one link. HEAD first, GET when a server refuses HEAD. */
export async function probe(href: string): Promise<{ status: number; url: string; redirected: boolean }> {
  try {
    let url = new URL(href);
    let redirected = false;
    for (let i = 0; i < 6; i++) {
      let res = await request(url, { method: "HEAD", timeoutMs: 8000 });
      if ([400, 403, 404, 405, 429, 500, 501, 503].includes(res.status)) {
        res = await request(url, { timeoutMs: 8000 });
        res.body?.cancel().catch(() => {});
      }
      const loc = isRedirect(res.status) ? res.headers.get("location") : null;
      if (!loc) return { status: res.status, url: url.href, redirected };
      url = new URL(loc, url);
      redirected = true;
    }
    return { status: 310, url: url.href, redirected: true };
  } catch (err) {
    /* 0 = the domain does not exist. -1 = no answer to us, which does not
       prove that the link is dead for a visitor. */
    return { status: err instanceof BlockedHostError ? 0 : -1, url: href, redirected: false };
  }
}

export async function pool<T, R>(items: T[], size: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

/** JSON from a fixed public service (never a visitor's address). */
export async function getJson<T>(url: string, timeoutMs = 10_000): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(timeoutMs) });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}
