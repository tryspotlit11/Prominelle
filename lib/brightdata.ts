import type { Citation } from "./gemini";
import { blocksToText, isCriteriaHead, type AnswerBlock, type AnswerLink } from "./answer-blocks";
import { parseAnswerHtml } from "./chatgpt-html";
import { isSiteRoot } from "./source-links";

/* Real answers from the ChatGPT app, collected by Bright Data's ChatGPT
   Scraper API: a real browser opens chatgpt.com, asks the question and
   returns what a person would see — answer, cited pages and the web
   searches ChatGPT ran. This replaces the simulated answer (Tavily search
   + our own LLM), which shares only 15–32% of brands with the real app.

   Docs: https://docs.brightdata.com/products/scrapers/chatgpt/introduction
   Billing is per successful record; the free tier is 5,000 a month. */

const API = "https://api.brightdata.com/datasets/v3";
const CHATGPT_DATASET = "gd_m7aof0k82r803d5bjm";

/* ── The three AIs (21 Dec) ──────────────────────────────────────────
   Every scan asks the same questions in three AI apps people really use.
   Ids from Bright Data's scraper list (docs.brightdata.com/scrapers.json,
   read 21 Dec): ChatGPT Search, Google AI Mode Search, Gemini Search.
   All three answer the same way: one input with a url, a prompt and an
   upper-case country, one record back with the answer and its sources. */
export type Engine = "chatgpt" | "google_ai_mode" | "gemini";

export const ENGINES: Engine[] = ["chatgpt", "google_ai_mode", "gemini"];

export const ENGINE_LABEL: Record<Engine, string> = {
  chatgpt: "ChatGPT",
  google_ai_mode: "Google AI Mode",
  gemini: "Gemini",
};

const DATASET: Record<Engine, string> = {
  chatgpt: CHATGPT_DATASET,
  google_ai_mode: "gd_mcswdt6z2elth3zqr2",
  gemini: "gd_mbz66arm2mf9cu856y",
};

const OTHER_FIELDS = ["prompt", "index", "country", "answer_text_markdown", "answer_text", "citations", "links_attached"];

export function isEngine(v: unknown): v is Engine {
  return typeof v === "string" && (ENGINES as string[]).includes(v);
}
/* One question per request, all in parallel. Measured live 8 Oct: a
   9-question batch took 206 s because one retried question landed two
   minutes after the other eight (all eight were done within ~30 s), and a
   batch only returns when its slowest record does. Separate requests let
   the fast answers arrive on their own. (Bright Data allows up to 20.) */
const SYNC_BATCH = 1;
/* The scan route has 300 s. Leave room for scoring, diagnostics and the
   save after the answers arrive. */
const DEFAULT_DEADLINE_MS = 200_000;
const POLL_MS = 5_000;
const STRAGGLER_GRACE_MS = 75_000;

export interface EngineAnswer {
  /** plain "N. Name — note" lines: what the scorer and brand reader read */
  text: string;
  /** the answer as ChatGPT laid it out, for display (absent when the
      capture had no usable HTML; the view then falls back to text) */
  blocks?: AnswerBlock[];
  /** links in the answer, mostly brands' official sites (for logos) */
  links?: AnswerLink[];
  citations: Citation[];
  /** The web searches ChatGPT ran for this answer (its query fan-out). */
  searchQueries: string[];
  /** null when the record didn't say */
  webSearch: boolean | null;
}

export interface EngineInput {
  prompt: string;
  /** lowercase ISO-2 market code ("us"); "global" or empty = no country */
  country?: string;
  /** ISO 639-1 answer language (Google AI Mode only); default English */
  language?: string;
}

