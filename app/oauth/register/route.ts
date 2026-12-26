import { NextRequest, NextResponse } from "next/server";
import { CORS, preflight, sealClient, validRedirect } from "@/lib/mcp/oauth";

/* An AI app introduces itself (RFC 7591). Nothing is stored: the client id
   is the signed registration. */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { client_name?: unknown; redirect_uris?: unknown } | null;
  const uris = Array.isArray(body?.redirect_uris) ? body.redirect_uris : [];
  if (!uris.length || uris.length > 10 || !uris.every(validRedirect))
    return NextResponse.json({ error: "invalid_redirect_uri", error_description: "Send 1 to 10 redirect_uris: https, or http on localhost." }, { status: 400, headers: CORS });
  const raw = typeof body?.client_name === "string" ? body.client_name : "";
  const name = raw.replace(/[\p{C}<>]/gu, "").replace(/\s*\((?:spotlit|prominelle)\)$/i, "").replace(/\s+/g, " ").trim().slice(0, 40) || "Your AI";
  return NextResponse.json(
    {
      client_id: sealClient({ name, redirects: uris }),
      client_id_issued_at: Math.floor(Date.now() / 1000),
      client_name: name,
      redirect_uris: uris,
      grant_types: ["authorization_code"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
    },
    { status: 201, headers: { ...CORS, "Cache-Control": "no-store" } },
  );
}
export const OPTIONS = preflight;
