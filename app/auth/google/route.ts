import { NextRequest, NextResponse } from "next/server";
import { createRouteClient } from "@/lib/supabase/route";
import {
  getAuthErrorRedirect,
  getAuthNextParam,
} from "@/lib/auth";
import { buildAuthCallbackUrl } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const next = getAuthNextParam(request.nextUrl.searchParams.get("next"), "/app");
  const errorUrl = new URL(getAuthErrorRedirect("Google sign-in could not start."), request.url);
  const response = NextResponse.redirect(errorUrl);
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  const supabase = createRouteClient(request, response);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: buildAuthCallbackUrl(next, request.nextUrl.origin),
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error || !data.url) {
    return response;
  }

  return NextResponse.redirect(data.url, {
    headers: response.headers,
  });
}
