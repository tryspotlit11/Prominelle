/* ── Rivals people really compare ───────────────────────────────────────
   The scan flow's competitors come from a live ChatGPT answer first
   (app/api/scan/preview). That answer takes 40 s to several minutes, so it
   often misses the 70 s window, and the person used to get an empty list —
   which also left the comparison questions without rivals.

   This is the second source, and it is real demand, not a model's memory
   (lib/derive.ts explains why recalled rivals get invented): Google's
   suggestions for "<brand> vs" and "<brand> or" are the brands many people
   actually compared this one with.

     "allbirds vs"  →  rothy, on cloud, vessi, hoka, vivaia, atoms …
     "pipedrive vs" →  hubspot, salesforce, monday, zoho, attio …

   Suggestions also carry noise ("roto rooter vs plumber", "vs drano"), so
   one small model call keeps only real competing brands, spells each the
   way the brand does ("rothy" → "Rothy's", "rare beauty blush" → "Rare
   Beauty") and adds its website for the logo. It may only pick from the
   names Google gave; it never adds one. Best effort: [] on any failure.
   ───────────────────────────────────────────────────────────────────── */

import { suggest } from "@/lib/demand";
import { ungroundedQuery } from "@/lib/gemini";
import { cleanHost } from "@/lib/scan-setup";

export interface Rival {
  name: string;
  domain?: string;
}

/* Words that trail a comparison search and aren't part of the rival's name. */
const TRAIL = /\s+(reddit|reviews?|pricing|price|cost|comparison|compared|which is better|better|features|2\d{3}|for .+|uk|usa|canada|australia)$/i;
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/* "Roto-Rooter" is searched as "roto rooter" */
const plain = (s: string) => s.toLowerCase().replace(/[-_.]+/g, " ").replace(/\s+/g, " ").trim();

export async function rivalsFromSearch(input: {
  brandName: string;
  nounPhrase: string;
  category: string;
  language: string;
  country: string;
}): Promise<Rival[]> {
  const brand = plain(input.brandName);
  if (brand.length < 3) return [];

  /* Google's order is popularity, so the first time a name shows up is
     its rank */
  const prefixes = [`${brand} vs `, `${brand} or `];
  const lists = await Promise.all(prefixes.map((p) => suggest(p, input.language, input.country)));
  const seen = new Set<string>([key(brand)]);
  const candidates: string[] = [];
  lists.forEach((list, i) => {
    for (const s of list) {
      const t = plain(s);
      /* Google may correct the brand ("spotlit" → "spotlight"); those are
         someone else's searches */
      if (!t.startsWith(prefixes[i])) continue;
      let rest = t.slice(prefixes[i].length).trim();
      for (let n = 0; n < 3 && TRAIL.test(rest); n++) rest = rest.replace(TRAIL, "").trim();
      const k = key(rest);
      if (rest.length < 2 || rest.split(" ").length > 4 || seen.has(k)) continue;
      seen.add(k);
      candidates.push(rest);
    }
  });
  if (candidates.length === 0) return [];

  const prompt = `People searched Google for "${input.brandName} vs ..." and "${input.brandName} or ...". ${input.brandName} sells ${input.nounPhrase} (category: ${input.category}).

Names from those searches, most searched first:
${candidates.map((c) => `- ${c}`).join("\n")}

Keep ONLY names that are a company or brand selling the same kind of offer to the same buyers: a service business competes with other service businesses, not with products people use themselves (a plumber's rival is another plumbing company, not a drain-cleaner bottle). Drop generic words and job titles (like "plumber"), product types, places, and ${input.brandName} itself or its own products. Never add a name that is not in the list.

For each one you keep, in the same order:
- "name": the brand as it writes its own name (a product line becomes its maker, e.g. "rare beauty blush" -> "Rare Beauty"; "on cloud" -> "On")
- "domain": its official website, bare (like "hubspot.com"), or null if unsure

Reply with ONLY a JSON array: [{"name":"...","domain":"..."}]`;

  try {
    const raw = await ungroundedQuery(prompt, { temperature: 0, maxTokens: 600 });
    const json = raw.match(/\[[\s\S]*\]/);
    if (!json) return [];
    const parsed = JSON.parse(json[0]) as unknown;
    if (!Array.isArray(parsed)) return [];
    const out: Rival[] = [];
    const kept = new Set<string>([key(brand)]);
    for (const item of parsed) {
      const r = item as { name?: unknown; domain?: unknown };
      const name = typeof r.name === "string" ? r.name.replace(/\s+/g, " ").trim().slice(0, 60) : "";
      if (name.length < 2 || kept.has(key(name))) continue;
      /* the model may only pick: the name must trace back to a search */
      if (!candidates.some((c) => key(c).includes(key(name)) || key(name).includes(key(c)))) continue;
      kept.add(key(name));
      const domain = cleanHost(r.domain);
      out.push(domain ? { name, domain } : { name });
    }
    return out;
  } catch (err) {
    console.warn("[rivals] search rivals failed:", err instanceof Error ? err.message : err);
    return [];
  }
}
