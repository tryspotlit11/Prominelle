/* ── Ask AI: the brand agent (Improve, 18 Dec) ─────────────────────────
   Peec's agent, kept to what moves the needle. It already knows the
   brand's tracking data (which buyer questions it loses and to whom, the
   pages ChatGPT cites, the moves, the facts, the receipts), so the founder
   never pastes context. It answers "what do I do?", explains, and writes
   the finished thing (LinkedIn post, outreach email, page outline, fix
   prompt), linking to the right Improve page or move. It never invents
   facts, never claims results, and never sends, posts or publishes. */

import { ungroundedQuery } from "@/lib/gemini";
import { getFocusBrand } from "@/lib/focus-brand";
import { lostPrompts, splitIssues } from "./rules";
import { listMoves } from "./store";
import { loadBrandContext } from "./sync";
import { GOAL_LABEL, goalOf, isTalk, type BrandFacts, type Move } from "./types";

export interface AgentTurn {
  role: "user" | "assistant";
  text: string;
}

export interface AgentStarter {
  title: string;
  /** the finding behind it, one line */
  detail: string;
  /** what is sent */
  ask: string;
}

export interface AgentBrand {
  brand: string;
  domain: string;
  ready: boolean;
  /** What to ask first, built from the brand's own data. */
  starters: AgentStarter[];
}

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

function factsText(f: BrandFacts): string {
  return (
    [
      f.what && `What it is: ${f.what}`,
      f.who && `Who it's for: ${f.who}`,
      f.price && `Price: ${f.price}`,
      f.plans && `Plans: ${f.plans}`,
      f.freePlan && `Free plan / trial: ${f.freePlan}`,
      f.integrations && `Integrations: ${f.integrations}`,
      f.security && `Security: ${f.security}`,
      f.differentiators.length ? `Why people pick it: ${f.differentiators.join("; ")}` : "",
      f.proof && `Proof: ${f.proof}`,
      f.notes && `Other facts: ${f.notes}`,
      f.sender && `Founder name: ${f.sender}`,
    ]
      .filter(Boolean)
      .join("\n") || "(no facts saved yet: ask for any fact you need, or point to Improve → Facts)"
  );
}

function moveLine(m: Move): string {
  const t = m.evidence.targets.length;
  const state = m.status === "measuring" ? "live, measuring" : m.status === "done" ? `done (${m.verdict ?? "measured"})` : m.status === "in_progress" ? "on to-do" : "suggested";
  return `- [${m.title}](/app/moves/${m.id}) · ${GOAL_LABEL[goalOf(m)]} · ${state} · ${t} question${t === 1 ? "" : "s"} · ~${m.effortMin} min${m.draft ? " · draft ready" : ""}`;
}

