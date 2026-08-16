import { NextRequest, NextResponse } from "next/server";
import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";
import {
  getAuthErrorRedirect,
  getAuthNextParam,
} from "@/lib/auth";
import { buildAuthCallbackUrl } from "@/lib/supabase/config";

export async function GET(request: NextRequest) {
  const next = getAuthNextParam(request.nextUrl.searchParams.get("next"), "/app");
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: buildAuthCallbackUrl(next),
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error || !data.url) {
    return NextResponse.redirect(new URL(getAuthErrorRedirect("Google sign-in could not start."), request.url));
  }

  try {
    const response = await fetch(data.url, {
      method: "GET",
      redirect: "manual",
      headers: {
        accept: "text/html,application/json",
      },
    });

    if (response.status >= 400) {
      const body = await response.text();
      const message = body.includes("Unsupported provider")
        ? "Google sign-in is not enabled in Supabase yet. Enable the Google provider for this project, then try again."
        : "Google sign-in could not be started right now.";

      return NextResponse.redirect(new URL(getAuthErrorRedirect(message), request.url));
    }

    const location = response.headers.get("location");
    if (location) {
      return NextResponse.redirect(location);
    }
  } catch {
    // If the preflight check fails, fall back to Supabase's URL directly.
  }

  return NextResponse.redirect(data.url);
}
