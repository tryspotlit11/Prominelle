/* Pull brand names out of an AI answer.

   This replaces asking an LLM "name this brand's top 5 competitors", which
   is unGrounded recall and produced exactly the failure you'd expect: a
   made-up "RankDots" alongside real names, while Semrush and Moz — the two
   any human would list first — were missed entirely.

   Harvesting the names the answer itself gave us can't hallucinate: a name
   only enters the set if the model actually printed it. It's also free, and
   self-consistent — the brands we compare against are the same population
   the rest of the report measures. */

/* Words that pass a capitalised-token test but aren't brands. Sentence
   openers and the vocabulary these answers are written in. */
const STOP = new Set(
  `a about above after all also although an and any are as at be because been
   best better both but by can choose compare compared consider could depending
   did do does during each either else even every features few finally first for
   from further get good great had has have here how however i if in including
   into is it its just key largest less like list looking made main make many
   may might more most much must need needs no not note now of off offer offers
   often on once one only or other others our out over overall own per plus
   popular pricing pros cons range rather really recommend recommended right
   said same second see several she should side since small so solution
   solutions some still such support sure team teams than that the their them
   then there these they thing things this those though through thus time to
   tools top under until up us use used user users using value very via want was
   way we well what when where whether which while who why will with within
   without would year years you your
   ai api b2b b2c ceo cms crm cto faq gdpr hr https ios it llm ltd o pdf pm pro
   roi saas seo sms sso ui ux vs`
    .split(/\s+/)
    .filter(Boolean),
);

/* Month and weekday names open sentences constantly in dated copy */
const CALENDAR = new Set(
  `january february march april may june july august september october november
   december monday tuesday wednesday thursday friday saturday sunday`
    .split(/\s+/)
    .filter(Boolean),
);

/* Capitalised phrases that are never a competitor, however often an answer
   prints them. Measured on a live athenahq.ai scan, five of the six
   harvested "competitors" came from this list — the report ranked the brand
   against SOC, RBAC and Type II, and the dashboard called SOC its toughest
   competitor. Three families, all of them vocabulary rather than products:

     · compliance and security boilerplate, from enterprise trust copy
     · the category's own acronyms, which every answer repeats
     · the AI models under discussion — the subject of the answer, not
       rivals in it                                                       */
const NON_BRANDS = new Set(
  `soc soc2 rbac sso saml scim gdpr hipaa iso pci ccpa dpa sla mfa 2fa
   typei typeii type1 type2 ferpa fedramp nist owasp
   aeo geo seo sem geo/aeo aeo/geo gso llmo aio sxo eeat
   chatgpt gpt gpt4 gpt5 openai claude anthropic gemini bard perplexity
   copilot deepseek grok llama mistral sonnet haiku opus
   google bing serp serps overviews aioverviews
   api sdk ui ux kpi roi crm cms cdp erp
   pros cons faq faqs tldr`
    .split(/\s+/)
    .filter(Boolean),
);

function isStop(token: string): boolean {
  const t = token.toLowerCase().replace(/[^a-z0-9]/g, "");
  return !t || STOP.has(t) || CALENDAR.has(t) || NON_BRANDS.has(t);
}

/* A phrase is junk when every word in it is. "SOC 2 Type II" survives the
   per-token check because "2" is not a stopword, so test the phrase too. */
function isNonBrandPhrase(name: string): boolean {
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (NON_BRANDS.has(key)) return true;

  const words = name
    .split(/\s+/)
    .map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ""))
    .filter(Boolean);

  if (words.length === 0) return true;

  /* numerals and roman numerals are qualifiers, never the brand itself:
     "SOC 2", "Type II", "ISO 27001" */
  const meaningful = words.filter((w) => !/^\d+$/.test(w) && !/^(i{1,3}|iv|v)$/.test(w));
  if (meaningful.length === 0) return true;

  return meaningful.every((w) => NON_BRANDS.has(w));
}

function normalizeKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/* Title-case, camel-case and all-caps tokens all name products:
   Mailchimp · HubSpot · SEMrush · ClickUp · GA4 */
const TOKEN = "[A-Z][A-Za-z0-9]*(?:[.'’-][A-Za-z0-9]+)*";
const CANDIDATE = new RegExp(`\\b(${TOKEN}(?:\\s+${TOKEN}){0,2})\\b`, "g");

/* An answer shaped as a ranked list — which is what we now generate and
   grade against — puts every product name at the start of its own line.
   The sentence-opener rule below treats a leading capitalised word as
   ambiguous grammar, so on a list it discarded all eight entries and kept
   the description words instead: "Data", "Explore", "Prompt" in place of
   Profound, Evertune and Otterly.AI. A list marker is the opposite of
   ambiguous, so entry heads are read structurally and trusted outright. */
const LIST_MARKER = /^\s*(?:\d+[.)]|[-*+•])\s+/;
const HEAD_SPLIT = /\s+[—–]\s+|\s+-\s+|:\s+/;

