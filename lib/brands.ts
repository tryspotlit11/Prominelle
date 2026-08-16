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

function isStop(token: string): boolean {
  const t = token.toLowerCase().replace(/[^a-z0-9]/g, "");
  return !t || STOP.has(t) || CALENDAR.has(t);
}

function normalizeKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/* Title-case, camel-case and all-caps tokens all name products:
   Mailchimp · HubSpot · SEMrush · ClickUp · GA4 */
const TOKEN = "[A-Z][A-Za-z0-9]*(?:[.'’-][A-Za-z0-9]+)*";
const CANDIDATE = new RegExp(`\\b(${TOKEN}(?:\\s+${TOKEN}){0,2})\\b`, "g");

export interface BrandHit {
  name: string;
  count: number;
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
  const candidates: { key: string; name: string; atStart: boolean }[] = [];

  for (const sentence of text.split(/(?<=[.!?:\n])\s+/)) {
    const trimmed = sentence.replace(/^[\s*\-•\d.)]+/, "");
    let first = true;

    for (const m of trimmed.matchAll(CANDIDATE)) {
      const atStart = first && m.index === 0;
      first = false;

      /* trim stopwords off both ends: "Both Semrush And" → "Semrush" */
      const words = m[1].trim().split(/\s+/);
      while (words.length > 1 && isStop(words[words.length - 1])) words.pop();
      while (words.length > 1 && isStop(words[0])) words.shift();

      const name = words.join(" ");
      if (name.length < 3 || name.length > 32) continue;
      if (words.every(isStop)) continue;

      const key = normalizeKey(name);
      if (!key || blocked.has(key)) continue;

      /* a multi-word name at a sentence start is safe — grammar doesn't
         capitalise two words in a row */
      candidates.push({ key, name, atStart: atStart && words.length === 1 });
    }
  }

  const confirmed = new Set(
    candidates.filter((c) => !c.atStart).map((c) => c.key),
  );

  const counts = new Map<string, { name: string; count: number }>();
  for (const c of candidates) {
    if (c.atStart && !confirmed.has(c.key)) continue;
    const existing = counts.get(c.key);
    if (existing) existing.count++;
    else counts.set(c.key, { name: c.name, count: 1 });
  }

  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit)
    .map(({ name, count }) => ({ name, count }));
}
