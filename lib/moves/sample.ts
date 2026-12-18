/* ── Ask ChatGPT now, 3 times (18 Dec, step 8) ─────────────────────────
   One answer per question is a coin flip: ChatGPT's answers vary run to
   run. For a live move, "Ask now" asks each target question 3 times in
   the real ChatGPT app and records: named in X of 3, and how many of the
   answers cited the move's page (the page tracker). ~6 Bright Data
   records a press, so it's once a day per move.
   18 Dec: a background job. One ChatGPT answer can take 3+ minutes
   through Bright Data, so "Ask now" starts 6 snapshots and the page
   checks them every few seconds (startSample / readSample); no request
   waits on ChatGPT. */

import { liveEngineEnabled, readChatGPTSnapshot, triggerChatGPT, type EngineAnswer } from "@/lib/brightdata";
import { isLookalike } from "@/lib/report-metrics";
import { matchesBrand } from "@/lib/scoring";
import type { Move, MoveCheck } from "./types";

const RUNS = 3;
const norm = (u: string) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/[#?].*$/, "").replace(/\/$/, "");

export type SampleJob = NonNullable<MoveCheck["sampleJob"]>;
/** After this, unfinished asks are left out (never guessed). */
export const SAMPLE_JOB_MAX_MS = 8 * 60_000;

/** Start the asks: up to 2 questions × 3. Returns the job to store. */
export async function startSample(m: Move): Promise<SampleJob> {
  if (!liveEngineEnabled()) throw new Error("ChatGPT answers aren't connected here.");
  const targets = m.evidence.targets.slice(0, 2);
  if (!targets.length) throw new Error("This move has no questions to ask.");
  const runs = await Promise.all(
    targets.flatMap((t) => Array.from({ length: RUNS }, async () => ({ key: t.key, question: t.question, id: await triggerChatGPT({ prompt: t.question, country: "us" }) }))),
  );
  return { startedAt: new Date().toISOString(), runs };
}

/** One look at the job: null while answers are still coming. */
export async function readSample(m: Move, brand: string, job: SampleJob): Promise<NonNullable<MoveCheck["samples"]> | null> {
  const states = await Promise.all(job.runs.map((r) => readChatGPTSnapshot(r.id)));
  const late = Date.now() - Date.parse(job.startedAt) > SAMPLE_JOB_MAX_MS;
  if (!late && states.some((x) => x.state === "running")) return null;
  const page = m.liveUrl ?? m.evidence.page?.url ?? null;
  const own = m.domain.toLowerCase().replace(/^www\./, "");
  const at = new Date().toISOString();
  const keys = [...new Set(job.runs.map((r) => r.key))];
  return keys.map((key) => {
    const mine = job.runs
      .map((r, i) => (r.key === key && states[i].state === "ready" ? (states[i] as { answer: EngineAnswer | null }).answer : null))
      .filter((a): a is EngineAnswer => Boolean(a));
    let named = 0;
    let cited = 0;
    for (const a of mine) {
      const hosts = [...(a.links ?? []).map((l) => l.url), ...a.citations.map((c) => c.url)].map((u) => {
        try {
          return new URL(u).hostname.replace(/^www\./, "").toLowerCase();
        } catch {
          return "";
        }
      });
      const ownLinked = hosts.some((h) => h === own || h.endsWith("." + own));
      const confused = !ownLinked && hosts.some((h) => h && isLookalike(h, own, brand));
      if (matchesBrand(a.text, brand) && !confused) named += 1;
      if (page && a.citations.some((c) => norm(c.url) === norm(page))) cited += 1;
    }
    return { key, question: job.runs.find((r) => r.key === key)!.question, named, runs: mine.length, citedPage: cited, at };
  });
}
