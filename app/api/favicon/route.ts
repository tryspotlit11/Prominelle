import { NextResponse, type NextRequest } from "next/server";
import { assertPublicHost, safeFetch } from "@/lib/net-guard";

/* Same-origin favicon proxy. Straight from Google's s2 service every icon
   cost a cross-origin connection plus a redirect to gstatic — on a slow
   phone that was ~25 extra round trips competing with the page's own
   files. Through here they share the page's connection and are cached at
   the CDN for weeks. Only a validated hostname is accepted.

   Google only knows icons for sites it has crawled, so new and small
   brands — most of our users — came back 404 and showed a letter tile.
   On a miss we read the brand's own homepage for its icon instead. Every
   hop to the brand's site goes through the private-host guard. */
const HOST = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const MAX_ICON_BYTES = 300_000;

type Icon = { bytes: ArrayBuffer; type: string };

async function fromGoogle(domain: string): Promise<Icon | null> {
  const res = await fetch(
    `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`,
    { next: { revalidate: 60 * 60 * 24 * 7 } },
  ).catch(() => null);
  if (!res?.ok) return null;
  return { bytes: await res.arrayBuffer(), type: res.headers.get("content-type") ?? "image/png" };
}

/* Binary fetch with the same rule as safeFetch: each redirect hop is
   re-checked, so a public URL can't bounce us onto an internal address. */
async function fetchImage(url: string, hops = 3): Promise<Icon | null> {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  await assertPublicHost(parsed.hostname);

  const res = await fetch(parsed, { redirect: "manual", signal: AbortSignal.timeout(6_000) });
  if (res.status >= 300 && res.status < 400) {
    const location = res.headers.get("location");
    return location && hops > 0 ? fetchImage(new URL(location, parsed).toString(), hops - 1) : null;
  }
  const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
  if (!res.ok || !type.startsWith("image/")) return null;
  if (Number(res.headers.get("content-length") ?? 0) > MAX_ICON_BYTES) return null;
  const bytes = await res.arrayBuffer();
  return bytes.byteLength > 0 && bytes.byteLength <= MAX_ICON_BYTES ? { bytes, type } : null;
}

/* Prefer the sharpest raster icon the page declares, then SVG, then the
   classic /favicon.ico. */
function iconCandidates(html: string, base: string): string[] {
  const found: { href: string; score: number }[] = [];
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    const rel = /\brel=["']?([^"'>]+)/i.exec(tag)?.[1].toLowerCase() ?? "";
    if (!/\b(icon|apple-touch-icon)\b/.test(rel)) continue;
    const href = /\bhref=["']?([^"'\s>]+)/i.exec(tag)?.[1];
    if (!href) continue;
    const svg = /\.svg(\?|$)/i.test(href) || /svg/i.test(tag);
    const score = rel.includes("apple-touch-icon") ? 3 : svg ? 1 : 2;
    try {
      found.push({ href: new URL(href, base).toString(), score });
    } catch {
      /* unparseable href — skip */
    }
  }
  found.sort((a, b) => b.score - a.score);
  return [...found.map((f) => f.href), new URL("/favicon.ico", base).toString()];
}

async function fromSite(domain: string): Promise<Icon | null> {
  const page = await safeFetch(`https://${domain}/`, { timeoutMs: 6_000, maxBytes: 300_000 }).catch(() => null);
  const base = page?.finalUrl ?? `https://${domain}/`;
  for (const url of iconCandidates(page?.ok ? page.body : "", base).slice(0, 4)) {
    const icon = await fetchImage(url).catch(() => null);
    if (icon) return icon;
  }
  return null;
}

export async function GET(req: NextRequest) {
  const domain = (req.nextUrl.searchParams.get("domain") ?? "").trim().toLowerCase();
  if (!HOST.test(domain)) return new NextResponse(null, { status: 400 });

  const icon = (await fromGoogle(domain)) ?? (await fromSite(domain));
  if (!icon) {
    return new NextResponse(null, {
      status: 404,
      headers: { "Cache-Control": "public, s-maxage=86400" },
    });
  }

  return new NextResponse(icon.bytes, {
    headers: {
      "Content-Type": icon.type,
      "Cache-Control": "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400",
      /* Icons can be SVG from a stranger's site. Served from our origin, an
         SVG opened directly could run script; this policy forbids it. */
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
