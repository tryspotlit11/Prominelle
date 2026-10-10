import { NextResponse, type NextRequest } from "next/server";

/* Same-origin favicon proxy. Straight from Google's s2 service every icon
   cost a cross-origin connection plus a redirect to gstatic — on a slow
   phone that was ~25 extra round trips competing with the page's own
   files. Through here they share the page's connection and are cached at
   the CDN for weeks. Only a validated hostname is forwarded, and only to
   Google's endpoint, so this can't be pointed at arbitrary URLs. */
const HOST = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export async function GET(req: NextRequest) {
  const domain = (req.nextUrl.searchParams.get("domain") ?? "").trim().toLowerCase();
  if (!HOST.test(domain)) return new NextResponse(null, { status: 400 });

  const upstream = await fetch(
    `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`,
    { next: { revalidate: 60 * 60 * 24 * 7 } },
  ).catch(() => null);

  if (!upstream?.ok) return new NextResponse(null, { status: 404 });

  return new NextResponse(await upstream.arrayBuffer(), {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "image/png",
      "Cache-Control": "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400",
    },
  });
}
