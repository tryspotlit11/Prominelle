/* ── Demand: what people really type ────────────────────────────────────
   A question is only worth tracking if real buyers ask it. We have no
   panel of real ChatGPT conversations (Profound licenses one), but Google's
   search suggestions are the next best public signal: every suggestion is a
   phrase many people have actually typed, in a given country and language.

     "best crm for"  →  "best crm for real estate agents",
                        "best crm for nonprofits", "…for contractors"

   Those modifiers (audiences, use cases, rivals, price words) are what make
   a tracked question real instead of generic. The prompt writer gets them
   as evidence. Best effort: a slow or blocked suggestion call returns [],
   and the questions are written from the site alone. No API key, no cost.
   ───────────────────────────────────────────────────────────────────── */

const ENDPOINT = "https://suggestqueries.google.com/complete/search";
const TIMEOUT_MS = 3000;

export async function suggest(seed: string, language: string, country: string): Promise<string[]> {
  const params = new URLSearchParams({ client: "firefox", ie: "UTF-8", oe: "UTF-8", hl: language, q: seed });
  if (country && country !== "global") params.set("gl", country.toLowerCase());
  try {
    const res = await fetch(`${ENDPOINT}?${params}`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; Prominelle/1.0)" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as unknown;
    const list = Array.isArray(data) && Array.isArray(data[1]) ? (data[1] as unknown[]) : [];
    return list.filter((s): s is string => typeof s === "string");
  } catch {
    return [];
  }
}

/* Navigation and support searches: real, but not buying questions. */
const NOT_BUYING = /\b(login|log in|sign in|sign up|download|app store|apk|customer service|phone number|careers?|jobs?|salary|stock|share price|logo|wiki|meaning|definition|reddit)\b/i;

export interface DemandInput {
  brandName: string;
  nounPhrase: string;
  category: string;
  competitors: string[];
  problems: string[];
  language: string;
  country: string;
}

/** Up to ~60 real search phrases around the category, the rivals and the
    problems, with the brand's own name filtered out (that is measured by
    the one brand question). Empty when suggestions are unavailable. */
export async function searchDemand(input: DemandInput): Promise<string[]> {
  const noun = input.nounPhrase.toLowerCase().trim();
  const cat = input.category.toLowerCase().trim();
  const seeds = new Set<string>([
    `best ${noun}`,
    `best ${cat} for`,
    `${cat} for`,
    `${noun} for`,
    `${cat} vs`,
    `${cat} with`,
    `cheap ${cat}`,
  ]);
  for (const c of input.competitors.slice(0, 2)) {
    seeds.add(`${c.toLowerCase()} alternative`);
    seeds.add(`${c.toLowerCase()} vs`);
  }
  for (const p of input.problems.filter(Boolean).slice(0, 2)) {
    seeds.add(`how to ${p.toLowerCase().split(/\s+/).slice(0, 4).join(" ")}`);
  }

  const lists = await Promise.all([...seeds].slice(0, 12).map((s) => suggest(s, input.language, input.country)));
  const brand = input.brandName.toLowerCase();
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of lists.flat()) {
    const t = s.toLowerCase().replace(/\s+/g, " ").trim();
    if (t.length < 8 || seen.has(t) || seeds.has(t)) continue;
    if (NOT_BUYING.test(t)) continue;
    if (brand.length >= 3 && t.includes(brand)) continue;
    seen.add(t);
    out.push(t);
  }
  return out.slice(0, 60);
}
