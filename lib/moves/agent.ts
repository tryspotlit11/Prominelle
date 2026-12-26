/* ── "Do it with AI": one move, one scoped helper (18 Dec, step 5) ────
   Peec's one-click agent, without the general chat: it already knows the
   move (why, the questions, who ChatGPT names, the page, the draft) and
   your brand facts. It asks only for what's missing, one short question
   at a time, then writes the final thing: the page text, the email, the
   edit, or the fix prompt. It never publishes, sends or posts. */

import { ungroundedQuery } from "@/lib/gemini";
import type { BrandFacts, Move, MoveDraft } from "./types";

export type ChatTurn = NonNullable<MoveDraft["chat"]>[number];

function factsText(f: BrandFacts): string {
  return [
    f.what && `What it is: ${f.what}`,
    f.who && `Who it's for: ${f.who}`,
    f.price && `Price: ${f.price}`,
    f.plans && `Plans: ${f.plans}`,
    f.freePlan && `Free plan / trial: ${f.freePlan}`,
    f.integrations && `Integrations: ${f.integrations}`,
    f.security && `Security: ${f.security}`,
    f.differentiators.length ? `Why people pick it: ${f.differentiators.join("; ")}` : "",
    f.proof && `Proof: ${f.proof}`,
    f.notes && `Other facts:\n${f.notes}`,
    f.sender && `Signs emails as: ${f.sender}`,
  ]
    .filter(Boolean)
    .join("\n") || "(no facts saved yet: ask for the one you need)";
}

function moveText(m: Move): string {
  const e = m.evidence;
  const d = m.draft;
  return [
    `Move: ${m.title}`,
    `Why: ${m.why}`,
    e.targets.length ? `Buyer questions it is for:\n${e.targets.map((t) => `- "${t.question}" (named in ${t.named} of ${t.runs} ChatGPT answers)`).join("\n")}` : "",
    e.rivals.length ? `ChatGPT names instead: ${e.rivals.map((r) => r.name).join(", ")}` : "",
    e.page ? `Page: ${e.page.title} (${e.page.url})` : "",
    e.claim ? `Wrong claim: ChatGPT says "${e.claim.aiSays}". Truth: ${e.claim.truth}` : "",
    e.facts.length ? `Evidence:\n${e.facts.map((f) => `- ${f}`).join("\n")}` : "",
    d?.workOrder ? `Current fix prompt:\n${d.workOrder.slice(0, 2500)}` : "",
    d?.email ? `Current email draft (to ${d.email.to ?? "unknown"}):\nSubject: ${d.email.subject}\n${d.email.body.slice(0, 1500)}` : "",
    d?.edits?.length ? `Suggested page edits:\n${d.edits.map((x) => `- ${x.where}: ${x.text}${x.answer ? ` (founder said: ${x.answer})` : ""}`).join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export async function agentReply(m: Move, brand: string, facts: BrandFacts, history: ChatTurn[]): Promise<string> {
  const convo = history
    .slice(-12)
    .map((t) => `${t.role === "user" ? "FOUNDER" : "YOU"}: ${t.text.slice(0, 3000)}`)
    .join("\n\n");
  const prompt = `You are Prominelle's assistant for ONE task: help the founder of ${brand} (${m.domain}) finish this move so ChatGPT names ${brand} more often.

THE MOVE
${moveText(m)}

BRAND FACTS (the only facts you may state about ${brand})
${factsText(facts)}

RULES
- Stay on this move. If asked something unrelated, say in one line that you only help with this move.
- Never invent numbers, customers, prices, features, reviews or quotes. If you need a fact you don't have, ask ONE short question and stop.
- When you have enough, write the final thing in full, ready to paste: page text in Markdown, an email (Subject: line, then the body), the edit, or a prompt for Cursor / Claude Code.
- Answer the buyer's question in the first 2–3 sentences of any page; say "${brand}", not "we", where it states key facts; be honest about rivals.
- You don't publish, send or post anything; the founder does. Don't claim results.
- Short, plain English. No preamble.

CONVERSATION
${convo}

YOU:`;
  const raw = await ungroundedQuery(prompt, { maxTokens: 2500, temperature: 0.4, timeoutMs: 60_000, maxAttempts: 2 });
  return raw.replace(/^\s*YOU:\s*/i, "").trim().slice(0, 9000);
}
