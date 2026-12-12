/* End-to-end test of the moves system on one real brand (writes to the DB).

   1. sync: rules → moves table, this week's picks, receipts
   2. open the top pick: the agent writes its draft (AI + contact finder)
   3. start it ("I did it"): bet frozen, step check run
   4. put the move back as it was (in_progress, no bet), so a test never
      lands in the Fix Library
   Run: node scripts/moves-e2e.mjs <owner_id> <domain> */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = fileURLToPath(new URL("..", import.meta.url)).replace(/[\\/]$/, "");
for (const l of readFileSync(`${root}/.env.local`, "utf8").split(/\r?\n/).map((x) => x.trim())) {
  const i = l.indexOf("=");
  if (/^[A-Z0-9_]+=/.test(l)) process.env[l.slice(0, i)] = l.slice(i + 1).replace(/^["']|["']$/g, "");
}
const jiti = createJiti(import.meta.url, { alias: { "@": root }, fsCache: false });
/* lib/auth etc. import "server-only"-style modules through next; stub what the libs need */
const [owner, domain] = process.argv.slice(2);

const { findClient } = await jiti.import("@/lib/clients.ts");
const { syncMoves, isoWeek } = await jiti.import("@/lib/moves/sync.ts");
const { openMove, startMove } = await jiti.import("@/lib/moves/actions.ts");
const { updateMove } = await jiti.import("@/lib/moves/store.ts");

const client = await findClient(owner, domain);
if (!client) throw new Error("brand not found");
let t = Date.now();
const moves = await syncMoves(owner, client);
const week = isoWeek();
console.log(`sync: ${moves.length} moves in ${Date.now() - t} ms; statuses`, moves.reduce((a, m) => ((a[m.status] = (a[m.status] ?? 0) + 1), a), {}));
const picks = moves.filter((m) => m.pickedWeek === week);
console.log("this week:", picks.map((m) => `[${m.type}] ${m.title}`));

const target = picks.find((m) => m.type === "cited_page") ?? picks[0];
t = Date.now();
const opened = await openMove(target.id, owner);
console.log(`\nopen "${opened.title}" (${Date.now() - t} ms), draft by ${opened.draft?.writtenBy}, status ${opened.status}`);
if (opened.draft?.email) console.log(`to: ${opened.draft.email.to}\nhint: ${opened.draft.email.contactHint}\nsubject: ${opened.draft.email.subject}\n---\n${opened.draft.email.body}\n---`);
if (opened.draft?.workOrder) console.log("work order:", opened.draft.workOrder.slice(0, 300));

t = Date.now();
const started = await startMove(target.id, owner, null);
console.log(`\nstart (${Date.now() - t} ms): status ${started.status}, bet`, started.bet && { before: started.bet.before, bar: started.bet.bar, due: started.bet.dueAt }, "\ncheck:", started.check);

await updateMove(target.id, owner, { status: "in_progress", bet: null, started_at: null, check_result: null, result: null, verdict: null });
console.log("\nreset the test move to in_progress");
