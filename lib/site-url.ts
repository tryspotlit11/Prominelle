/* The public origin, used by metadataBase, the sitemap and robots. Order:
   the configured site URL, then Vercel's production URL (so the free
   *.vercel.app launch points at itself, not at a domain we do not own yet),
   then the planned domain. */
export function siteOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    "https://tryspotlit.com";
  return raw.replace(/\/$/, "");
}
