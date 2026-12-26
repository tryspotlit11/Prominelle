/* ChatGPT Shortlist runner (16 Dec 2026).

   Asks each shortlist question in the real ChatGPT app through the same
   Bright Data scraper Prominelle's scans use (US, logged out, ChatGPT decides
   whether to search: "natural" mode). Saves each answer, its cited pages and
   searches to lib/shortlists/runs/<slug>.json. A person then lists the brands
   each answer named in lib/shortlists/checked.ts; only checked runs show.

   Run:  node scripts/shortlist-run.mjs            (every question up to 3 answers)
         node scripts/shortlist-run.mjs crm 6      (slugs containing "crm", up to 6)
   N is how many saved answers each question should have; only the missing
   ones are asked. Five requests run at a time. Bright Data can take 15+
   minutes per record; answers that arrive after this script stops waiting
   are picked up by scripts/shortlist-collect.mjs at no extra cost.
   Cost: 1 Bright Data record per answer. Needs BRIGHTDATA_API_KEY in .env.local. */

import { connect, API, DATASET, headers, sleep, QUESTIONS, load, save, toRun, nextRun } from "./shortlist-lib.mjs";

const [filter = "", runsArg = "3"] = process.argv.slice(2);
const RUNS = Number(runsArg) || 3;

async function trigger(prompt) {
  const input = [{ url: "https://chatgpt.com/", prompt, country: "US", index: 0 }];
  const res = await connect(`${API}/trigger?dataset_id=${DATASET}&include_errors=true`, {
    method: "POST",
    headers,
    body: JSON.stringify({ input }),
  });
  if (!res.ok) throw new Error(`trigger ${res.status}: ${(await res.text()).slice(0, 150)}`);
  return (await res.json()).snapshot_id;
}

async function read(id) {
  for (let i = 0; i < 120; i++) {
    await sleep(10_000);
    const p = await connect(`${API}/progress/${id}`, { headers });
    if (!p.ok) continue;
    const { status } = await p.json();
    if (status === "failed" || status === "canceled") return null;
    if (status !== "ready") continue;
    const s = await connect(`${API}/snapshot/${id}?format=json`, { headers });
    if (s.status === 202) continue;
    const recs = await s.json();
    return Array.isArray(recs) ? recs[0] : null;
  }
  return null;
}

const todo = QUESTIONS.filter((q) => q.slug.includes(filter));
const files = new Map(todo.map((q) => [q.slug, load(q)]));
const jobs = todo.flatMap((q) => Array.from({ length: Math.max(0, RUNS - files.get(q.slug).runs.length) }, () => q));
console.log(`Asking ${jobs.length} missing answers`);
let cursor = 0;
await Promise.all(
  Array.from({ length: 5 }, async () => {
    while (cursor < jobs.length) {
      const q = jobs[cursor++];
      try {
        const id = await trigger(q.question);
        const rec = await read(id);
        const d = files.get(q.slug);
        const run = toRun(rec, nextRun(d), id, q.slug);
        if (!run) throw new Error("no answer (still running or failed); try shortlist-collect.mjs later");
        d.runs.push(run);
        save(d);
        console.log(`${q.slug}: run ${run.run} saved (${d.runs.length}/${RUNS})`);
      } catch (e) {
        console.warn(`  ${q.slug}: ${e.message}`);
      }
    }
  }),
);