/** Scans need a Bright Data key: ChatGPT is the only answer source. */
export function liveEngineEnabled(): boolean {
  return Boolean(process.env.BRIGHTDATA_API_KEY);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function authHeaders(): Record<string, string> {
  const key = process.env.BRIGHTDATA_API_KEY;
  if (!key) throw new Error("BRIGHTDATA_API_KEY not configured.");
  return { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
}

/* ChatGPT tags every outbound link with utm_source=chatgpt.com. Left in,
   the same page would count as two sources depending on where it was seen. */
function cleanUrl(raw: string): string {
  try {
    const u = new URL(raw);
    /* Gemini links jump to a quote ("#:~:text=…"): the page is the same */
    if (u.hash.startsWith("#:~:")) u.hash = "";
    for (const k of [...u.searchParams.keys()]) {
      if (k.startsWith("utm_")) u.searchParams.delete(k);
    }
    return u.toString();
  } catch {
    return raw;
  }
}

function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

type Rec = Record<string, unknown>;

function toCitations(list: unknown): Citation[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: Citation[] = [];
  for (const item of list) {
    const c = item as Rec;
    if (typeof c?.url !== "string") continue;
    const url = cleanUrl(c.url);
    const domain = domainOf(url);
    if (!domain || seen.has(url)) continue;
    seen.add(url);
    out.push({ url, title: typeof c.title === "string" ? c.title : "", domain });
  }
  return out;
}

function toQueries(v: unknown): string[] {
  const list = Array.isArray(v) ? v : typeof v === "string" ? [v] : [];
  return [...new Set(list.filter((q): q is string => typeof q === "string" && q.trim() !== "").map((q) => q.trim()))];
}

/* Real ChatGPT answers arrive as rich markdown: the shortlist is usually a
   table, numbers are escaped ("1\."), the whole answer is wrapped in one
   indented bullet, and source chips ("G2+1") trail sentences. Our scorer,
   brand reader and answer view all read "N. Name — note" lines (the shape
   the simulated engine writes), so the answer is rewritten into that shape:
   each table row becomes a numbered line, in the order ChatGPT listed it.
   Checked live 8 Oct on a CRM question: HubSpot, Pipedrive, HighLevel,
   Close came back as table rows 1–4. */
export function normalizeAnswer(md: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let row = 0;
  let inTable = false;
  let criteria = false;
  for (let raw of lines) {
    let line = raw.trim();
    if (out.length === 0 && /^\*\s+/.test(line)) line = line.replace(/^\*\s+/, "");
    line = line
      .replace(/\\([\\`*_{}\[\]()#+\-.!|>~])/g, "$1")
      /* medals and icons ("1. 🥇 **HubSpot**") hide the name from every
         reader that expects it right after the number */
      .replace(/\p{Extended_Pictographic}️?/gu, "")
      .replace(/ {2,}/g, " ")
      /* source chips: "… findings. Baarely+1" */
      .replace(/\s+[A-Z][\w.&'-]{1,30}(?:\s[A-Z][\w.&'-]{1,30})?\+\d+(?=\s|$)/g, "")
      .trim();
    if (/^[-=]{3,}$/.test(line)) continue; // setext heading underline
    /* images and the "Dupple" / "+1" lines of a source chip */
    if (/^!\[/.test(line) || /^\+\d+$/.test(line)) continue;
    if (/^\|.*\|$/.test(line)) {
      const cells = line.slice(1, -1).split("|").map((c) => c.trim());
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue; // | --- |
      if (!inTable) {
        inTable = true; // the first row is the header
        row = 0;
        /* a "Feature | Asana | Monday" grid: rows are criteria, not ranks */
        criteria = isCriteriaHead(cells[0]);
        if (criteria) out.push(cells.slice(1).filter(Boolean).join(" · "));
        continue;
      }
      if (criteria) {
        out.push(cells.filter(Boolean).join(" · "));
        continue;
      }
      const [name, ...rest] = cells;
      if (!name) continue;
      row++;
      const note = rest.filter(Boolean).join(" · ");
      out.push(`${row}. ${name}${note ? ` — ${note}` : ""}`);
      continue;
    }
    inTable = false;
    out.push(line);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/* A record turns into an answer only if it carries text. Error records
   (include_errors) and empty pages come back as null so the caller can tell
   "no answer" from "answer that didn't name you". */
export function parseRecord(rec: Rec, engine: Engine = "chatgpt"): EngineAnswer | null {
  if (rec.error || rec.error_code) return null;
  if (engine !== "chatgpt") return parseOtherRecord(rec);
  const md =
    (typeof rec.answer_text_markdown === "string" && rec.answer_text_markdown.trim()) ||
    (typeof rec.answer_text === "string" && rec.answer_text.trim()) ||
    "";
  /* The answer HTML keeps ChatGPT's layout (cards, pictures, chips,
     tables); the markdown is a lossy copy of it, kept as the fallback. */
  let parsed: ReturnType<typeof parseAnswerHtml> = null;
  try {
    parsed = parseAnswerHtml(typeof rec.answer_section_html === "string" ? rec.answer_section_html : "");
  } catch (err) {
    console.warn("[brightdata] answer HTML not readable:", err instanceof Error ? err.message : err);
  }
  const text = parsed ? blocksToText(parsed.blocks) : normalizeAnswer(md);
  if (!text.trim()) return null;
  /* citations = pages ChatGPT showed as sources. When it shows none, the
     pages its search read come next, then the sites on its source chips
     (live 11 Oct: no citation list at all, only "Dupple +1" chips). */
  let citations = toCitations(rec.citations);
  if (citations.length === 0) citations = toCitations(rec.search_sources);
  if (citations.length === 0 && parsed) {
    /* Live 11 Oct: Bright Data's citation fields were empty on every
       answer, but the answer HTML still holds the source chips (the sites
       ChatGPT cites) and the page links it drew ("asana.com/pricing").
       Chips come first; a chip whose site also has a linked page uses that
       page's real URL instead of the bare homepage; the remaining links
       follow. */
    const linkFor = new Map<string, AnswerLink>();
    for (const l of parsed.links) {
      const d = domainOf(l.url);
      if (d && !linkFor.has(d)) linkFor.set(d, l);
    }
    const seen = new Set<string>();
    const out: Citation[] = [];
    for (const c of parsed.chips) {
      if (seen.has(c.domain)) continue;
      seen.add(c.domain);
      const l = linkFor.get(c.domain);
      out.push({ url: l ? cleanUrl(l.url) : `https://${c.domain}/`, title: c.name, domain: c.domain });
    }
    for (const [d, l] of linkFor) {
      if (seen.has(d)) continue;
      seen.add(d);
      out.push({ url: cleanUrl(l.url), title: l.text || d, domain: d });
    }
    citations = out;
  }
  return {
    text,
    ...(parsed ? { blocks: parsed.blocks, links: parsed.links } : {}),
    citations,
    searchQueries: toQueries(rec.web_search_query),
    webSearch: typeof rec.web_search_triggered === "boolean" ? rec.web_search_triggered : null,
  };
}

/* Google wraps some links ("/url?q=…") and adds a text highlight
   ("#:~:text=…"); left in, one page would count as several. */
function unwrapGoogle(raw: string): string {
  try {
    const u = new URL(raw);
    const inner = /(^|\.)google\./.test(u.hostname) && u.pathname === "/url" ? (u.searchParams.get("q") ?? u.searchParams.get("url")) : null;
    const out = new URL(inner || raw);
    if (out.hash.startsWith("#:~:")) out.hash = "";
    return out.toString();
  } catch {
    return raw;
  }
}

/* "Sponsored" alone on its line, in the languages we ask in */
const AD_LABEL =
  /^[ \t\u00a0*#]*(?:Sponsored(?: results?)?|Gesponsert|Anzeigen?|Sponsorisé|Patrocinado|Sponsorizzato|Gesponsord|Sponsrad|Sponset|Sponsoreret|Sponsoroitu|Sponsorowane|Sponsorlu|Bersponsor|スポンサー|스폰서|赞助|إعلان مموَّل|ممول)[ \t\u00a0*]*$/im;

/* What Google's page leaves in the text (live 20 Dec): "[Highlight start]"
   marks, source chips ("\u2060 ZDNET +1 ![icon] ZDNET +1"), links that only
   work inside Google ("/goto?url=…") and an empty HTML page. Left in, they
   show up in the answer and get read as brand names. */
function cleanGoogleText(md: string): string {
  /* AI Mode prints paid ads under the answer, below a line that only says
     "Sponsored". An advertiser is not a brand the AI named: cut them off. */
  const ads = md.search(AD_LABEL);
  return (ads >= 0 ? md.slice(0, ads) : md)
    .replace(/^.*\]\([^)\s]*\/aclk\?[^)]*\).*$/gm, "")
    .replace(/<!DOCTYPE html>[\s\S]*?<\/html>/gi, "")
    .replace(/(?:\*\*)?\\?\[Highlight start\\?\]/g, "")
    .replace(/\\?\[Highlight end\\?\](?:\*\*)?/g, "")
    .replace(/\u2060\s*([^\n]+?)(?:\s+\+\d+)?\s*!\[[^\]]*\]\([^)]*\)\s*\1(?:\s+\+\d+)?/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    /* the page drops the space before a link: "while[Attio](…)" */
    .replace(/([A-Za-z0-9,;:])(\[[^\]\n]+\]\()/g, "$1 $2")
    .replace(/\[([^\]\n]+)\]\((?:https?:\/\/www\.google\.[a-z.]+)?\/goto\?[^)]*\)/g, "$1")
    .replace(/[ \u00a0]+([.,;:!?])(?=\s|$)/gm, "$1")
    .replace(/\u2060/g, "");
}

