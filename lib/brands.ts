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

/* Web crawlers, never a competitor. Answers about robots.txt list them just
   like products ("1. OAI-SearchBot — ChatGPT search"), and a live
   tryspotlit.com scan ranked one #8. Named one by one, because "ends in bot"
   would also catch real brands these answers rank: Geekbot, Chatbot.com.
   Stored as normalizeKey leaves them: "Google-Extended" → googleextended. */
const CRAWLERS = new Set(
  `oaisearchbot oaiadsbot gptbot chatgptuser
   claudebot claudesearchbot claudeuser claudeweb
   perplexitybot perplexityuser mistralaiuser
   googlebot googlebotimage googlebotnews googleextended googleother
   googlecloudvertexbot adsbotgoogle storebotgoogle
   bingbot bingpreview msnbot adidxbot
   applebot applebotextended amazonbot bytespider ccbot
   metaexternalagent metaexternalfetcher facebookbot facebookexternalhit
   duckduckbot duckassistbot yandexbot baiduspider petalbot
   ahrefsbot semrushbot mj12bot linkedinbot twitterbot`
    .split(/\s+/)
    .filter(Boolean),
);

/* Service and plan vocabulary. A list head made only of these words names
   a kind of work, a step or a price tier, not a company. On a live Service
   Zoom scan (9 Nov) "Technical SEO", "Comprehensive SEO", "Week 1 — …" and
   "Google Search Ads" were ranked as brands, "Technical" #2. Kept narrow on
   purpose: a real name needs only one word outside this list ("Map Ranking
   Marketing Agency", "Prime Media Consulting", "ROTR Media"). */
const GENERIC = new Set(
  `technical comprehensive local basic advanced complete full premium standard
   starter custom ongoing monthly weekly yearly national regional organic paid
   onpage offpage content link links linkbuilding keyword keywords search ads ad
   adwords maps map ppc email video videos social media marketing agency agencies
   service services strategy strategies audit audits optimization optimisation
   package packages plan plans tier tiers option options step steps phase phases
   week weeks day days month months stage stages result results review reviews
   listing listings profile profiles website websites web site sites design
   development consulting consultant consultants company companies firm firms
   expert experts specialist specialists cost costs budget price prices business
   businesses customer customers lead leads generation management software
   platform tool app apps campaign campaigns tracking analytics report reporting
   direct comparison overview summary example examples tip tips
   free cheap affordable small large enterprise new near me area
   grow growth scale lite core trial frontend backend hosting payment payments
   chart charts database databases auth authentication deployment billing
   ai google mode overviews competitor competitors visibility referral traffic
   mention mentions citation citations prompt prompts sentiment share voice
   source sources action actions insight insights engine engines answer answers`
    .split(/\s+/)
    .filter(Boolean),
);

/* Places are where the buyer is, not who they buy from: "Temecula SEO" was
   read as the brand "Temecula" and ranked #1 at 65%. US states, countries
   and the large cities answers name most; the scan's own market words (the
   city in "SEO agency in Temecula, California") come in per call. */
const PLACES = new Set(
  `alabama alaska arizona arkansas california colorado connecticut delaware
   florida georgia hawaii idaho illinois indiana iowa kansas kentucky louisiana
   maine maryland massachusetts michigan minnesota mississippi missouri montana
   nebraska nevada hampshire jersey mexico york carolina dakota ohio oklahoma
   oregon pennsylvania rhode tennessee texas utah vermont virginia washington
   wisconsin wyoming
   usa us america american uk britain england scotland wales ireland canada
   australia zealand india pakistan germany france spain italy netherlands
   dubai uae emirates singapore europe asia africa
   los angeles san diego francisco jose chicago houston dallas austin phoenix
   seattle denver boston miami atlanta orlando tampa vegas portland london
   toronto sydney melbourne county city valley beach north south east west
   northern southern southwest southeast inland empire downtown`
    .split(/\s+/)
    .filter(Boolean),
);

/* The words a scan's own questions are built from ("Best SEO agency in
   Temecula, CA" → best, seo, agency, temecula, ca). A list head made only
   of these and the vocabulary above restates the question, it names no one.
   Pass only the category questions: a brand question names rivals, and so
   does a comparison ("Missoma vs Daisy London", "Best WebFX alternatives"),
   so those are skipped, as are the words of any name in `names`. */
const COMPARISON = /\bvs\b|\bversus\b|\balternatives?\b|\bcompar/i;

export function marketWords(questions: Iterable<string>, names: string[] = []): Set<string> {
  const out = new Set<string>();
  for (const q of questions) {
    if (!q || COMPARISON.test(q)) continue;
    for (const w of q.toLowerCase().split(/[^a-z0-9]+/)) if (w.length >= 2) out.add(w);
  }
  for (const n of names) for (const w of n.toLowerCase().split(/[^a-z0-9]+/)) out.delete(w);
  return out;
}

/* Every meaningful word is vocabulary, a place or the scan's own question
   words: "Temecula", "Technical", "Week 1", "Google Search Ads". */
