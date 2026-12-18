import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { liveEngineEnabled, readChatGPTSnapshot, triggerChatGPT, type EngineAnswer } from "@/lib/brightdata";
import { findClient } from "@/lib/clients";
import { getPlanId } from "@/lib/entitlements";
import { rateLimit } from "@/lib/rate-limit";
import { isLookalike } from "@/lib/report-metrics";
import { matchesBrand } from "@/lib/scoring";
import { UNRANKED, answerPositions } from "@/lib/verdict";

/* "Ask once now": one question in the real ChatGPT app, right now, before
   deciding to track it. One Bright Data record.
   An answer can take 3+ minutes, so nothing waits on it:
   POST { domain, question } → { job }      (starts the ask)
   POST { job }              → { pending } or { answer }  (the page polls)
   The job is signed, so it only reads back for the person who started it. */

export const maxDuration = 60;
const JOB_MAX_MS = 8 * 60_000;

function sign(data: string): string {
  return createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "spotlit-dev").update(data).digest("base64url");
}
function makeJob(p: { id: string; uid: string; domain: string; question: string; at: number }): string {
  const data = Buffer.from(JSON.stringify(p)).toString("base64url");
  return `${data}.${sign(data)}`;
}
function readJob(job: string, uid: string): { id: string; domain: string; question: string; at: number } | null {
  const [data, mac] = job.split(".");
  if (!data || !mac) return null;
  const want = Buffer.from(sign(data));
  const got = Buffer.from(mac);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const p = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as { id: string; uid: string; domain: string; question: string; at: number };
    return p.uid === uid ? p : null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { domain?: unknown; question?: unknown; job?: unknown } | null;
  if (typeof body?.job === "string") return poll(user.id, body.job);
  const client = typeof body?.domain === "string" ? await findClient(user.id, body.domain) : null;
  if (!client) return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  const question = typeof body?.question === "string" ? body.question.replace(/\s+/g, " ").trim() : "";
  if (question.length < 8 || question.length > 200) return NextResponse.json({ error: "Write a question of 8 to 200 characters." }, { status: 400 });
  if (!liveEngineEnabled()) return NextResponse.json({ error: "ChatGPT answers aren't connected here." }, { status: 503 });

  const free = (await getPlanId(user.id).catch(() => "free")) === "free";
  const ok = free ? rateLimit(`ask:${user.id}`, 3, 86_400_000).ok : rateLimit(`ask:${user.id}`, 10, 3_600_000).ok;
  if (!ok) return NextResponse.json({ error: free ? "Free includes 3 asks a day. Pro asks more." : "That's a lot of asks this hour. Try again later." }, { status: 429 });

  try {
    const id = await triggerChatGPT({ prompt: question, country: "us" });
    return NextResponse.json({ job: makeJob({ id, uid: user.id, domain: client.domain, question, at: Date.now() }) });
  } catch (err) {
    console.error("[prompts/ask]", err);
    return NextResponse.json({ error: "Couldn't reach ChatGPT right now. Try again in a few minutes." }, { status: 502 });
  }
}

async function poll(uid: string, token: string) {
  const job = readJob(token, uid);
  if (!job) return NextResponse.json({ error: "That ask expired. Ask again." }, { status: 400 });
  const client = await findClient(uid, job.domain);
  if (!client) return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  const st = await readChatGPTSnapshot(job.id);
  if (st.state === "running") {
    if (Date.now() - job.at > JOB_MAX_MS) return NextResponse.json({ error: "ChatGPT didn't answer in time. Try again in a few minutes." }, { status: 504 });
    return NextResponse.json({ pending: true });
  }
  if (st.state === "failed" || !st.answer?.text) return NextResponse.json({ error: "ChatGPT didn't give a usable answer. Try again." }, { status: 502 });
  return NextResponse.json({ answer: judgeAnswer(client, job.question, st.answer) });
}

function judgeAnswer(client: NonNullable<Awaited<ReturnType<typeof findClient>>>, question: string, a: EngineAnswer) {
  const brand = client.brand?.brandName || client.brandName || client.displayName || client.domain;
  const own = client.domain.toLowerCase().replace(/^www\./, "");
  const hosts = [...(a.links ?? []).map((l) => l.url), ...a.citations.map((c) => c.url)].map((u) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "").toLowerCase();
    } catch {
      return "";
    }
  });
  const confusedWith = !hosts.some((h) => h === own || h.endsWith("." + own)) ? hosts.find((h) => h && isLookalike(h, own, brand)) ?? null : null;
  const named = matchesBrand(a.text, brand) && !confusedWith;
  const rivals = client.competitors.map((r) => r.name).filter((n) => matchesBrand(a.text, n));
  const places = answerPositions(a.text, [brand, ...rivals]);
  const place = named ? places.get(brand) : undefined;
  return {
    question,
    named,
    place: place && place !== UNRANKED ? place : null,
    confusedWith,
    rivals,
    searched: a.webSearch,
    sources: a.citations.slice(0, 6).map((c) => ({ url: c.url, domain: c.domain || "", title: c.title || c.url })),
    text: a.text.slice(0, 2500),
  };
}
