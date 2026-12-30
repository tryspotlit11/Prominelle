/* ── Outbound fetch guard ────────────────────────────────────────────────
   Every server-side fetch of a user-supplied domain goes through here.

   Without this, "scan this domain" is a request to make our server fetch
   any URL a stranger names — including 127.0.0.1, 10.x internal services,
   and 169.254.169.254 (cloud instance metadata). The scan route is already
   unauthenticated; the public /tools routes widen that to a zero-friction
   endpoint, so this stops being theoretical.
   ───────────────────────────────────────────────────────────────────── */

import { lookup } from "node:dns/promises";

export class BlockedHostError extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = "BlockedHostError";
  }
}

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "metadata.google.internal",
  "metadata",
]);

/** Hostnames we never resolve regardless of what they point at. */
function isBlockedHostname(host: string): boolean {
  const h = host.toLowerCase().replace(/\.$/, "");
  if (BLOCKED_HOSTNAMES.has(h)) return true;
  if (h.endsWith(".localhost") || h.endsWith(".internal")) return true;
  if (h.endsWith(".local")) return true;
  return false;
}

function ipv4IsPrivate(ip: string): boolean {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some(n => Number.isNaN(n) || n < 0 || n > 255)) {
    return true; // unparseable — refuse
  }
  const [a, b, c] = p;

  if (a === 0) return true;                          // 0.0.0.0/8
  if (a === 10) return true;                         // 10/8
  if (a === 127) return true;                        // loopback
  if (a === 169 && b === 254) return true;           // link-local + metadata
  if (a === 172 && b >= 16 && b <= 31) return true;  // 172.16/12
  if (a === 192 && b === 168) return true;           // 192.168/16
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64/10
  /* only these two: 192.0.64-127 is public and holds every WordPress.com site */
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true; // 192.0.0/24, 192.0.2/24
  if (a >= 224) return true;                         // multicast + reserved
  return false;
}

function ipv6IsPrivate(ip: string): boolean {
  const v = ip.toLowerCase().split("%")[0];
  if (v === "::" || v === "::1") return true;        // unspecified, loopback
  if (v.startsWith("fe80")) return true;             // link-local
  if (v.startsWith("fc") || v.startsWith("fd")) return true; // unique-local
  if (v.startsWith("::ffff:")) {
    return ipv4IsPrivate(v.slice(7));                // IPv4-mapped
  }
  return false;
}

export function isPrivateAddress(ip: string): boolean {
  return ip.includes(":") ? ipv6IsPrivate(ip) : ipv4IsPrivate(ip);
}

/** Throws BlockedHostError if the hostname resolves anywhere non-public. */
export async function assertPublicHost(hostname: string): Promise<void> {
  if (!hostname || isBlockedHostname(hostname)) {
    throw new BlockedHostError(`Refusing to fetch internal host: ${hostname}`);
  }

  let addresses: { address: string }[];
  try {
    addresses = await lookup(hostname, { all: true });
  } catch {
    throw new BlockedHostError(`Could not resolve host: ${hostname}`);
  }

  if (addresses.length === 0) {
    throw new BlockedHostError(`Host did not resolve: ${hostname}`);
  }

  // Every resolved address must be public — a hostname with one public and
  // one private A record is a DNS-rebinding attempt.
  for (const { address } of addresses) {
    if (isPrivateAddress(address)) {
      throw new BlockedHostError(
        `Refusing to fetch private address ${address} (${hostname})`,
      );
    }
  }
}

export interface SafeFetchOptions {
  timeoutMs?: number;
  maxBytes?: number;
  headers?: Record<string, string>;
  redirectsLeft?: number;
  /** GET by default. A POST/PUT is never re-sent to a redirect target. */
  method?: string;
  body?: string;
}

const DEFAULT_TIMEOUT = 10_000;
const DEFAULT_MAX_BYTES = 2_000_000; // 2 MB
const DEFAULT_REDIRECTS = 3;

/**
 * Fetch a user-supplied URL with SSRF protection.
 *
 * Redirects are followed manually so each hop is re-validated — following
 * them natively would let a public URL redirect to 169.254.169.254 after
 * the check passed.
 */
export async function safeFetch(
  url: string,
  opts: SafeFetchOptions = {},
): Promise<{ ok: boolean; status: number; body: string; finalUrl: string; robotsTag?: string }> {
  const {
    timeoutMs = DEFAULT_TIMEOUT,
    maxBytes = DEFAULT_MAX_BYTES,
    headers = {},
    redirectsLeft = DEFAULT_REDIRECTS,
  } = opts;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new BlockedHostError(`Invalid URL: ${url}`);
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new BlockedHostError(`Unsupported protocol: ${parsed.protocol}`);
  }

  await assertPublicHost(parsed.hostname);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(parsed.toString(), {
      /* Cloudflare answers a request with no User-Agent with 403, so a
         site's robots.txt and sitemap looked "missing" (notion.so, 30 Nov). */
      headers: { "User-Agent": "Mozilla/5.0 (compatible; Prominelle/1.0; +https://prominelle.com)", ...headers },
      redirect: "manual",
      signal: controller.signal,
      ...(opts.method ? { method: opts.method } : {}),
      ...(opts.body !== undefined ? { body: opts.body } : {}),
    });

    if (res.status >= 300 && res.status < 400 && opts.method && opts.method !== "GET") {
      return { ok: false, status: res.status, body: "", finalUrl: parsed.toString() };
    }
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) {
        return { ok: false, status: res.status, body: "", finalUrl: parsed.toString() };
      }
      if (redirectsLeft <= 0) {
        throw new BlockedHostError("Too many redirects");
      }
      const next = new URL(location, parsed).toString();
      clearTimeout(timer);
      return safeFetch(next, { ...opts, redirectsLeft: redirectsLeft - 1 });
    }

    // Read with a byte cap so a huge response can't exhaust memory.
    const reader = res.body?.getReader();
    if (!reader) {
      return { ok: res.ok, status: res.status, body: "", finalUrl: parsed.toString() };
    }

    const chunks: Uint8Array[] = [];
    let total = 0;
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        total += value.length;
      }
    }
    reader.cancel().catch(() => {});

    const merged = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      const take = Math.min(c.length, total - offset);
      merged.set(c.subarray(0, take), offset);
      offset += take;
      if (offset >= total) break;
    }

    return {
      ok: res.ok,
      status: res.status,
      body: new TextDecoder().decode(merged),
      robotsTag: res.headers.get("x-robots-tag") ?? undefined,
      finalUrl: parsed.toString(),
    };
  } finally {
    clearTimeout(timer);
  }
}
