import { NextRequest, NextResponse } from "next/server";
import { ownerOfKey } from "@/lib/api-keys";
import { TOOLS, ToolError, callTool } from "@/lib/mcp/tools";
import { rateLimit } from "@/lib/rate-limit";

/* ── Spotlit MCP server (18 Dec, step 7) ─────────────────────────────
   Streamable HTTP, stateless, JSON responses (no SSE stream): enough for
   Claude Code, Cursor, VS Code and Windsurf. Auth: a personal key from
   Settings → Connections, sent as "Authorization: Bearer sl_…".
   Spec: https://modelcontextprotocol.io/specification/2025-06-18 */

export const maxDuration = 60;

const VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const INSTRUCTIONS =
  "Spotlit tracks whether ChatGPT names a brand for its buyers' questions, using real ChatGPT answers. " +
  "Start with get_visibility, then list_moves for what to do. get_move returns a ready fix prompt: do the change in this codebase, show the diff, and only after it is published call mark_move_live. " +
  "Never invent facts about the brand: use get_facts.";

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };

const ok = (id: Rpc["id"], result: unknown) => ({ jsonrpc: "2.0", id: id ?? null, result });
const fail = (id: Rpc["id"], code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

async function handle(owner: string, msg: Rpc): Promise<object | null> {
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return fail(msg?.id, -32600, "Invalid request");
  const isNote = msg.id === undefined || msg.id === null;
  switch (msg.method) {
    case "initialize": {
      const asked = String(msg.params?.protocolVersion ?? "");
      return ok(msg.id, {
        protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "spotlit", title: "Spotlit", version: "1.0.0" },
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
        const data = await callTool(owner, name, args);
        return ok(msg.id, { content: [{ type: "text", text: JSON.stringify(data, null, 2) }], structuredContent: Array.isArray(data) ? { items: data } : data });
      } catch (err) {
        if (err instanceof ToolError) return ok(msg.id, { content: [{ type: "text", text: err.message }], isError: true });
        console.error("[mcp]", name, err);
        return ok(msg.id, { content: [{ type: "text", text: "Spotlit couldn't do that right now. Try again." }], isError: true });
      }
    }
    default:
      if (msg.method.startsWith("notifications/")) return null;
      return isNote ? null : fail(msg.id, -32601, `Method not found: ${msg.method}`);
  }
}

function unauthorized() {
  return NextResponse.json(fail(null, -32001, "Add your Spotlit key: Authorization: Bearer sl_… (Settings → Connections)."), {
    status: 401,
    headers: { "WWW-Authenticate": 'Bearer realm="spotlit"' },
  });
}

export async function POST(req: NextRequest) {
  const auth = req.headers.get("authorization") ?? "";
  const key = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  const owner = key ? await ownerOfKey(key).catch(() => null) : null;
  if (!owner) return unauthorized();
  if (!rateLimit(`mcp:${owner}`, 120, 60_000).ok) return NextResponse.json(fail(null, -32000, "Too many requests. Wait a minute."), { status: 429 });

  const body = (await req.json().catch(() => undefined)) as Rpc | Rpc[] | undefined;
  if (body === undefined) return NextResponse.json(fail(null, -32700, "Parse error"), { status: 400 });
  if (Array.isArray(body)) {
    const out = (await Promise.all(body.slice(0, 20).map((m) => handle(owner, m)))).filter(Boolean);
    return out.length ? NextResponse.json(out) : new NextResponse(null, { status: 202 });
  }
  const res = await handle(owner, body);
  return res ? NextResponse.json(res) : new NextResponse(null, { status: 202 });
}

/* no server-to-client stream: tell clients to use POST only */
export async function GET() {
  return new NextResponse(null, { status: 405, headers: { Allow: "POST" } });
}

export async function DELETE() {
  return new NextResponse(null, { status: 405, headers: { Allow: "POST" } });
}