/* Google AI Mode and Gemini: the markdown answer, rewritten into the
   "N. Name — note" lines every reader expects, and the cited pages. Their
   HTML is Google's own page, not ChatGPT's layout, so the answer view
   shows the text (blocks stay ChatGPT-only). */
function parseOtherRecord(rec: Rec): EngineAnswer | null {
  const md =
    (typeof rec.answer_text_markdown === "string" && rec.answer_text_markdown.trim()) ||
    (typeof rec.answer_text === "string" && rec.answer_text.trim()) ||
    (typeof rec.answer === "string" && rec.answer.trim()) ||
    "";
  const text = normalizeAnswer(cleanGoogleText(md));
  if (!text.trim()) return null;
  /* `cited` marks the pages the answer really used; the rest were only shown */
  const listed = (Array.isArray(rec.citations) ? rec.citations : []) as Rec[];
  const used = listed.filter((c) => c?.cited === true);
  const pick = used.length ? used : listed.length ? listed : ((Array.isArray(rec.sources) ? rec.sources : Array.isArray(rec.links_attached) ? rec.links_attached : []) as Rec[]);
  const citations = otherCitations(pick);
  return {
    text,
    citations,
    searchQueries: toQueries(rec.web_search_query ?? rec.search_queries),
    webSearch: citations.length > 0 ? true : null,
  };
}

