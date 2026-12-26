import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { findClient } from "@/lib/clients";
import { RESEARCH_TOPICS } from "@/lib/prompt-research";
import { TrackingError, trackQuestions, untrackQuestion, type TrackedSet } from "@/lib/tracking";

/* The brand's tracked questions (lib/tracking.ts): what the next scan and
   every scan after it asks.
   POST   { domain, question, topic? } → start asking it
   DELETE { domain, question }         → stop asking it (old answers stay)
   Both → { added: waiting for the next scan, used, limit } */

const TOPICS: readonly string[] = [...RESEARCH_TOPICS, "Your brand"];
const out = (t: TrackedSet) => NextResponse.json({ added: t.pending, used: t.used, limit: t.limit });

async function read(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return { error: NextResponse.json({ error: "Not signed in" }, { status: 401 }) };
  const body = (await req.json().catch(() => null)) as { domain?: unknown; question?: unknown; topic?: unknown } | null;
  const client = typeof body?.domain === "string" ? await findClient(user.id, body.domain) : null;
  if (!client) return { error: NextResponse.json({ error: "Brand not found" }, { status: 404 }) };
  const question = typeof body?.question === "string" ? body.question.replace(/\s+/g, " ").trim() : "";
  return { client, question, topic: TOPICS.includes(String(body?.topic)) ? String(body?.topic) : undefined };
}

function failed(err: unknown) {
  if (err instanceof TrackingError) return NextResponse.json({ error: err.message }, { status: 400 });
  console.error("[prompts/track]", err);
  return NextResponse.json({ error: "That didn't work. Try again." }, { status: 500 });
}

export async function POST(req: NextRequest) {
  const r = await read(req);
  if (r.error) return r.error;
  if (r.question.length < 8 || r.question.length > 200) return NextResponse.json({ error: "Write a question of 8 to 200 characters." }, { status: 400 });
  try {
    const { added, full, tracked } = await trackQuestions(r.client, [{ question: r.question, topic: r.topic }]);
    if (full.length) return NextResponse.json({ error: `${tracked.used} of ${tracked.limit} questions used for this brand. Stop one in the list above, or get more questions on Growth.` }, { status: 400 });
    if (!added.length) return NextResponse.json({ error: "You already track this question." }, { status: 400 });
    return out(tracked);
  } catch (err) {
    return failed(err);
  }
}

export async function DELETE(req: NextRequest) {
  const r = await read(req);
  if (r.error) return r.error;
  try {
    return out(await untrackQuestion(r.client, r.question));
  } catch (err) {
    return failed(err);
  }
}
