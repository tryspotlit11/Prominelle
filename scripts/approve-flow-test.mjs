/* Approve flow, end to end, with a pretend WordPress and a pretend database.
   No network, no real data, nothing is published anywhere.
   Covers: the publish switch, publish → live check → undo, retries, edits
   made in WordPress, the Waiting for you list and what Ask AI may start.
   Run: node scripts/approve-flow-test.mjs */

import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = fileURLToPath(new URL("..", import.meta.url)).replace(/[\\/]$/, "");
process.env.PUBLISH_SECRET_KEY = "test-only";
const SITE = "https://blog.acme.test";
const OWNER = "owner-1";

/* ── pretend database: the few calls our stores make ── */
const db = { publish_connections: [], content_pieces: [], moves: [], clients: [], scans: [], brand_facts: [] };
function from(table) {
  const rows = (db[table] ??= []);
  const where = [];
  let op = "select";
  let payload;
  const hit = () => rows.filter((r) => where.every((f) => f(r)));
  const run = () => {
    if (op === "update") hit().forEach((r) => Object.assign(r, JSON.parse(JSON.stringify(payload))));
    return structuredClone(hit());
  };
  const q = {
    select: () => q, order: () => q, limit: () => q, not: () => q, gte: () => q, in: () => q, is: () => q,
    contains: (k, v) => (where.push((r) => Object.entries(v).every(([a, b]) => r[k]?.[a] === b)), q),
    eq: (k, v) => (where.push((r) => r[k] === v), q),
    update: (p) => ((op = "update"), (payload = p), q),
    maybeSingle: async () => ({ data: run()[0] ?? null, error: null }),
    single: async () => ({ data: run()[0] ?? null, error: null }),
    then: (ok, no) => Promise.resolve({ data: run(), error: null }).then(ok, no),
  };
  return q;
}

/* ── pretend WordPress ── */
const wp = { posts: new Map(), next: 10, clock: 0, canPublish: true, pageDown: 0, hold: false, calls: [], failPublish: false };
const stamp = () => `2026-12-31T00:00:${String(++wp.clock).padStart(2, "0")}`;
const view = (p) => ({ id: p.id, status: p.status, link: `${SITE}/${p.slug}/`, title: { raw: p.title }, modified_gmt: p.modified });
async function safeFetch(url, o = {}) {
  const u = new URL(url);
  const method = o.method ?? "GET";
  const out = (status, json) => ({ ok: status < 400, status, body: typeof json === "string" ? json : JSON.stringify(json), finalUrl: url });
  if (u.origin !== SITE) throw new Error(`unexpected host ${u.origin}`);
  if (u.pathname === "/wp-json/wp/v2/users/me") return out(200, { capabilities: { edit_posts: true, publish_posts: wp.canPublish } });
  const post = /^\/wp-json\/wp\/v2\/posts(?:\/(\d+))?$/.exec(u.pathname);
  if (post) {
    assert.match(o.headers.Authorization, /^Basic /);
    const body = o.body ? JSON.parse(o.body) : null;
    wp.calls.push(`${method} ${post[1] ?? "new"} ${body?.status ?? ""}`.trim());
    if (!post[1]) {
      const p = { id: wp.next++, ...body, modified: stamp() };
      wp.posts.set(String(p.id), p);
      return out(201, view(p));
    }
    const p = wp.posts.get(post[1]);
    if (!p) return out(404, {});
    if (method === "POST") {
      if (wp.failPublish && body.status === "publish") return out(500, {});
      Object.assign(p, body, wp.hold && body.status === "publish" ? { status: "pending" } : {}, { modified: stamp() });
    }
    return out(200, view(p));
  }
  const page = [...wp.posts.values()].find((p) => `/${p.slug}/` === u.pathname && p.status === "publish");
  if (!page || wp.pageDown-- > 0) return out(404, "");
  return out(200, `<html><body><main><h1>${page.title}</h1>${page.content}</main></body></html>`);
}

const dir = mkdtempSync(join(tmpdir(), "approve-"));
globalThis.__t = { from, safeFetch, owner: OWNER };
writeFileSync(join(dir, "admin.mjs"), "export const createAdminClient = () => ({ from: globalThis.__t.from });");
writeFileSync(join(dir, "auth.mjs"), "export const getCurrentUser = async () => globalThis.__t.owner ? { id: globalThis.__t.owner } : null;");
writeFileSync(join(dir, "net.mjs"), "export const safeFetch = (...a) => globalThis.__t.safeFetch(...a); export class BlockedHostError extends Error {} export const assertPublicHost = async () => {}; export const isPrivateAddress = () => false;");
const jiti = createJiti(import.meta.url, { alias: { "@/lib/supabase/admin": join(dir, "admin.mjs"), "@/lib/auth": join(dir, "auth.mjs"), "@/lib/net-guard": join(dir, "net.mjs"), "@": root }, fsCache: false });