function stripMarkdown(s: string): string {
  return s.replace(/[*_`]+/g, "").replace(/^\[|\]$/g, "").trim();
}

export interface BrandHit {
  name: string;
  count: number;
}

/**
 * The product names an answer RANKED, in order: the heads of its numbered
 * list entries ("3. Profound AI — …" → "Profound AI").
 *
 * Only the high-precision part of extractBrands, with one stricter rule:
 * every word must start with a capital or a digit. Ranked steps ("1. Define
 * your goals") and feature lists ("2. Ease of use") have lowercase words;
 * product names don't.
 */
export function listEntryNames(text: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const line of text.split("\n")) {
    const marker = line.match(/^\s*\d{1,2}[.)]\s+/);
    if (!marker) continue;
    const head = stripMarkdown(line.slice(marker[0].length).split(HEAD_SPLIT)[0] ?? "").replace(/[.,;!?]+$/, "");
    const words = head.split(/\s+/).filter(Boolean);
    while (words.length > 1 && isStop(words[words.length - 1])) words.pop();
    if (words.length === 0 || words.length > 4) continue;
    if (!words.every((w) => /^[A-Z0-9]/.test(w))) continue;
    const name = words.join(" ");
    if (name.length < 2 || name.length > 32) continue;
    if (words.every(isStop) || isNonBrandPhrase(name)) continue;
    const key = normalizeKey(name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(name);
  }
  return out;
}

/**
 * The brands an answer actually ranks, best first: its numbered entries
 * (a real ChatGPT table or list, normalised by lib/brightdata), then
 * extractBrands to fill any gap. Real answers carry feature bullets
 * ("Log emails and meetings") that the looser reader can mistake for
 * names; the ranked list never does. Checked live 8 Oct.
 */
export function rankedBrands(text: string, exclude: string[] = [], limit = 5): string[] {
  const blocked = new Set(exclude.filter(Boolean).map(normalizeKey));
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (name: string) => {
    const key = normalizeKey(name);
    if (!key || seen.has(key) || blocked.has(key) || out.length >= limit) return;
    seen.add(key);
    out.push(name);
  };
  for (const name of listEntryNames(text)) add(name);
  /* two or more ranked entries are the answer's own verdict; the loose
     reader only helps when there is no list at all */
  if (out.length < 2) for (const b of extractBrands(text, exclude, limit)) add(b.name);
  return out;
}

/**
 * Rank the brand names an answer mentions, most-mentioned first.
 *
 * `exclude` drops the scanned brand and any word already known not to be a
 * competitor (the category itself, for instance).
 */
export function extractBrands(
  text: string,
  exclude: string[] = [],
  limit = 5,
): BrandHit[] {
  if (!text) return [];

  const blocked = new Set(exclude.filter(Boolean).map(normalizeKey));
  /* also block each word of a multi-word brand: "Acme Email" shouldn't let
     a bare "Acme" back in as its own competitor */
  for (const e of exclude) {
    for (const word of e.split(/\s+/)) {
      if (word.length > 2) blocked.add(normalizeKey(word));
    }
  }

  /* A single capitalised word opening a sentence is ambiguous — it may be a
     brand ("Semrush offers…") or just grammar ("Both", "Additionally").
     So collect every candidate first, then only trust a sentence-opening
     single word if that same name also appeared mid-sentence somewhere.
     Real brands almost always do; sentence openers almost never do. */
  const candidates: {
    key: string;
    name: string;
    atStart: boolean;
    fromHead: boolean;
  }[] = [];

  const push = (raw: string, atStart: boolean, fromHead = false) => {
    /* trim stopwords off both ends: "Both Semrush And" → "Semrush" */
    const words = raw.trim().split(/\s+/).filter(Boolean);
    while (words.length > 1 && isStop(words[words.length - 1])) words.pop();
    while (words.length > 1 && isStop(words[0])) words.shift();

    const name = words.join(" ");
    if (name.length < 3 || name.length > 32) return;
    if (words.every(isStop)) return;
    if (isNonBrandPhrase(name)) return;

    const key = normalizeKey(name);
    if (!key || blocked.has(key)) return;

    /* a multi-word name at a sentence start is safe — grammar doesn't
       capitalise two words in a row */
    candidates.push({
      key,
      name,
      atStart: atStart && words.length === 1,
      fromHead,
    });
  };

  const scanProse = (chunk: string) => {
    for (const sentence of chunk.split(/(?<=[.!?:])\s+/)) {
      const trimmed = sentence.replace(/^[\s*\-•\d.)]+/, "");
      let first = true;
      for (const m of trimmed.matchAll(CANDIDATE)) {
        const atStart = first && m.index === 0;
        first = false;
        push(m[1], atStart);
      }
    }
  };

  for (const line of text.split("\n")) {
    const marker = line.match(LIST_MARKER);

    if (marker) {
      const body = line.slice(marker[0].length);
      const [rawHead, ...tail] = body.split(HEAD_SPLIT);
      const head = stripMarkdown(rawHead ?? "");

      /* the head of a list entry is the product name, not grammar */
      if (head && /^[A-Za-z0-9]/.test(head) && /[A-Z]/.test(head)) {
        push(head, false, true);
        scanProse(tail.join(" "));
        continue;
      }
    }

    scanProse(line);
  }

  const confirmed = new Set(
    candidates.filter((c) => !c.atStart).map((c) => c.key),
  );

  const counts = new Map<
    string,
    { name: string; count: number; fromHead: boolean }
  >();
  for (const c of candidates) {
    if (c.atStart && !confirmed.has(c.key)) continue;
    const existing = counts.get(c.key);
    if (existing) {
      existing.count++;
      existing.fromHead ||= c.fromHead;
    } else {
      counts.set(c.key, { name: c.name, count: 1, fromHead: c.fromHead });
    }
  }

  /* A name the answer ranked as a list entry outranks one that merely
     appeared inside a description. Without this, "LinkedIn" — lifted from
     one product's feature line — ties with Profound and Evertune, because
     in a list every real brand is named exactly once. */
  return [...counts.values()]
    .sort(
      (a, b) =>
        Number(b.fromHead) - Number(a.fromHead) ||
        b.count - a.count ||
        a.name.localeCompare(b.name),
    )
    .slice(0, limit)
    .map(({ name, count }) => ({ name, count }));
}
