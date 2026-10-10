import { type NextRequest } from "next/server";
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
  return updateSession(request);
}

export const config = {
  matcher: [
    "/app/:path*",
    "/auth/:path*",
    "/scan",
    "/report/:path*",
    "/api/((?!favicon).*)",
  ],
};