function isGenericPhrase(name: string, market?: Set<string>): boolean {
  const words = name
    .split(/\s+/)
    .map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ""))
    .filter((w) => w && !/^\d+$/.test(w));
  if (words.length === 0) return true;
  return words.every(
    (w) => STOP.has(w) || NON_BRANDS.has(w) || GENERIC.has(w) || PLACES.has(w) || CALENDAR.has(w) || !!market?.has(w),
  );
}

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

  /* one crawler name is enough: "Allow GPTBot", "OAI-SearchBot Access" */
  if (CRAWLERS.has(key) || words.some((w) => CRAWLERS.has(w))) return true;

  /* numerals and roman numerals are qualifiers, never the brand itself:
     "SOC 2", "Type II", "ISO 27001" */
  const meaningful = words.filter((w) => !/^\d+$/.test(w) && !/^(i{1,3}|iv|v)$/.test(w));
  if (meaningful.length === 0) return true;

  return meaningful.every((w) => NON_BRANDS.has(w));
}

/* A brand name with its list furniture removed: "1. First Page Sage",
   "4) Graphite", "#2 Graphite", "- **WebFX**" → the bare name. ChatGPT writes
   ranked entries as numbered items and some got stored with the number on
   (share page of 9 Nov: "1. First Page Sage" ranked next to "First Page
   Sage", plus a "brand" called "1"). Returns "" when nothing but a number
   or marker is left. Safe to run on every stored name, old scans included. */
const LIST_PREFIX = /^\s*(?:(?:#\d{1,3}[.):]?|#{1,6}|\d{1,3}[.):](?=\s|$)|[-*+•–—>])\s*)+/;

export function cleanBrandName(name: string): string {
  let s = (name ?? "").replace(/[*_`]+/g, "").trim();
  for (let i = 0; i < 4; i++) {
    const next = s.replace(LIST_PREFIX, "").trim();
    if (next === s) break;
    s = next;
  }
  s = s.replace(/^\[|\]$/g, "").trim();
  /* a bare number or bare punctuation is no brand */
  if (!/[A-Za-z]/.test(s)) return "";
  return s;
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
export function listEntryNames(text: string, market?: Set<string>, sites?: Set<string>): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const line of text.split("\n")) {
    const marker = line.match(/^\s*(?:#{1,6}\s*)?(?:\*\*)?\d{1,2}[.)]\s+/);
    if (!marker) continue;
    const head = cleanBrandName(stripMarkdown(line.slice(marker[0].length).split(HEAD_SPLIT)[0] ?? "")).replace(/[.,;!?]+$/, "");
    const words = head.split(/\s+/).filter(Boolean);
    while (words.length > 1 && isStop(words[words.length - 1])) words.pop();
    if (words.length === 0 || words.length > 4) continue;
    if (!words.every((w) => /^[A-Z0-9]/.test(w))) continue;
    const name = words.join(" ");
    if (name.length < 2 || name.length > 32) continue;
    if (words.every(isStop) || isNonBrandPhrase(name)) continue;
    const key = normalizeKey(name);
    /* plain words are no brand, unless the answer links a site of that
       name: "We Make Websites" ↔ wemakewebsites.com is a real agency */
    if (isGenericPhrase(name, market) && !sites?.has(key)) continue;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(name);
  }
  return out;
}

/* "Service Zoom Marketing Agency" is Service Zoom, not a rival of it: a
   name that starts with an excluded brand name (4+ letters) is that brand.
   Checked on the 9 Nov Service Zoom scan, where it was listed separately. */
export function isOwnVariant(key: string, exclude: string[]): boolean {
  return exclude.some((e) => {
    const k = normalizeKey(e || "");
    return k.length >= 4 && key !== k && key.startsWith(k);
  });
}

/**
 * The brands an answer actually ranks, best first: its numbered entries
 * (a real ChatGPT table or list, normalised by lib/brightdata), then
 * extractBrands to fill any gap. Real answers carry feature bullets
 * ("Log emails and meetings") that the looser reader can mistake for
 * names; the ranked list never does. Checked live 8 Oct.
 */
export function rankedBrands(text: string, exclude: string[] = [], limit = 5, market?: Set<string>): string[] {
  const blocked = new Set(exclude.filter(Boolean).map(normalizeKey));
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (raw: string) => {
    const name = cleanBrandName(raw);
    const key = normalizeKey(name);
    if (!key || seen.has(key) || blocked.has(key) || isOwnVariant(key, exclude) || out.length >= limit) return;
    seen.add(key);
    out.push(name);
  };
  for (const name of listEntryNames(text, market)) add(name);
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
    const words = cleanBrandName(raw).split(/\s+/).filter(Boolean);
    while (words.length > 1 && isStop(words[words.length - 1])) words.pop();
    while (words.length > 1 && isStop(words[0])) words.shift();

    const name = words.join(" ");
    if (name.length < 3 || name.length > 32) return;
    if (words.every(isStop)) return;
    if (isNonBrandPhrase(name) || isGenericPhrase(name)) return;

    const key = normalizeKey(name);
    if (!key || blocked.has(key) || isOwnVariant(key, exclude)) return;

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
