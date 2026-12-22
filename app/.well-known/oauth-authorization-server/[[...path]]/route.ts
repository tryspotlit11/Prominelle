import { NextRequest, NextResponse } from "next/server";
import { CORS, preflight } from "@/lib/mcp/oauth";
import { requestOrigin } from "@/lib/request-origin";

/* Where to register, ask and swap (RFC 8414). */
export async function GET(req: NextRequest) {
  const origin = requestOrigin(req.headers);
  return NextResponse.json(
    {
      issuer: origin,
      authorization_endpoint: `${origin}/oauth/authorize`,
      token_endpoint: `${origin}/oauth/token`,
      registration_endpoint: `${origin}/oauth/register`,
      revocation_endpoint: `${origin}/oauth/revoke`,
      response_types_supported: ["code"],
      response_modes_supported: ["query"],
      grant_types_supported: ["authorization_code"],
      token_endpoint_auth_methods_supported: ["none"],
      revocation_endpoint_auth_methods_supported: ["none"],
      code_challenge_methods_supported: ["S256"],
      authorization_response_iss_parameter_supported: true,
    },
    { headers: CORS },
  );
}
export const OPTIONS = preflight;
