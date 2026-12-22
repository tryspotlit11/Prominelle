import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/* Refreshes the Supabase session cookie on requests that use auth.

   This was `proxy.ts` — the Next.js 16 name — but the app runs Next 15.5,
   which only loads `middleware.ts`, so the refresh never ran and sessions
   silently expired after the access token's lifetime. Rename back to
   proxy.ts (export `proxy`) when upgrading to Next 16.

   Scoped to the routes that read the session, so the statically cached
   marketing pages pay nothing. /api/me is covered, which is what the
   navbar calls on those pages. */
export async function middleware(request: NextRequest) {
  /* When a sign-in's redirect address isn't on Supabase's allow list,
     Supabase sends the code to the Site URL root ("/?code=…") and nobody
     exchanges it: the person lands on the homepage signed out (seen 30 Nov
     from localhost). Hand the code to the real callback instead. Only
     requests that carry ?code reach here for "/" (matcher below). */
  if (request.nextUrl.pathname === "/" && request.nextUrl.searchParams.has("code")) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/callback";
    if (!url.searchParams.has("next")) url.searchParams.set("next", "/app");
    return NextResponse.redirect(url);
  }
  return updateSession(request);
}

export const config = {
  matcher: [
    { source: "/", has: [{ type: "query", key: "code" }] },
    "/app/:path*",
    "/auth/:path*",
    "/scan",
    "/report/:path*",
    /* the MCP server signs in with its own key, not the session cookie */
    "/api/((?!favicon|mcp).*)",
    "/oauth/authorize",
    "/oauth/decide",
  ],
};
