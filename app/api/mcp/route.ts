import { NextRequest, NextResponse } from "next/server";
import { ownerOfKey } from "@/lib/api-keys";
import { TOOLS, ToolError, callTool } from "@/lib/mcp/tools";
import { CORS, preflight } from "@/lib/mcp/oauth";
import { rateLimit } from "@/lib/rate-limit";
import { requestOrigin } from "@/lib/request-origin";

/* ── Prominelle MCP server (18 Dec, step 7) ─────────────────────────────
   Streamable HTTP, stateless, JSON responses (no SSE stream). People use
   the short address /mcp. Auth: the app opens Prominelle in the browser and
   the person presses Allow (lib/mcp/oauth.ts), or a personal key from
   Settings → Connections is sent as "Authorization: Bearer sl_…".
   Spec: https://modelcontextprotocol.io/specification/2025-06-18 */

export const maxDuration = 60;

const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const INSTRUCTIONS =
  "Prominelle tracks whether ChatGPT names a brand for its buyers' questions, using real ChatGPT answers. " +
  "For 'what should I do?', call list_moves, then get_move on the first one; get_visibility is for 'how am I doing?'. If the site's code is open here, apply the fix prompt and show the diff. Call mark_move_live only after the user says it is published or sent. " +
  "Answer in plain, short words for a busy founder: what to do, why, and the link. " +
  "Never invent facts about the brand: use get_facts.";

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };

const ok = (id: Rpc["id"], result: unknown) => ({ jsonrpc: "2.0", id: id ?? null, result });
const fail = (id: Rpc["id"], code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

async function handle(owner: string, msg: Rpc, origin: string): Promise<object | null> {
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return fail(msg?.id, -32600, "Invalid request");
  const isNote = msg.id === undefined || msg.id === null;
  switch (msg.method) {
    case "initialize": {
      const asked = String(msg.params?.protocolVersion ?? "");
      return ok(msg.id, {
        protocolVersion: VERSIONS.includes(asked) ? asked : "2025-06-18",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "prominelle", title: "Prominelle", version: "1.0.0" },
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return ok(msg.id, {});
    case "tools/list":
      return ok(msg.id, { tools: TOOLS });
    case "tools/call": {
      const name = String(msg.params?.name ?? "");
      const args = (msg.params?.arguments ?? {}) as Record<string, unknown>;
      if (!TOOLS.some((t) => t.name === name)) return fail(msg.id, -32602, `Unknown tool: ${name}`);
      try {
        const data = await callTool(owner, name, args, origin);
        return ok(msg.id, { content: [{ type: "text", text: JSON.stringify(data) }] });
      } catch (err) {
        if (err instanceof ToolError) return ok(msg.id, { content: [{ type: "text", text: err.message }], isError: true });
        console.error("[mcp]", name, err);
        return ok(msg.id, { content: [{ type: "text", text: "Prominelle couldn't do that right now. Try again." }], isError: true });
      }
    }
    default:
      if (msg.method.startsWith("notifications/")) return null;
      return isNote ? null : fail(msg.id, -32601, `Method not found: ${msg.method}`);
  }
}

function unauthorized(req: NextRequest, sent: boolean) {
  /* tells the AI app where to sign in */
  const meta = `${requestOrigin(req.headers)}/.well-known/oauth-protected-resource${req.nextUrl.pathname === "/api/mcp" ? "/api/mcp" : "/mcp"}`;
  return NextResponse.json(fail(null, -32001, sent ? "This Prominelle connection was removed. Sign in again." : "Sign in to Prominelle to connect."), {
    status: 401,
    headers: { ...CORS, "WWW-Authenticate": `Bearer ${sent ? 'error="invalid_token", ' : ""}resource_metadata="${meta}"` },
  });
}

export async function POST(req: NextRequest) {
  const auth = req.headers.get("authorization") ?? "";
  const key = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  let owner: string | null = null;
  try {
    owner = key ? await ownerOfKey(key) : null;
  } catch (err) {
    /* our database, not their key: never make them sign in again for it */
    console.error("[mcp] key check", err);
    return NextResponse.json(fail(null, -32000, "Prominelle is busy. Try again."), { status: 503, headers: CORS });
  }
  if (!owner) return unauthorized(req, Boolean(key));
  if (!rateLimit(`mcp:${owner}`, 120, 60_000).ok) return NextResponse.json(fail(null, -32000, "Too many requests. Wait a minute."), { status: 429 });

  const body = (await req.json().catch(() => undefined)) as Rpc | Rpc[] | undefined;
  if (body === undefined) return NextResponse.json(fail(null, -32700, "Parse error"), { status: 400 });
  if (Array.isArray(body)) {
    const out = (await Promise.all(body.slice(0, 20).map((m) => handle(owner, m, requestOrigin(req.headers))))).filter(Boolean);
    return out.length ? NextResponse.json(out, { headers: CORS }) : new NextResponse(null, { status: 202, headers: CORS });
  }
  const res = await handle(owner, body, requestOrigin(req.headers));
  return res ? NextResponse.json(res, { headers: CORS }) : new NextResponse(null, { status: 202, headers: CORS });
}

/* no server-to-client stream: tell clients to use POST only */
export async function GET() {
  return new NextResponse(null, { status: 405, headers: { Allow: "POST" } });
}

export const OPTIONS = preflight;

export async function DELETE() {
  return new NextResponse(null, { status: 405, headers: { Allow: "POST" } });
}
