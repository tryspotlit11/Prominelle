const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function getSupabaseUrl() {
  if (!supabaseUrl) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not configured.");
  }

  return supabaseUrl;
}

export function getSupabasePublishableKey() {
  if (!supabasePublishableKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY is not configured.",
    );
  }

  return supabasePublishableKey;
}

export function getSupabaseServiceRoleKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY ?? null;
}

export function getSiteUrl() {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null);

  if (!configured) {
    return "http://localhost:3000";
  }

  return configured.startsWith("http") ? configured : `https://${configured}`;
}

export function sanitizeRedirectPath(
  value: string | null | undefined,
  fallback = "/app",
) {
  /* browsers read "/\\evil.com" as "//evil.com" */
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\t\r\n]/.test(value)) {
    return fallback;
  }

  return value;
}

export function buildAuthCallbackUrl(next = "/app", siteUrl = getSiteUrl()) {
  const url = new URL("/auth/callback", siteUrl);
  url.searchParams.set("next", sanitizeRedirectPath(next));
  return url.toString();
}
