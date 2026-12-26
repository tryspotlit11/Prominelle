import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { returnAgentMessage, takeAgentMessage } from "@/lib/ai-usage";
import { brandAgentReply, type AgentTurn } from "@/lib/moves/brand-agent";

/* POST { messages: [{ role, text }] } → { reply }
   Ask AI (Improve). The conversation lives in the browser; each call
   sends the last turns and the server adds the brand's tracking data. */

export const maxDuration = 60;

const hits = new Map<string, number[]>();
function allowed(userId: string): boolean {
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter((t) => now - t < 3_600_000);
  if (recent.length >= 40) return false;
  recent.push(now);
  hits.set(userId, recent);
  return true;
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as { messages?: unknown } | null;
  const messages = (Array.isArray(b?.messages) ? b.messages : [])
    .filter((m): m is AgentTurn => Boolean(m) && typeof m === "object" && (m.role === "user" || m.role === "assistant") && typeof m.text === "string")
    .slice(-14)
    .map((m) => ({ role: m.role, text: m.text.slice(0, 4000) }));
  if (!messages.length || messages[messages.length - 1].role !== "user" || !messages[messages.length - 1].text.trim()) {
    return NextResponse.json({ error: "Type a question." }, { status: 400 });
  }
  if (!allowed(user.id)) return NextResponse.json({ error: "That's a lot of messages this hour. Try again later." }, { status: 429 });
  const allowance = await takeAgentMessage(user.id);
  if (!allowance.ok) return NextResponse.json({ error: allowance.message, upgradeUrl: "/app/settings/plan" }, { status: 402 });
  try {
    return NextResponse.json({ reply: await brandAgentReply(user.id, messages), left: allowance.left });
  } catch (err) {
    await returnAgentMessage(user.id);
    console.error("[agent] reply failed:", err);
    return NextResponse.json({ error: "The AI is busy. Try again in a minute." }, { status: 503 });
  }
}
