import { NextRequest, NextResponse } from "next/server";
import {
  claimPendingScanForUser,
  getAuthNextParam,
  syncProfileFromUser,
} from "@/lib/auth";
import { createRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const flowId = searchParams.get("sb_flow_id");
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

  const successResponse = NextResponse.redirect(new URL(next, origin));
  successResponse.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  const supabase = createRouteClient(request, successResponse);
  const { error } = await supabase.auth.exchangeCodeForSession(
    code,
    flowId ? { flowId } : undefined,
  );

  if (error) {
    const {
      data: { user: existingUser },
    } = await supabase.auth.getUser();

    if (existingUser) {
      await syncProfileFromUser(existingUser);
      await claimPendingScanForUser(existingUser.id);
      return successResponse;
    }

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

  return successResponse;
}