/* Google often gives only the site ("https://www.reddit.com/") with the
   page's title. Two pages of one site then share a url, so they are told
   apart by title here; lib/source-links.ts finds the real page later. */
function otherCitations(list: Rec[]): Citation[] {
  const seen = new Set<string>();
  const out: Citation[] = [];
  for (const c of list) {
    if (typeof c?.url !== "string") continue;
    const url = cleanUrl(unwrapGoogle(c.url));
    const domain = domainOf(url);
    /* Google's own pages (a search, a map) are not sources */
    if (!domain || /^((www|gemini|maps)\.)?google\.[a-z.]+$/.test(domain)) continue;
    const title = typeof c.title === "string" ? c.title : "";
    const key = isSiteRoot(url) ? `${url}|${title.toLowerCase()}` : url;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ url, title, domain });
    if (out.length >= 20) break;
  }
  return out;
}

/* A deadline the caller can pull in while requests are in flight. */
interface Clock {
  at: number;
}

/* Every request is cut off at the deadline. Measured live 11 Oct: one
   sync request hung long past the budget (3 questions took 307 s), which
   inside a scan would outrun the 300 s route limit. */
const until = (clock: Clock) => AbortSignal.timeout(Math.max(1_000, clock.at - Date.now()));

async function readSnapshot(id: string, clock: Clock): Promise<Rec[]> {
  const headers = authHeaders();
  while (Date.now() < clock.at) {
    await sleep(POLL_MS);
    const p = await fetch(`${API}/progress/${id}`, { headers, signal: until(clock) });
    if (!p.ok) continue;
    const { status } = (await p.json()) as { status?: string };
    if (status === "failed" || status === "canceled") {
      throw new Error(`Bright Data job ${id} ${status}.`);
    }
    if (status !== "ready") continue;
    const s = await fetch(`${API}/snapshot/${id}?format=json`, { headers, signal: until(clock) });
    if (s.status === 202) continue;
    if (!s.ok) throw new Error(`Bright Data snapshot failed (${s.status}).`);
    return (await s.json()) as Rec[];
  }
  throw new Error(`Bright Data job ${id} did not finish in time.`);
}

