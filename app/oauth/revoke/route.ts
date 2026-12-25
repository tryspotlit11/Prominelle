import { NextRequest } from "next/server";
import { revokeByKey } from "@/lib/api-keys";
import { CORS, preflight } from "@/lib/mcp/oauth";

/* "Log out" in the AI app turns its key off here too (RFC 7009). */
export async function POST(req: NextRequest) {
  const token = new URLSearchParams(await req.text().catch(() => "")).get("token") ?? "";
  await revokeByKey(token).catch(() => undefined);
  return new Response(null, { status: 200, headers: CORS });
}
export const OPTIONS = preflight;
