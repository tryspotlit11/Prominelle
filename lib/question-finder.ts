/* The buyer question finder (/tools/buyer-question-finder).

   Two lists, never mixed:
   - questions: written for the site from its own homepage, the way the scan
     proposes them. Ours, not measured.
   - searches: what Google's own suggestion box returns for the category, in
     its order. Real searches, with no volume attached.
   No ChatGPT question is asked and nothing is saved. */

import { cleanDomain, deriveBrandInfo } from "@/lib/derive";
import { suggest } from "@/lib/demand";
import { categoryQuestions } from "@/lib/prompts";
import { rivalsFromSearch } from "@/lib/rivals";
import { tidyQuestion } from "@/lib/scan-setup";

export type FoundQuestion = { text: string; kind: string };
export type QuestionResult = {
  domain: string;
  brandName: string;
  sells: string;
  fromSite: boolean;
  questions: FoundQuestion[];
  searches: string[];
};

const KIND: Record<string, string> = {
  discovery: "Best in category",
  audience: "For your buyer",
  usecase_a: "For a job",
  problem_a: "A problem",
  problem_b: "A problem",
  comparison: "Two rivals",
  alternatives: "Switching",
};

/* "ai" and "saas" come back in lowercase from the site reader */
const CASE: Record<string, string> = { ai: "AI", saas: "SaaS", b2b: "B2B", b2c: "B2C", crm: "CRM", seo: "SEO", api: "API", hr: "HR", erp: "ERP", chatgpt: "ChatGPT", pdf: "PDF", sms: "SMS" };
const cased = (t: string) => t.replace(/\b[a-z0-9]+\b/gi, (w) => (w === w.toLowerCase() ? (CASE[w] ?? w) : CASE[w.toLowerCase()] && w.length <= 4 ? CASE[w.toLowerCase()] : w));

const GENERIC = new Set("best tool tools software platform platforms app apps system service services online for and the of with a an to in solution solutions product".split(" "));
const stem = (w: string) => w.replace(/(ing|ers?|ed|s)$/, "");
const words = (t: string) => t.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !GENERIC.has(w)).map(stem);

export async function findQuestions(input: string): Promise<QuestionResult> {
  const domain = cleanDomain(input);
  const brand = await deriveBrandInfo(domain);
  const noun = brand.nounPhrase;
  const market = { language: "en", country: "US" };

  const [rivals, ...lists] = await Promise.all([
    rivalsFromSearch({ brandName: brand.brandName, nounPhrase: noun, category: brand.category, ...market }).catch(() => []),
    ...[`best ${noun} `, `${noun} for `, `${noun} vs `, `${noun} alternative`, `${brand.category} for `].map((p) =>
      suggest(p, market.language, market.country).catch(() => [] as string[]),
    ),
  ]);

  const names = rivals.slice(0, 2).map((r) => r.name);
  const questions: FoundQuestion[] = categoryQuestions(brand, names).map((q) => ({
    text: cased(tidyQuestion(q.question, [brand.brandName, ...names])),
    kind: KIND[q.slot] ?? "Category",
  }))
    /* "best ai tracking tool for ai tracking" says nothing new */
    .filter((q) => {
      const tail = q.text.toLowerCase().split(" for ")[1];
      const own = new Set(words(noun));
      return !tail || !/^best/i.test(q.text) || words(tail).some((w) => !own.has(w));
    });
  questions.push(
    { text: cased(`What is the cheapest ${noun} that is still good?`), kind: "Price" },
    { text: cased(`Which ${noun} is easiest to set up?`), kind: "Setup" },
  );

  /* one suggestion from each list in turn, so no single phrase fills it */
  /* Google sometimes corrects the phrase into another subject ("flight
     tracker"). Keep a suggestion only if it shares the category's own words. */
  const core = [...new Set(words(noun))];
  const need = Math.min(2, core.length);
  const onTopic = (t: string) => {
    const have = new Set(words(t));
    return core.filter((w) => have.has(w)).length >= need && !/\bvoted by\b/i.test(t);
  };
  const seen = new Set<string>();
  const searches: string[] = [];
  for (let i = 0; i < 10 && searches.length < 15; i++) {
    for (const l of lists) {
      const s = l[i]?.trim();
      if (!s || seen.has(s) || s.split(" ").length < 3 || !onTopic(s)) continue;
      seen.add(s);
      if (searches.length < 15) searches.push(s);
    }
  }

  return { domain, brandName: brand.brandName, sells: noun, fromSite: brand.fromSite, questions, searches };
}