/* Forced vs natural search (30 Nov 2026). Forcing ChatGPT to search shifts
   visibility by ~20 points on prompts that don't search on their own
   (Graphite, Aug 2026), so real users may see something else. "natural"
   leaves the choice to ChatGPT, as for a real visitor. Set with
   CHATGPT_WEB_SEARCH=natural|forced; scripts/search-mode-test.mjs compares
   the two on live answers. */
export type SearchMode = "forced" | "natural";
export function searchMode(): SearchMode {
  return process.env.CHATGPT_WEB_SEARCH === "forced" ? "forced" : "natural";
}

function toInput(x: EngineInput, index: number, engine: Engine = "chatgpt") {
  const country = x.country && x.country !== "global" ? { country: x.country.toUpperCase() } : {};
  if (engine === "google_ai_mode") {
    /* AI Mode is a Google search page with udm=50; hl sets the answer's
       language (English unless the question's market says otherwise) */
    return {
      url: `https://www.google.com/search?udm=50&q=${encodeURIComponent(x.prompt.slice(0, 1500))}`,
      prompt: x.prompt.slice(0, 1500),
      ...country,
      hl: x.language || "en",
      index,
    };
  }
  if (engine === "gemini") {
    return { url: "https://gemini.google.com/", prompt: x.prompt.slice(0, 4096), ...country, index };
  }
  return {
    url: "https://chatgpt.com/",
    prompt: x.prompt.slice(0, 4096),
    /* the scraper only accepts upper-case ISO-2 ("US"); "us" is rejected
       as an unavailable country and fails the whole batch */
    ...(x.country && x.country !== "global" ? { country: x.country.toUpperCase() } : {}),
    ...(searchMode() === "forced" ? { web_search: true } : {}),
    index,
  };
}

