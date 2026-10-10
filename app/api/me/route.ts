import { NextResponse } from "next/server";
import { getCurrentClaims, getCurrentProfile } from "@/lib/auth";

/* Signed-in state for the navbar on statically served marketing pages.
   Private and uncached: the answer is per visitor. */
export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  const claims = await getCurrentClaims();
  if (!claims?.sub) {
    return NextResponse.json({ isAuthenticated: false, profileName: null, email: null }, { headers });
  }
  const viewer = await getCurrentProfile();
  return NextResponse.json(
    {
      isAuthenticated: true,
      profileName: viewer?.profile?.full_name ?? null,
      email: viewer?.user.email ?? null,
    },
    { headers },
  );
}
