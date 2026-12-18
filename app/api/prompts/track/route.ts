import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { addExtraPrompt, findClient, removeExtraPrompt } from "@/lib/clients";
import { RESEARCH_TOPICS } from "@/lib/prompt-research";
import { MAX_PROMPTS } from "@/lib/scan-setup";
import { listBrandScans } from "@/lib/moves/store";

/* Add a question to the brand's tracked set: the next scan (or weekly
   rescan) asks it, and every scan after.
   POST   { domain, question, topic? } → { added }
   DELETE { domain, question }          → { added } */

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { domain?: unknown; question?: unknown; topic?: unknown } | null;
  const client = typeof body?.domain === "string" ? await findClient(user.id, body.domain) : null;
  if (!client) return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  const question = typeof body?.question === "string" ? body.question.replace(/\s+/g, " ").trim() : "";
  if (question.length < 8 || question.length > 200) return NextResponse.json({ error: "Write a question of 8 to 200 characters." }, { status: 400 });
  const topic = (RESEARCH_TOPICS as readonly string[]).includes(String(body?.topic)) ? String(body?.topic) : "Your questions";

  const latest = (await listBrandScans(user.id, client.domain, 1).catch(() => []))[0];
  const tracked = latest?.questions.length ?? 0;
  if (tracked + client.extraPrompts.length >= MAX_PROMPTS + 1) {
    return NextResponse.json({ error: `You track ${MAX_PROMPTS} questions already, the most per brand. Remove one first.` }, { status: 400 });
  }
  const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (latest?.questions.some((q) => key(q.question) === key(question))) return NextResponse.json({ error: "You already track this question." }, { status: 400 });
  try {
    const added = await addExtraPrompt(client, { question, topic, addedAt: new Date().toISOString() });
    return NextResponse.json({ added });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Couldn't save the question." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { domain?: unknown; question?: unknown } | null;
  const client = typeof body?.domain === "string" ? await findClient(user.id, body.domain) : null;
  if (!client || typeof body?.question !== "string") return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  try {
    return NextResponse.json({ added: await removeExtraPrompt(client, body.question) });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Couldn't remove it." }, { status: 500 });
  }
}
