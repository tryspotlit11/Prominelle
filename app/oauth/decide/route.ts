import { NextRequest, NextResponse } from "next/server";
import { createCode } from "@/lib/api-keys";
import { getCurrentUser } from "@/lib/auth";
import { answerUrl, readAuthorize } from "@/lib/mcp/oauth";
import { requestOrigin } from "@/lib/request-origin";

/* Allow / Cancel on the connect page. Only our own page may press it. */
export async function POST(req: NextRequest) {
  const origin = requestOrigin(req.headers);
  if (req.headers.get("origin") !== origin) return new NextResponse("Open the connect page again.", { status: 403 });
  const form = new URLSearchParams(await req.text().catch(() => ""));
  const ask = readAuthorize((k) => form.get(k), origin);
  if (!ask.ok) return new NextResponse(ask.message, { status: 400 });
  const go = (p: Record<string, string | null>) => NextResponse.redirect(answerUrl(ask.redirect, { ...p, state: ask.state, iss: origin }), { status: 303, headers: { "Cache-Control": "no-store" } });

  if (form.get("choice") !== "allow") return go({ error: "access_denied", error_description: "You pressed Cancel." });
  const back = new URL("/oauth/authorize", origin);
  for (const [k, v] of form) if (k !== "choice") back.searchParams.set(k, v);
  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(back, 303);
  try {
    return go({ code: await createCode(user.id, ask.client.name, { clientId: ask.clientId, redirect: ask.redirect, challenge: ask.challenge }) });
  } catch (err) {
    back.searchParams.set("problem", err instanceof Error && /^You have/.test(err.message) ? "full" : "failed");
    return NextResponse.redirect(back, 303);
  }
}