async function runBatch(
  inputs: EngineInput[],
  offset: number,
  clock: Clock,
): Promise<Rec[]> {
  const input = inputs.map((x, i) => toInput(x, offset + i));
  const res = await fetch(
    `${API}/scrape?dataset_id=${CHATGPT_DATASET}&format=json&include_errors=true`,
    { method: "POST", headers: authHeaders(), body: JSON.stringify({ input }), signal: until(clock) },
  );
  if (res.status === 401 || res.status === 403) {
    throw new Error("Bright Data API key is invalid or has no access to the ChatGPT scraper.");
  }
  if (res.status === 202) {
    /* the sync window (1 min) ran out; the job keeps going */
    const { snapshot_id } = (await res.json()) as { snapshot_id?: string };
    if (!snapshot_id) throw new Error("Bright Data returned 202 without a snapshot id.");
    return readSnapshot(snapshot_id, clock);
  }
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Bright Data request failed (${res.status}): ${body.slice(0, 150)}`);
  }
  const json = (await res.json()) as unknown;
  return Array.isArray(json) ? (json as Rec[]) : [];
}

/** Ask ChatGPT every prompt, in parallel batches. The result lines up with
    `inputs`; a prompt with no usable answer is null. A whole batch failing
    leaves its slots null rather than throwing, so one bad batch can't sink
    the rest of the scan. */
export async function askChatGPT(
  inputs: EngineInput[],
  deadlineMs = DEFAULT_DEADLINE_MS,
): Promise<(EngineAnswer | null)[]> {
  const clock: Clock = { at: Date.now() + deadlineMs };
  let done = 0;
  const out: (EngineAnswer | null)[] = inputs.map(() => null);
  const batches: { offset: number; items: EngineInput[] }[] = [];
  for (let i = 0; i < inputs.length; i += SYNC_BATCH) {
    batches.push({ offset: i, items: inputs.slice(i, i + SYNC_BATCH) });
  }

  await Promise.all(
    batches.map(async ({ offset, items }) => {
      try {
        const records = await runBatch(items, offset, clock);
        for (const rec of records) {
          /* records carry back the index we sent; fall back to the prompt
             text in case a record arrives without it */
          let i = typeof rec.index === "number" ? rec.index : Number(rec.index);
          if (!Number.isInteger(i) || i < 0 || i >= inputs.length) {
            i = inputs.findIndex((x, j) => out[j] === null && x.prompt === rec.prompt);
          }
          if (i < 0 || out[i]) continue;
          out[i] = parseRecord(rec);
        }
      } catch (err) {
        console.warn("[brightdata] batch failed:", err instanceof Error ? err.message : err);
      }
      /* once 80% are back, stragglers get 75 s more at most: measured live,
         a retried question can land two minutes after the rest. One that
         misses this is left out of the scan, never guessed. */
      done += items.length;
      if (inputs.length > 1 && done >= Math.ceil(inputs.length * 0.8)) {
        clock.at = Math.min(clock.at, Date.now() + STRAGGLER_GRACE_MS);
      }
    }),
  );
  return out;
}

/* ── Background jobs (lib/scan-jobs.ts) ─────────────────────────────
   A scan starts one Bright Data snapshot per question and returns; each
   later status check asks whether a snapshot is ready. Nothing here waits
   on ChatGPT, so no request can outrun the function limit however slow an
   answer is. */

/** Start one question in ChatGPT. Returns Bright Data's snapshot id. */
export async function triggerChatGPT(x: EngineInput): Promise<string> {
  return triggerAnswer("chatgpt", x);
}

/** Start one question in one AI. Returns Bright Data's snapshot id. */
export async function triggerAnswer(engine: Engine, x: EngineInput): Promise<string> {
  /* a full Google record is 1–11 MB (the whole page's HTML): ask only for
     the fields we read, about 10 KB */
  const fields = engine === "chatgpt" ? "" : `&custom_output_fields=${encodeURIComponent(OTHER_FIELDS.join("|"))}`;
  const res = await fetch(
    `${API}/trigger?dataset_id=${DATASET[engine]}&include_errors=true${fields}`,
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ input: [toInput(x, 0, engine)] }),
      signal: AbortSignal.timeout(20_000),
    },
  );
  if (res.status === 401 || res.status === 403) {
    throw new Error(`Bright Data API key is invalid or has no access to the ${engine} scraper.`);
  }
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Bright Data trigger failed (${res.status}): ${body.slice(0, 150)}`);
  }
  const { snapshot_id } = (await res.json()) as { snapshot_id?: string };
  if (!snapshot_id) throw new Error("Bright Data returned no snapshot id.");
  return snapshot_id;
}

export type SnapshotState =
  | { state: "running" }
  /** answer is null when ChatGPT's page came back without a usable answer */
  | { state: "ready"; answer: EngineAnswer | null }
  | { state: "failed"; error: string };

/** One look at a question's snapshot; never waits. A network hiccup reads
    as "running", so the next check simply tries again. */
export async function readChatGPTSnapshot(id: string): Promise<SnapshotState> {
  return readAnswerSnapshot("chatgpt", id);
}

/** One look at a snapshot of any of the three AIs. */
export async function readAnswerSnapshot(engine: Engine, id: string): Promise<SnapshotState> {
  const headers = authHeaders();
  try {
    const p = await fetch(`${API}/progress/${id}`, { headers, signal: AbortSignal.timeout(15_000) });
    if (!p.ok) return { state: "running" };
    const { status } = (await p.json()) as { status?: string };
    if (status === "failed" || status === "canceled") return { state: "failed", error: `Bright Data job ${status}` };
    if (status !== "ready") return { state: "running" };
    const s = await fetch(`${API}/snapshot/${id}?format=json`, { headers, signal: AbortSignal.timeout(30_000) });
    if (s.status === 202) return { state: "running" };
    if (!s.ok) return { state: "failed", error: `snapshot download failed (${s.status})` };
    const records = (await s.json()) as Rec[];
    const rec = Array.isArray(records) ? records[0] : undefined;
    return { state: "ready", answer: rec ? parseRecord(rec, engine) : null };
  } catch {
    return { state: "running" };
  }
}
