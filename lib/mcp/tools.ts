/* ── Prominelle MCP tools (18 Dec, step 7) ───────────────────────────────
   What the founder's own AI can do with their Prominelle data. Read-mostly:
   the one write is "mark a move live" (the same as the app's button).
   Every tool is scoped to the key's owner. Numbers are the same as the
   app's (one model: lib/report-metrics.ts). */

import { MoveInputError, openMove, startMove } from "@/lib/moves/actions";
import { getFacts, getMove, listMoves } from "@/lib/moves/store";
import { isoWeek, loadBrandContext } from "@/lib/moves/sync";
import { GOAL_LABEL, awaitingListing, goalOf, type Move } from "@/lib/moves/types";
import { listClients, type Client } from "@/lib/clients";

export interface ToolDef {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean; destructiveHint?: boolean; idempotentHint?: boolean; openWorldHint?: boolean };
  /** ChatGPT reads this per tool: sign in first. */
  securitySchemes?: { type: "oauth2"; scopes: string[] }[];
}

const READ = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };

const domainArg = { domain: { type: "string", description: "The brand's website, e.g. example.com. Optional: defaults to your first brand." } };

const DEFS: ToolDef[] = [
  { name: "list_brands", title: "List brands", description: "The brands (websites) you track in Prominelle.", inputSchema: { type: "object", properties: {} }, annotations: READ },
  {
    name: "get_visibility",
    title: "Get AI visibility",
    description: "How often ChatGPT names the brand for its buyer questions (visibility %), average position, share of voice, the rivals named most, and the trend per scan. Real ChatGPT answers.",
    inputSchema: { type: "object", properties: { ...domainArg } },
    annotations: READ,
  },
  {
    name: "list_prompts",
    title: "List tracked questions",
    description: "Every buyer question tracked, with how many answers named the brand, its position, and who ChatGPT names instead. Use the key with get_answers.",
    inputSchema: { type: "object", properties: { ...domainArg, only_lost: { type: "boolean", description: "Only questions where the brand is named in under half the answers." } } },
    annotations: READ,
  },
  {
    name: "get_answers",
    title: "Read ChatGPT's answers",
    description: "The latest real ChatGPT answers to one tracked question, with the pages it cited.",
    inputSchema: { type: "object", properties: { ...domainArg, prompt_key: { type: "string", description: "The question key from list_prompts." } }, required: ["prompt_key"] },
    annotations: READ,
  },
  {
    name: "list_sources",
    title: "List cited sources",
    description: "The websites and pages ChatGPT cites for these questions: how often, what kind (your site, competitor, review site, list), and whether they mention the brand. Gaps = cited often, don't mention you.",
    inputSchema: { type: "object", properties: { ...domainArg, gaps_only: { type: "boolean" } } },
    annotations: READ,
  },
  {
    name: "list_moves",
    title: "List moves",
    description: "Prominelle's moves: concrete things to do so ChatGPT names the brand more (pages to write or improve, sites to get on, wrong facts to fix), best first. Start with the first one. Share each move's link.",
    inputSchema: { type: "object", properties: { ...domainArg, status: { type: "string", enum: ["open", "live", "done", "all"], description: "open (default) = not started; live = measuring." } } },
    annotations: READ,
  },
  {
    name: "get_move",
    title: "Get a move",
    description: "One move in full: why (questions, rivals, page) and its ready draft: a fix prompt, an email, a snippet or page edits. Writes the draft first if it's missing (up to 30 seconds). With the site's code at hand, apply the fix prompt and show the diff. An email is for the user to send themselves.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: "The move id from list_moves." } }, required: ["id"] },
    /* not read-only: it saves a draft when one is missing */
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "get_facts",
    title: "Get brand facts",
    description: "The brand facts the founder confirmed (what it is, who it's for, price, plans, integrations, proof) and the last Facts check: what ChatGPT gets wrong.",
    inputSchema: { type: "object", properties: { ...domainArg } },
    annotations: READ,
  },
  {
    name: "mark_move_live",
    title: "Mark a move live",
    description: "Only when the user says the change is published, or the email was sent: Prominelle checks it and starts measuring whether ChatGPT names the brand more.",
    inputSchema: { type: "object", properties: { id: { type: "string" }, live_url: { type: "string", description: "The published page, when the move is a page." } }, required: ["id"] },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
];

export const TOOLS: ToolDef[] = DEFS.map((t) => ({ ...t, securitySchemes: [{ type: "oauth2", scopes: [] }] }));

export class ToolError extends Error {}

const pct = (n: number) => Math.round(n);

async function brandOf(ownerId: string, domain: unknown): Promise<Client> {
  const clients = (await listClients(ownerId)).filter((c) => c.status !== "archived");
  if (!clients.length) throw new ToolError("No brands yet. Scan a site in Prominelle first.");
  if (typeof domain === "string" && domain.trim()) {
    const d = domain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
    const c = clients.find((x) => x.domain.toLowerCase().replace(/^www\./, "") === d);
    if (!c) throw new ToolError(`No tracked brand for ${d}. Tracked: ${clients.map((x) => x.domain).join(", ")}`);
    return c;
  }
  return clients[0];
}

async function contextOf(ownerId: string, domain: unknown) {
  const client = await brandOf(ownerId, domain);
  const ctx = await loadBrandContext(ownerId, client);
  if (!ctx) throw new ToolError(`No scans yet for ${client.domain}.`);
  return { client, ...ctx };
}

function moveSummary(m: Move, origin: string) {
  return { id: m.id, title: m.title, goal: GOAL_LABEL[goalOf(m)], status: m.status === "in_progress" ? "to_do" : m.status, this_week: m.pickedWeek === isoWeek(), minutes: m.effortMin, draft_ready: Boolean(m.draft), link: `${origin}/app/moves/${m.id}` };
}

export async function callTool(ownerId: string, name: string, args: Record<string, unknown>, origin: string): Promise<unknown> {
  switch (name) {
    case "list_brands": {
      const clients = (await listClients(ownerId)).filter((c) => c.status !== "archived");
      return clients.map((c) => ({ domain: c.domain, name: c.brand?.brandName || c.brandName || c.displayName || c.domain, tracking: c.trackingEnabled, last_rescan: c.lastRescanAt }));
    }
    case "get_visibility": {
      const { client, model } = await contextOf(ownerId, args.domain);
      const you = model.brands.find((b) => b.isYou);
      return {
        brand: model.you.name,
        domain: client.domain,
        answers: model.answers,
        branded_question_excluded: model.brandedExcluded,
        visibility_pct: you ? pct(you.coverage) : 0,
        named_in: you?.mentions ?? 0,
        avg_position: you?.avgPosition ? Math.round(you.avgPosition * 10) / 10 : null,
        share_of_voice_pct: you ? pct(you.share) : 0,
        rivals: model.brands.filter((b) => !b.isYou).slice(0, 8).map((b) => ({ name: b.name, domain: b.domain, visibility_pct: pct(b.coverage) })),
        trend: model.timeline.map((t) => ({ date: t.date.slice(0, 10), visibility_pct: pct(t.values[model.you.name] ?? 0), answers: t.you.answers })),
        confused_with: model.confusions.map((c) => c.domain),
        scans_in_range: model.scans.length,
      };
    }
    case "list_prompts": {
      const { model } = await contextOf(ownerId, args.domain);
      return model.prompts
        .filter((p) => !args.only_lost || (p.kind !== "Your brand" && p.named / Math.max(1, p.runs) < 0.5))
        .map((p) => ({ key: p.key, question: p.question, topic: p.kind, named: p.named, answers: p.runs, avg_position: p.avgPosition ? Math.round(p.avgPosition * 10) / 10 : null, named_instead: p.competitors.slice(0, 4).map((c) => c.name) }));
    }
    case "get_answers": {
      const { model } = await contextOf(ownerId, args.domain);
      const key = String(args.prompt_key ?? "");
      const p = model.prompts.find((x) => x.key === key || x.question === key);
      if (!p) throw new ToolError("No question with that key. Use list_prompts.");
      return {
        question: p.question,
        answers: p.history.slice(0, 3).map((r) => ({ date: r.date.slice(0, 10), names_you: r.youNamed, confused_with: r.confusedWith ?? null, text: r.text.slice(0, 2500), sources: r.sources.slice(0, 8).map((s) => s.url) })),
      };
    }
    case "list_sources": {
      const { model } = await contextOf(ownerId, args.domain);
      return model.domains
        .filter((d) => !args.gaps_only || (!d.mentionsYou && d.kind !== "owned"))
        .slice(0, 30)
        .map((d) => ({ domain: d.domain, kind: d.kind, cited: d.cited, share_pct: pct(d.share), mentions_you: d.mentionsYou, questions: d.prompts, top_pages: model.citations.filter((c) => c.domain === d.domain).slice(0, 3).map((c) => c.url) }));
    }
    case "list_moves": {
      const client = await brandOf(ownerId, args.domain);
      const moves = await listMoves(ownerId, client.domain);
      const status = String(args.status ?? "open");
      const pick = moves.filter((m) =>
        status === "all" ? m.status !== "expired" : status === "live" ? m.status === "measuring" : status === "done" ? m.status === "done" : m.status === "new" || m.status === "in_progress",
      );
      const week = isoWeek();
      const first = (m: Move) => (m.pickedWeek === week ? 1 : 0);
      return pick.sort((a, b) => first(b) - first(a) || b.score - a.score).slice(0, 20).map((m) => moveSummary(m, origin));
    }
    case "get_move": {
      const found = await getMove(String(args.id ?? ""), ownerId).catch(() => null);
      if (!found) throw new ToolError("No move with that id. Use list_moves.");
      /* the same as opening it in the app: writes a missing or old draft */
      const m = (await openMove(found.id, ownerId).catch(() => null)) ?? found;
      return {
        ...moveSummary(m, origin),
        why: m.why,
        evidence: { questions: m.evidence.targets.map((t) => ({ question: t.question, named: t.named, answers: t.runs })), named_instead: m.evidence.rivals.map((r) => r.name), page: m.evidence.page ? { url: m.evidence.page.url, title: m.evidence.page.title, cited: m.evidence.page.cited, sells_its_own_tool: m.evidence.page.vendor ?? null } : null, facts: m.evidence.facts, wrong_claim: m.evidence.claim ?? null },
        draft: m.draft
          ? {
              fix_prompt: m.draft.workOrder ?? undefined,
              email: m.draft.email ? { to: m.draft.email.to, subject: m.draft.email.subject, body: m.draft.email.body, note: m.draft.email.contactHint ?? undefined, their_page: m.draft.link?.url } : undefined,
              snippet: m.draft.snippet ?? undefined,
              steps: m.draft.steps,
              page_edits: m.draft.edits?.map((e) => ({ where: e.where, now: e.now || undefined, text: e.text, needs_from_user: e.kind === "needs_fact" && !e.answer ? e.ask : undefined })),
              check_before_shipping: m.draft.checks,
            }
          : "The draft couldn't be written right now. Use the evidence, or open the link.",
        live_url: m.liveUrl,
        receipt: m.bet ? { before: m.bet.before, due: m.bet.dueAt.slice(0, 10), after: m.result?.after ?? null, verdict: m.verdict } : awaitingListing(m) ? { waiting: "Pitched. Measuring starts when their page lists you." } : null,
      };
    }
    case "get_facts": {
      const client = await brandOf(ownerId, args.domain);
      const f = await getFacts(ownerId, client.id);
      if (!f) return { saved: false, note: "No facts saved yet. Add them in Prominelle: Recommendations, Fix AI's mistakes." };
      const { check, checkJob: _job, alertScan: _a, ...facts } = f;
      void _job;
      void _a;
      return { facts, facts_check: check ? { checked: check.checkedAt.slice(0, 10), wrong: check.issues.map((i) => ({ topic: i.topic, chatgpt_says: i.aiSays, truth: i.truth })), right: check.right, identity: check.identity ?? null } : null };
    }
    case "mark_move_live": {
      try {
        const m = await startMove(String(args.id ?? ""), ownerId, typeof args.live_url === "string" ? args.live_url : undefined);
        if (!m) throw new ToolError("No move with that id. Use list_moves.");
        return { ...moveSummary(m, origin), live_check: m.check?.label ?? null, measuring_until: m.bet?.dueAt.slice(0, 10) ?? null, note: awaitingListing(m) ? "Waiting for their page to list you. Prominelle checks daily; measuring starts then." : undefined };
      } catch (err) {
        if (err instanceof MoveInputError) throw new ToolError(err.message);
        throw err;
      }
    }
    default:
      throw new ToolError(`Unknown tool: ${name}`);
  }
}

