/* Dry run of the moves engine on one real brand (no writes).

   Loads a brand's saved scans with the service role, builds the report,
   runs the rules, then fakes a move started 3 scans ago to check the
   receipt maths. Prints the candidates and the judgement.

   Run: node scripts/moves-dry-run.mjs <owner_id> <domain> */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = fileURLToPath(new URL("..", import.meta.url));
const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[A-Z0-9_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^["']|["']$/g, "")]),
);
Object.assign(process.env, env);

const jiti = createJiti(import.meta.url, { alias: { "@": root.replace(/[\\/]$/, "") } });
const [owner, domain] = process.argv.slice(2);
if (!owner || !domain) throw new Error("usage: node scripts/moves-dry-run.mjs <owner_id> <domain>");

const { listBrandScans } = await jiti.import("@/lib/moves/store.ts");
const { buildReport, parseFilters } = await jiti.import("@/lib/report-metrics.ts");
const { buildCandidates, lostPrompts } = await jiti.import("@/lib/moves/rules.ts");
const { makeBet, judge } = await jiti.import("@/lib/moves/receipt.ts");
const { isoWeek } = await jiti.import("@/lib/moves/sync.ts");

const history = await listBrandScans(owner, domain);
console.log(`${domain}: ${history.length} scans, week ${isoWeek()}`);
const model = buildReport(history, parseFilters(undefined), Date.now(), []);
const lost = lostPrompts(model);
console.log(`prompts ${model.prompts.length}, lost ${lost.length}, citations ${model.citations.length}`);

const c = buildCandidates({ model, blockedBots: ["OAI-SearchBot"], coveredKeys: new Set(), hubClaimed: false });
const byType = {};
for (const x of c) byType[x.type] = (byType[x.type] ?? 0) + 1;
console.log("candidates by type:", byType);
for (const x of c.slice(0, 8)) console.log(`  ${x.score.toFixed(1).padStart(5)}  [${x.type}] ${x.title}\n         ${x.why}\n         targets: ${x.evidence.targets.map((t) => `${t.named}/${t.runs}${t.searched ? "s" : "m"}`).join(", ")}`);

/* receipt maths: pretend the top non-unblock move started just after the 4th-newest scan */
const m = c.find((x) => x.type !== "unblock" && x.evidence.targets.length);
if (m && history.length >= 2) {
  const startAt = Date.parse(history[Math.min(history.length - 1, 2)].createdAt) + 1000;
  const bet = makeBet(m.type, m.evidence.targets, history, startAt);
  const j = judge(bet, history, m.evidence.page?.url ?? null, Date.now());
  console.log("\nbet:", { before: bet.before, bar: bet.bar, windowDays: bet.windowDays });
  console.log("judgement:", j);
}

if (process.env.DEBUG_MOVES) {
  const names = [...model.brands.map((b) => b.name), ...model.prompts.flatMap((p) => p.competitors.map((c) => c.name)), ...model.runs.flatMap((r) => Object.keys(r.places))];
  console.log("names:", [...new Set(names)].slice(0, 60));
  console.log(model.citations.filter((x) => /monday|slack/.test(x.domain)).map((x) => [x.domain, x.kind, x.title]));
}
