import { after, NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { findClient } from "@/lib/clients";
import { runFactsCheck } from "@/lib/moves/facts-check";
import { FACTS_JOB_STALE_MS, defaultFacts, getFacts, setFactsJob } from "@/lib/moves/store";
import { loadBrandContext, syncMoves } from "@/lib/moves/sync";

/* Facts check: is ChatGPT right about your price, plans, free plan,
   features, and which company you are? Reads your site and the tracked
   answers, plus two fresh questions in the real ChatGPT app, then turns
   every wrong claim into a "Fix what AI gets wrong" move.

   A background job (18 Dec): the click returns at once, the work runs
   after the response, and the page polls. It can no longer hang a
   request for 6 minutes; a job older than 8 minutes counts as failed.
   POST { domain }      → { job }            start (or the running job)
   GET  ?domain=…       → { job, check }     poll */

export const maxDuration = 300;

const recent = new Map<string, number>();

function jobView(job: { status: "running" | "failed"; startedAt: string; error?: string } | null | undefined) {
  if (!job) return null;
  if (job.status === "running" && Date.now() - Date.parse(job.startedAt) > FACTS_JOB_STALE_MS) {
    return { status: "failed" as const, startedAt: job.startedAt, error: "The last check didn't finish. Run it again." };
  }
  return job;
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const client = await findClient(user.id, req.nextUrl.searchParams.get("domain") ?? "");
  if (!client) return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  const facts = await getFacts(user.id, client.id).catch(() => null);
  return NextResponse.json({ job: jobView(facts?.checkJob), check: facts?.check ?? null });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { domain?: unknown } | null;
  const client = typeof body?.domain === "string" ? await findClient(user.id, body.domain) : null;
  if (!client) return NextResponse.json({ error: "Brand not found" }, { status: 404 });

  const saved = await getFacts(user.id, client.id).catch(() => null);
  const running = jobView(saved?.checkJob);
  if (running?.status === "running") return NextResponse.json({ job: running });

  /* one live check per brand every 10 minutes (each asks ChatGPT twice) */
  const k = `${user.id}|${client.domain}`;
  if (Date.now() - (recent.get(k) ?? 0) < 10 * 60_000) return NextResponse.json({ error: "A check ran a few minutes ago. Try again in 10 minutes." }, { status: 429 });

  const ctx = await loadBrandContext(user.id, client).catch(() => null);
  if (!ctx) return NextResponse.json({ error: "Run a scan first: the check reads your ChatGPT answers." }, { status: 400 });
  recent.set(k, Date.now());

  const base = saved ?? defaultFacts(client);
  const job = { status: "running" as const, startedAt: new Date().toISOString() };
  try {
    await setFactsJob(user.id, client.id, base, job);
  } catch {
    recent.delete(k);
    return NextResponse.json({ error: "Couldn't start the check. Try again." }, { status: 500 });
  }

  after(async () => {
    try {
      const check = await runFactsCheck(user.id, client, ctx.model, ctx.facts, { live: true });
      /* new wrong facts become moves right away */
      await syncMoves(user.id, client, { ...ctx, facts: { ...ctx.facts, check } }).catch((err) => console.error("[facts-check] sync:", err));
    } catch (err) {
      console.error("[facts-check]", err);
      recent.delete(k);
      await setFactsJob(user.id, client.id, base, { status: "failed", startedAt: job.startedAt, error: "The check didn't finish. Try again." }).catch(() => {});
    }
  });
  return NextResponse.json({ job });
}