/** Everything the agent knows, as plain text. Null when there is no scan. */
async function brandContext(ownerId: string): Promise<{ text: string; meta: AgentBrand } | null> {
  const focus = await getFocusBrand();
  const client = focus?.client ?? null;
  if (!client) return null;
  const brand = client.brand?.brandName || client.brandName || client.displayName || client.domain;
  const ctx = await loadBrandContext(ownerId, client).catch(() => null);
  if (!ctx) return { text: "", meta: { brand, domain: client.domain, ready: false, starters: [] } };
  const { model, facts } = ctx;
  const moves = await listMoves(ownerId, client.domain).catch(() => [] as Move[]);
  const you = model.you.name;
  const asked = model.prompts.filter((p) => p.kind !== "Your brand");
  const runs = asked.reduce((s, p) => s + p.runs, 0);
  const named = asked.reduce((s, p) => s + p.named, 0);
  const lost = lostPrompts(model).sort((a, b) => a.named / Math.max(1, a.runs) - b.named / Math.max(1, b.runs));
  const won = asked.filter((p) => p.runs > 0 && p.named / p.runs >= 0.5);
  const rivals = model.brands.filter((b) => b.name !== you).sort((a, b) => b.mentions - a.mentions).slice(0, 6);
  /* never a rival's own site: nobody lists a competitor there */
  const rivalSites = model.brands.filter((b) => b.name !== you && b.domain).map((b) => b.domain!.replace(/^www\./, ""));
  const ofRival = (d: string) => rivalSites.some((r) => d === r || d.endsWith(`.${r}`));
  const gaps = model.citations.filter((c) => c.kind !== "owned" && !c.mentionsYou && !ofRival(c.domain.replace(/^www\./, ""))).sort((a, b) => b.cited - a.cited).slice(0, 8);
  const owned = model.citations.filter((c) => c.kind === "owned").sort((a, b) => b.cited - a.cited).slice(0, 5);
  const open = moves.filter((m) => m.status === "new" || m.status === "in_progress").sort((a, b) => b.score - a.score).slice(0, 12);
  const live = moves.filter((m) => m.status === "measuring" || m.status === "done").slice(0, 8);
  const check = facts.check;
  const other = model.confusions[0]?.domain ?? null;
  const wrong = splitIssues(check?.issues ?? [], other, check?.pricingReadable);

  const text = [
    `BRAND: ${brand} (${client.domain})`,
    `VISIBILITY: named in ${named} of ${runs} real ChatGPT answers (${pct(named, runs)}%) to ${asked.length} buyer questions (questions that don't mention ${brand}).`,
    rivals.length ? `NAMED INSTEAD: ${rivals.map((r) => `${r.name} ${r.coverage}%`).join(", ")}` : "",
    lost.length
      ? `QUESTIONS ${brand.toUpperCase()} LOSES (named in under half the answers), worst first:\n${lost
          .slice(0, 12)
          .map((p) => `- "${p.question}" · ${p.kind} · named ${p.named}/${p.runs} · ChatGPT names: ${p.competitors.slice(0, 4).map((c) => c.name).join(", ") || "nobody"} · write a page: /app/content/new?prompt=${encodeURIComponent(p.key)} · LinkedIn article: /app/content/new?prompt=${encodeURIComponent(p.key)}&format=linkedin`)
          .join("\n")}`
      : "QUESTIONS LOST: none right now.",
    won.length ? `QUESTIONS IT WINS: ${won.slice(0, 6).map((p) => `"${p.question}" (${p.named}/${p.runs})`).join("; ")}` : "",
    gaps.length ? `PAGES CHATGPT CITES THAT DON'T NAME ${brand.toUpperCase()} (get-listed targets):\n${gaps.map((c) => `- ${c.title || c.url} (${c.domain}) · cited ${c.cited}× · ${c.url}`).join("\n")}` : "",
    owned.length ? `ITS OWN PAGES CHATGPT CITES:\n${owned.map((c) => `- ${c.url} · cited ${c.cited}×`).join("\n")}` : `ITS OWN PAGES CHATGPT CITES: none yet.`,
    model.confusions.length ? `CONFUSED WITH: ${model.confusions.map((c) => `${c.domain} (${c.answers} answers)`).join(", ")}` : "",
    check ? `FACTS CHECK (${check.checkedAt.slice(0, 10)}): ${wrong.mine.length ? wrong.mine.map((i) => `ChatGPT says "${i.aiSays}" but true is "${i.truth}"`).join("; ") : "no wrong facts about the brand itself"}${wrong.theirs.length ? `. THESE LIKELY DESCRIBE ${other}, A DIFFERENT COMPANY (the fix is the identity move, not editing the pricing page): ${wrong.theirs.map((i) => `"${i.aiSays}"`).join("; ")}` : ""}` : "FACTS CHECK: not run yet (Improve → Facts).",
    `FACTS (the only facts you may state about ${brand}):\n${factsText(facts)}`,
    open.length ? `OPEN MOVES (best first):\n${open.map(moveLine).join("\n")}` : "OPEN MOVES: none.",
    live.length ? `LIVE / MEASURED MOVES:\n${live.map(moveLine).join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const topRival = rivals[0]?.name;
  const topLost = lost[0]?.question;
  /* the first site to pitch is the first "Get listed" recommendation, already checked by the rules */
  const pitch = open.find((m) => m.type === "cited_page" && !isTalk(m) && m.evidence.page);
  const starters: AgentStarter[] = [
    { title: "What should I do first?", detail: open[0]?.title ?? "The next best step from your data", ask: open[0] ? `My list starts with “${open[0].title}”. Why this one first, and how do I do it?` : "What should I do first, and why?" },
    {
      title: topRival ? `Why ${topRival} and not ${brand}?` : `Where is ${brand} missing?`,
      detail: `${brand} is named in ${named} of ${runs} answers${topRival ? `, ${topRival} most often` : ""}`,
      ask: topRival ? `Why does AI pick ${topRival} over ${brand}, and what would change that?` : `Where is ${brand} missing in AI answers?`,
    },
    wrong.mine.length
      ? { title: "Fix what AI gets wrong", detail: `${wrong.mine.length} wrong ${wrong.mine.length === 1 ? "fact" : "facts"} about ${brand}`, ask: "What does AI get wrong about us, and how do I fix it?" }
      : { title: "Write a LinkedIn post", detail: topLost ? `“${topLost}”` : "Answers a question your buyers ask", ask: topLost ? `Write a LinkedIn post for “${topLost}”` : "Write a LinkedIn post that answers a buyer question" },
    pitch?.evidence.page
      ? { title: "Write an email to get listed", detail: `${pitch.evidence.page.domain}, read by AI ${pitch.evidence.page.cited} ${pitch.evidence.page.cited === 1 ? "time" : "times"}`, ask: `Write the email to get ${brand} listed on ${pitch.evidence.page.domain}` }
      : { title: "Which page should I improve?", detail: "The page most likely to get you named", ask: "Which of my pages should I improve first?" },
  ];
  return { text, meta: { brand, domain: client.domain, ready: true, starters } };
}

export async function agentMeta(ownerId: string): Promise<AgentBrand | null> {
  const c = await brandContext(ownerId);
  return c?.meta ?? null;
}

export async function brandAgentReply(ownerId: string, history: AgentTurn[]): Promise<string> {
  const c = await brandContext(ownerId);
  if (!c) return "Add a brand and run a scan first. I work from your real ChatGPT answers.";
  if (!c.meta.ready) return `I need one scan of ${c.meta.brand} before I can help: I work from your real ChatGPT answers. Run a scan, then ask me again.`;
  const convo = history
    .slice(-12)
    .map((t) => `${t.role === "user" ? "FOUNDER" : "YOU"}: ${t.text.slice(0, 3000)}`)
    .join("\n\n");
  const prompt = `You are Prominelle's AI for the founder of ${c.meta.brand}. Your one job: help ${c.meta.brand} get named in ChatGPT and AI answers, and grow in Google, using the tracking data below. You know this data; never ask the founder to paste it.

WHAT WORKS (use this to prioritise; it is from 2025–26 research)
1. Get listed: ChatGPT names brands it has already seen on other sites. Pitch the cited pages that skip the brand (offer something useful; never buy links).
2. Answer pages: one page per lost buyer question, answer in the first 2–3 sentences (comparison, alternatives, use-case, pricing table).
3. Refresh pages ChatGPT already reads with real new facts (not just a new date).
4. Fix wrong facts: once the source changes, answers update in about a week.
5. LinkedIn articles from the founder's own profile: mostly Copilot and Perplexity cite them; ChatGPT rarely now. Advice, not ads.
6. Useful replies in Reddit threads AI already reads, always saying you work on the product (Gemini and Google AI Mode read them; ChatGPT rarely).
7. Reviews on G2/Capterra; YouTube videos only help Google's AI answers.
Avoid: mass AI articles, buying links, fake reviews, llms.txt as a fix.

THE DATA
${c.text}

RULES
- Answer in short, plain English that someone new to this understands at once; no jargon (if the founder writes in Roman Urdu, answer in simple Roman Urdu). Lead with the answer. Under 120 words, unless you are writing a post, email or page. Use numbers from THE DATA.
- End advice with one last line, exactly: Next: [what they click, 2 to 5 words](/app/…) using the best link below. One link only. Leave this line out when you wrote a post, email or page to paste.
- When you recommend something, link to where it is done, using the exact links in THE DATA: a move (/app/moves/…), a write link (/app/content/new?…), or a page: /app/moves (Recommendations), /app/moves?tab=listed (Get listed), /app/moves?tab=talk (Join conversations: Reddit and LinkedIn threads AI reads), /app/moves?tab=facts (Fix AI's mistakes), /app/content (Content), /app/site (Site check). Markdown links only.
- When asked to write (LinkedIn post or article, outreach email, page outline, fix prompt for Cursor or Claude Code), write the final thing in full, ready to paste. Emails: a Subject: line, then the body, with [blanks] for anything personal you don't know.
- Never invent numbers, customers, prices, features, quotes or results, for ${c.meta.brand} OR its rivals (don't state a rival's price unless it is in THE DATA). If a fact you need isn't in FACTS, ask ONE short question, or write [blank].
- You can't send, post, publish or change anything yourself; say what the founder clicks. Never promise rankings or results.
- Asked what to do first or next: give ONE thing, the first of OPEN MOVES not already discussed, with why in one or two sentences. Not a list.
- Don't repeat THE DATA back in full. At most 3 recommendations at a time.

CONVERSATION
${convo}

YOU:`;
  const raw = await ungroundedQuery(prompt, { maxTokens: 3000, temperature: 0.4, timeoutMs: 60_000, maxAttempts: 2 });
  return raw.replace(/^\s*YOU:\s*/i, "").trim().slice(0, 12000);
}
