import { createHmac, timingSafeEqual } from "crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminClient, hasServiceRole } from "@/lib/supabase/admin";
import {
  getSupabaseServiceRoleKey,
  sanitizeRedirectPath,
} from "@/lib/supabase/config";

const PENDING_SCAN_COOKIE = "rr_pending_scan";
const PENDING_SCAN_MAX_AGE = 60 * 60 * 24 * 7;

function getPendingScanSecret() {
  return process.env.AUTH_CLAIM_SECRET ?? getSupabaseServiceRoleKey() ?? null;
}

function signPendingScan(id: string) {
  const secret = getPendingScanSecret();
  if (!secret) return null;

  return createHmac("sha256", secret).update(id).digest("hex");
}

function safeCompare(a: string, b: string) {
  if (a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export async function setPendingScanCookie(scanId: string) {
  const signature = signPendingScan(scanId);
  if (!signature) return;

  const cookieStore = await cookies();
  cookieStore.set(PENDING_SCAN_COOKIE, `${scanId}.${signature}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: PENDING_SCAN_MAX_AGE,
  });
}

export async function clearPendingScanCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(PENDING_SCAN_COOKIE);
}

export async function claimPendingScanForUser(userId: string) {
  const cookieStore = await cookies();
  const value = cookieStore.get(PENDING_SCAN_COOKIE)?.value;

  if (!value) return null;

  const [scanId, signature] = value.split(".");
  const expected = signPendingScan(scanId);

  cookieStore.delete(PENDING_SCAN_COOKIE);

  if (!scanId || !signature || !expected || !safeCompare(signature, expected)) {
    return null;
  }

  if (!hasServiceRole()) {
    return null;
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("scans")
    .update({
      user_id: userId,
      claimed_at: new Date().toISOString(),
    })
    .eq("id", scanId)
    .is("user_id", null)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Could not claim pending scan:", error);
    return null;
  }

  return data?.id ?? null;
}

export async function claimScanForUserById(scanId: string, userId: string) {
  if (!scanId || !userId || !hasServiceRole()) {
    return null;
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("scans")
    .update({
      user_id: userId,
      claimed_at: new Date().toISOString(),
    })
    .eq("id", scanId)
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Could not claim scan by id:", error);
    return null;
  }

  return data?.id ?? null;
}

/* cache(): the layout and the page both ask "who is this?" in the same
   request. Each ask is a round trip to Supabase Auth, so they now share one. */
export const getCurrentUser = cache(async () => {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
});

export async function getCurrentClaims() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getClaims();

  return data?.claims ?? null;
}

export const getCurrentProfile = cache(async () => {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, email, first_name, last_name, full_name")
    .eq("id", user.id)
    .maybeSingle();

  return {
    user,
    profile: data,
  };
});

export async function requireUser(next = "/app") {
  const claims = await getCurrentClaims();

  if (!claims?.sub) {
    redirect(`/auth/sign-in?next=${encodeURIComponent(next)}`);
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/auth/sign-in?next=${encodeURIComponent(next)}`);
  }

  return user;
}

export async function redirectIfAuthenticated(destination = "/app") {
  const claims = await getCurrentClaims();
  if (claims?.sub) {
    redirect(destination);
  }
}

export function getAuthErrorRedirect(message: string) {
  const url = new URL("/auth/error", "http://reachradar.local");
  url.searchParams.set("message", message);
  return `${url.pathname}${url.search}`;
}

export function getAuthNextParam(
  value: string | null | undefined,
  fallback = "/app",
) {
  return sanitizeRedirectPath(value, fallback);
}

function asNamePart(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ");
}

export function getNamePartsFromUser(user: User) {
  const metadata = user.user_metadata ?? {};
  const firstName = asNamePart(
    metadata.first_name ?? metadata.given_name ?? metadata.name?.split?.(" ")?.[0],
  );
  const lastName = asNamePart(
    metadata.last_name ??
      metadata.family_name ??
      metadata.name?.split?.(" ")?.slice?.(1)?.join?.(" "),
  );
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();

  return {
    firstName,
    lastName,
    fullName,
  };
}

export async function syncProfileFromUser(user: User) {
  const supabase = await createServerSupabaseClient();
  const { firstName, lastName, fullName } = getNamePartsFromUser(user);

  const updates = {
    email: user.email ?? null,
    first_name: firstName || null,
    last_name: lastName || null,
    full_name: fullName || user.email || null,
  };

  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      ...updates,
    },
    { onConflict: "id" },
  );

  if (error) {
    console.error("Could not sync profile from auth user:", error);
  }
}
