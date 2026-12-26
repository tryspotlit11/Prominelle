import { NextRequest, NextResponse } from "next/server";
import { redeemCode } from "@/lib/api-keys";
import { CORS, codeMatches, ownResource, preflight } from "@/lib/mcp/oauth";
import { requestOrigin } from "@/lib/request-origin";

const headers = { ...CORS, "Cache-Control": "no-store", Pragma: "no-cache" };
const no = (error: string, error_description: string) => NextResponse.json({ error, error_description }, { status: 400, headers });

/* The app swaps its one-time code for a key. */
export async function POST(req: NextRequest) {
  const form = new URLSearchParams(await req.text().catch(() => ""));
  if (form.get("grant_type") !== "authorization_code") return no("unsupported_grant_type", "Use authorization_code.");
  const resource = form.get("resource");
  if (resource && !ownResource(resource, requestOrigin(req.headers))) return no("invalid_target", "That is not the Prominelle MCP address.");
  const code = form.get("code") ?? "";
  if (!codeMatches(code, { clientId: form.get("client_id") ?? "", redirect: form.get("redirect_uri"), verifier: form.get("code_verifier") ?? "" }))
    return no("invalid_grant", "This sign-in expired or doesn't match. Connect again.");
  const key = await redeemCode(code).catch(() => null);
  if (!key) return no("invalid_grant", "This sign-in was already used or expired. Connect again.");
  return NextResponse.json({ access_token: key, token_type: "Bearer" }, { headers });
}
export const OPTIONS = preflight;