let passed = 0;
const test = async (name, fn) => {
  await fn();
  passed += 1;
  console.log(`ok  ${name}`);
};
/* the 0 / 3 / 6 s waits for a slow cache are real in the route: skip them here */
const realTimeout = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms, ...a) => realTimeout(fn, Math.min(ms ?? 0, 5), ...a);

try {
  const { seal } = await jiti.import("@/lib/publish.ts");
  const live = await jiti.import("@/app/api/publish/live/route.ts");
  const conns = await jiti.import("@/app/api/publish/route.ts");
  const { unfilled, canUndo } = await jiti.import("@/lib/content/golive.ts");
  const { waitingItems, waitingCount, startedPages } = await jiti.import("@/lib/moves/waiting.ts");
  const { claimsDone, takeAction } = await jiti.import("@/lib/moves/agent-actions.ts");
  const { DRAFT_VERSION } = await jiti.import("@/lib/moves/types.ts");
  const { actionLabel, contentHref, missedAnswers, writeRequest } = await jiti.import("@/lib/moves/links.ts");

  const move = (id, over = {}) => ({ id, owner_id: OWNER, client_id: null, domain: "acme.test", key: `page:${id}`, type: "answer_page", status: "in_progress", title: `Write ${id}`, why: "", score: 5, effort_min: 20, evidence: { targets: [{ key: "q1", question: "best crm?", named: 1, runs: 6, searched: true }], rivals: [], facts: [] }, draft: null, created_at: "", updated_at: "", ...over });
  const M1 = "11111111-1111-4111-8111-111111111111";
  const reset = (piece = {}, conn = {}) => {
    db.publish_connections = [{ id: "c1", owner_id: OWNER, kind: "wordpress", label: "WordPress · blog.acme.test", site_url: SITE, config: { username: "sam", allowPublish: true }, secret: seal("abcd efgh"), created_at: "", last_used_at: null, ...conn }];
    db.content_pieces = [{ id: "p1", owner_id: OWNER, domain: "acme.test", mode: "write", prompt: "best crm?", prompt_key: "q1", keyword: "crm", format: "listicle", settings: { moveId: M1 }, stage: "ready", title: "The best CRM for small teams", body: "Short answer.\n\n## Why\n\nBecause.", meta: { slug: "best-crm", description: "d", seoTitle: "t" }, faq: [], versions: [], status: "draft", created_at: "", updated_at: "2026-12-31", ...piece }];
    db.moves = [move(M1)];
    Object.assign(wp, { posts: new Map(), canPublish: true, pageDown: 0, hold: false, calls: [], failPublish: false });
  };
  const call = async (fn, body) => {
    const res = await fn({ json: async () => body });
    return { status: res.status, ...(await res.json()) };
  };
  const publish = () => call(live.POST, { pieceId: "p1", connectionId: "c1" });
  const undo = () => call(live.DELETE, { pieceId: "p1" });
  const piece = () => db.content_pieces[0];

  await test("off by default: nothing is published until the switch is on", async () => {
    reset({}, { config: { username: "sam" } });
    const r = await publish();
    assert.equal(r.status, 400);
    assert.match(r.error, /Turn on publishing/);
    assert.ok(![...wp.posts.values()].some((p) => p.status === "publish"));
  });
  await test("the switch checks the WordPress user may publish", async () => {
    reset({}, { config: { username: "sam" } });
    wp.canPublish = false;
    assert.equal((await call(conns.PATCH, { id: "c1", allowPublish: true })).status, 400);
    assert.ok(!db.publish_connections[0].config.allowPublish);
    wp.canPublish = true;
    const r = await call(conns.PATCH, { id: "c1", allowPublish: true });
    assert.equal(r.connection.config.allowPublish, true);
    assert.equal(r.connection.secret, undefined);
    assert.equal(db.publish_connections[0].config.username, "sam");
  });
  await test("signed out, or another person's page: refused", async () => {
    reset();
    globalThis.__t.owner = null;
    assert.equal((await publish()).status, 401);
    globalThis.__t.owner = "someone-else";
    assert.equal((await publish()).status, 404);
    assert.equal((await undo()).status, 404);
    globalThis.__t.owner = OWNER;
    assert.equal(wp.calls.length, 0);
  });
  await test("publish: one post, checked live, the move starts measuring", async () => {
    reset();
    const r = await publish();
    assert.equal(r.verified, true, r.problem ?? r.error);
    assert.equal(wp.posts.size, 1);
    assert.equal([...wp.posts.values()][0].status, "publish");
    assert.equal(piece().status, "published");
    assert.equal(piece().published_url, `${SITE}/best-crm/`);
    assert.equal(db.moves[0].status, "measuring");
    assert.equal(db.moves[0].live_url, `${SITE}/best-crm/`);
    assert.equal((await publish()).status, 400);
    assert.equal(wp.posts.size, 1);
  });
  await test("undo: post back to draft, move back to the to-do; publishing again reuses it", async () => {
    assert.equal((await undo()).status, 200);
    assert.equal([...wp.posts.values()][0].status, "draft");
    assert.equal(piece().status, "draft");
    assert.equal(piece().settings.live, undefined);
    assert.equal(db.moves[0].status, "in_progress");
    assert.equal(db.moves[0].bet, null);
    assert.equal((await publish()).verified, true);
    assert.equal(wp.posts.size, 1);
  });
  await test("undo works with the switch off, and when the post is already gone", async () => {
    db.publish_connections[0].config.allowPublish = false;
    wp.posts.clear();
    assert.equal((await undo()).status, 200);
    assert.equal(piece().status, "draft");
    assert.equal((await undo()).status, 400);
  });
  await test("undo closes after 30 days", () => {
    const at = (d) => new Date(Date.now() - d * 86_400_000).toISOString();
    assert.equal(canUndo({ live: { at: at(29) } }), true);
    assert.equal(canUndo({ live: { at: at(31) } }), false);
    assert.equal(canUndo({}), false);
  });
  await test("a slow cache: checked again; if it never opens, said honestly", async () => {
    reset();
    wp.pageDown = 1;
    assert.equal((await publish()).verified, true);
    reset();
    wp.pageDown = 9;
    const r = await publish();
    assert.equal(r.verified, false);
    assert.ok(r.problem);
    assert.equal(piece().status, "draft");
    assert.ok(piece().settings.live);
    assert.equal(db.moves[0].status, "in_progress");
    assert.equal((await undo()).status, 200);
  });
  await test("a failure halfway never makes a second post", async () => {
    reset();
    wp.failPublish = true;
    assert.equal((await publish()).status, 400);
    wp.failPublish = false;
    assert.equal((await publish()).verified, true);
    assert.equal(wp.posts.size, 1);
  });
  await test("held for review by WordPress: not called live", async () => {
    reset();
    wp.hold = true;
    const r = await publish();
    assert.equal(r.status, 400);
    assert.equal(piece().settings.live, undefined);
  });
  await test("edited in WordPress: their words win; untouched: our newest text goes", async () => {
    reset();
    wp.failPublish = true;
    await publish();
    wp.failPublish = false;
    const post = [...wp.posts.values()][0];
    Object.assign(post, { title: "The best CRM for tiny teams", content: "<p>mine</p>", modified: stamp() });
    const r = await publish();
    assert.equal(r.verified, true, r.problem);
    assert.equal(post.content, "<p>mine</p>");
    assert.match(r.note, /changes you made/);
    reset();
    wp.failPublish = true;
    await publish();
    wp.failPublish = false;
    piece().body = "Newer text.\n\n## Why\n\nBecause.";
    await publish();
    assert.match([...wp.posts.values()][0].content, /Newer text/);
  });
  await test("draft deleted in WordPress: sent again once", async () => {
    reset();
    wp.failPublish = true;
    await publish();
    wp.failPublish = false;
    wp.posts.clear();
    assert.equal((await publish()).verified, true);
    assert.equal(wp.posts.size, 1);
  });
  await test("two clicks at once: one post", async () => {
    reset();
    const both = await Promise.all([publish(), publish()]);
    assert.equal(both.filter((r) => r.verified).length, 1);
    assert.equal(wp.posts.size, 1);
  });
  await test("never published: improved pages, LinkedIn, unfinished drafts, open gaps", async () => {
    for (const p of [{ mode: "optimize" }, { format: "linkedin" }, { stage: "writing" }, { body: "It costs [add your price] a month." }]) {
      reset(p);
      assert.equal((await publish()).status, 400);
      assert.equal(wp.calls.length, 0);
    }
    assert.equal(unfilled({ title: "", body: "See [your account](https://a.co) and `[add x]`." }), null);
  });

  await test("Waiting for you: only finished work, once each, best first", () => {
    const toMove = (r) => ({ ...r, ownerId: r.owner_id, effortMin: r.effort_min, outreach: r.outreach ?? null, bet: r.bet ?? null, check: r.check ?? null });
    const draft = (d) => ({ writtenBy: "ai", writtenAt: "2026-12-30", v: DRAFT_VERSION, ...d });
    const email = draft({ email: { to: "a@b.co", subject: "s", body: "b", contactHint: null } });
    const list = [
      move("a", { draft: draft({ steps: [] }) }),
      move("b", { type: "cited_page", score: 9, draft: email }),
      move("c", { type: "cited_page", score: 7, draft: { ...email, v: 1 } }),
      move("d", { type: "cited_page", status: "dismissed", draft: email }),
      move("e", { evidence: { kind: "improve_page", targets: [], rivals: [], facts: [] }, draft: draft({ edits: [{ id: "1", kind: "rewrite" }, { id: "2", kind: "needs_fact" }] }) }),
      move("f", { type: "cited_page", evidence: { kind: "conversation", targets: [], rivals: [], facts: [] }, draft: draft({ reply: { text: "hi" } }) }),
      move("g", { type: "cited_page", status: "measuring", check: { pitchedAt: new Date(Date.now() - 8 * 86_400_000).toISOString() } }),
      move("h", { type: "cited_page", status: "measuring", check: { pitchedAt: new Date(Date.now() - 40 * 86_400_000).toISOString() } }),
    ].map(toMove);
    const p = (id, over) => ({ id, title: null, prompt: "q", stage: "ready", status: "draft", format: "listicle", mode: "write", settings: {}, publishedUrl: null, updatedAt: "2026", promptKey: null, ...over });
    const items = waitingItems(list, [p("w", { stage: "writing", settings: { moveId: "a" } }), p("r", {}), p("l", { settings: { verifiedLiveAt: "x" } }), p("s", { stage: "outline" })]);
    assert.deepEqual(items.map((i) => i.id), ["piece:w", "piece:r", "move:b", "move:e", "move:f", "move:g", "piece:s"]);
    assert.equal(waitingCount(items), 5);
    assert.match(items.find((i) => i.id === "move:e").detail, /1 edit ready · 1 fact only you know/);
    assert.equal(startedPages([p("w", { stage: "writing", settings: { moveId: "a" } })]).a.label, "Writing…");
  });
  await test("one click: the task's link becomes the same request", () => {
    const m = { ...move(M1), evidence: { ...move(M1).evidence, kind: "compare", rival: "Peec" } };
    const r = writeRequest(contentHref(m));
    assert.deepEqual({ k: r.promptKey, m: r.moveId, f: r.format, a: r.auto, o: r.once }, { k: "q1", m: M1, f: "comparison", a: true, o: true });
    assert.match(r.settings.notes, /Peec/);
    assert.equal(actionLabel(m), "Write comparison");
    assert.equal(missedAnswers(m), 5);
    assert.equal(writeRequest("/app/content/new"), null);
  });
  await test("the goal line uses the same bar as the verdict", async () => {
    const { goalLine } = await jiti.import("@/lib/moves/receipt.ts");
    const bet = (named, runs, bar) => ({ before: { named, runs }, bar, windowDays: 28 });
    assert.match(goalLine(bet(1, 12, 0.233)), /in 1 of 12 answers\. Goal: at least 3 of 12 within 28 days/);
    assert.match(goalLine(bet(0, 0, 1 / 3)), /at least 1 of 3/);
    assert.match(goalLine(bet(6, 6, 1)), /keep it that way/);
  });
  await test("Ask AI: may only offer known work, in our words", () => {
    const open = { ...move(M1), effortMin: 20 };
    const data = { moves: [open], model: { prompts: [{ key: "s:best crm", question: "best crm?" }] }, domain: "acme.test", startedMoves: new Set() };
    const hit = takeAction(`Good one to do.\nAction: write ${M1}`, data);
    assert.equal(hit.text, "Good one to do.");
    assert.equal(hit.action.title, open.title);
    assert.equal(hit.action.request.url, "/api/content");
    assert.equal(takeAction(`Sure.\nAction: write s%3Abest%20crm`, data).action.request.body.promptKey, "s:best crm");
    assert.equal(takeAction("x\nAction: write 22222222-2222-4222-8222-222222222222", data).action, null);
    assert.equal(takeAction(`x\nAction: write ${M1}`, { ...data, startedMoves: new Set([M1]) }).action, null);
    for (const bad of [`publish ${M1}`, `send_email ${M1}`, "delete everything"]) assert.equal(takeAction(`x\nAction: ${bad}`, data).action, null);
    assert.equal(takeAction("Take action: write more often.", data).action, null);
    assert.equal(takeAction("x\n**Action:** facts", data).action.kind, "facts");
  });
  await test("Ask AI: a false \"done\" is caught, normal advice is not", () => {
    for (const t of ["Done! Yeh task aapke to-do list mein add ho gaya hai.", "I've added it to your to-do.", "The page has been published.", "Maine ye list mein daal diya hai."]) assert.equal(claimsDone(t), true, t);
    for (const t of ["Yes, it is worth your time.", "Main ye page aap ke liye likh deta hoon.", "I can write this one for you.", "Peec is named in 78% of answers.", "Get this done first: it fixes 3 questions."]) assert.equal(claimsDone(t), false, t);
  });
  console.log(`\n${passed} checks passed`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
