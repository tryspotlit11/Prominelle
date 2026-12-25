/* The address the person is really on (localhost:3011, a preview, the live
   site). For links that must come back to this same server. */
export function requestOrigin(h: { get(name: string): string | null }): string {
  const host = h.get("x-forwarded-host")?.split(",")[0].trim() || h.get("host") || "tryspotlit.com";
  const proto = h.get("x-forwarded-proto")?.split(",")[0].trim() || (/^(localhost|127\.|\[::1\])/.test(host) ? "http" : "https");
  return `${proto}://${host}`;
}
