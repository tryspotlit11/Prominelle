import { NextRequest, NextResponse } from "next/server";
import { CORS, preflight } from "@/lib/mcp/oauth";
import { requestOrigin } from "@/lib/request-origin";

/* "Who signs people in for this MCP server?" (RFC 9728). Asked for both
   /mcp and the older /api/mcp. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const path = ((await params).path ?? []).join("/") || "mcp";
  if (path !== "mcp" && path !== "api/mcp") return NextResponse.json({ error: "not_found" }, { status: 404, headers: CORS });
  const origin = requestOrigin(req.headers);
  return NextResponse.json(
    { resource: `${origin}/${path}`, resource_name: "Prominelle", authorization_servers: [origin], bearer_methods_supported: ["header"], resource_documentation: `${origin}/docs` },
    { headers: CORS },
  );
}
export const OPTIONS = preflight;
