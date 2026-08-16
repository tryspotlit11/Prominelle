import { NextRequest, NextResponse } from "next/server";
import {
  claimPendingScanForUser,
  getAuthNextParam,
  syncProfileFromUser,
} from "@/lib/auth";
import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const errorDescription = searchParams.get("error_description");
  const next = getAuthNextParam(searchParams.get("next"));

  if (errorDescription) {
    const url = new URL("/auth/error", origin);
    url.searchParams.set("message", errorDescription);
    return NextResponse.redirect(url);
  }

  if (!code) {
    const url = new URL("/auth/error", origin);
    url.searchParams.set("message", "Authentication code missing from callback.");
    return NextResponse.redirect(url);
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    const url = new URL("/auth/error", origin);
    url.searchParams.set("message", error.message);
    return NextResponse.redirect(url);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await syncProfileFromUser(user);
    await claimPendingScanForUser(user.id);
  }

  return NextResponse.redirect(new URL(next, origin));
}
