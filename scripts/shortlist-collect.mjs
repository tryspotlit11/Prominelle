/* Picks up shortlist answers that Bright Data finished after
   scripts/shortlist-run.mjs stopped waiting for them.

   On 16 Dec Bright Data took 15+ minutes for many records, so the runner
   gave up and some records finished later. Those records are already paid
   for. This lists the ChatGPT snapshots since a time, waits for the running
   ones, and saves every finished answer whose question is in
   lib/shortlists/questions.json and whose snapshot is not saved yet.

   Run:  node scripts/shortlist-collect.mjs 2026-12-15T23:30:00Z [maxMinutes]
   Cost: none (reads records that already exist). */

import { connect, API, DATASET, headers, sleep, QUESTIONS, load, save, toRun, nextRun } from "./shortlist-lib.mjs";

const [since, maxMin = "30"] = process.argv.slice(2);
if (!since) throw new Error("Pass the start time, e.g. 2026-12-15T23:30:00Z");
const deadline = Date.now() + Number(maxMin) * 60_000;
const byPrompt = new Map(QUESTIONS.map((q) => [q.question, q]));
const files = new Map(QUESTIONS.map((q) => [q.slug, load(q)]));
const known = new Set([...files.values()].flatMap((d) => d.runs.map((r) => r.snapshot)));
const dead = new Set();

async function list() {
  const res = await connect(`${API}/snapshots?dataset_id=${DATASET}&limit=200`, { headers });
  if (!res.ok) throw new Error(`snapshots ${res.status}`);
  return (await res.json()).filter((s) => s.created >= since);
}

for (;;) {
  const snaps = await list();
  for (const s of snaps.filter((s) => s.status === "ready" && !known.has(s.id) && !dead.has(s.id))) {
    const res = await connect(`${API}/snapshot/${s.id}?format=json`, { headers });
    if (res.status === 202) continue;
    const recs = await res.json();
    const rec = Array.isArray(recs) ? recs[0] : null;
    const q = rec && byPrompt.get(rec.prompt || rec.input?.prompt);
    const d = q && files.get(q.slug);
    const run = d && toRun(rec, nextRun(d), s.id, q.slug);
    if (!run) {
      dead.add(s.id);
      continue;
    }
    d.runs.push(run);
    known.add(s.id);
    save(d);
    console.log(`${q.slug}: saved run ${run.run} (${d.runs.length} total) from ${s.id}`);
  }
  const running = snaps.filter((s) => s.status === "running").length;
  if (running === 0 || Date.now() > deadline) {
    console.log(`Done. Still running: ${running}.`);
    for (const d of files.values()) console.log(`  ${d.slug}: ${d.runs.length} answers`);
    break;
  }
  await sleep(30_000);
}
