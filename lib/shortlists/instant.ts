import { SHORTLISTS, longDate } from "./index";
import type { InstantTopic } from "@/components/shortlists/InstantCheck";

/** The small slice of each shortlist the instant check sends to the browser. */
export const instantTopics = (): InstantTopic[] =>
  SHORTLISTS.map((s) => ({
    slug: s.slug,
    name: s.category,
    question: s.question,
    answers: s.runs.length,
    asked: longDate(s.updated),
    tools: s.brands.map((b) => ({ name: b.name, domain: b.domain, runs: b.runs })),
    sites: s.domains.slice(0, 5).map((d) => ({ domain: d.domain, url: d.pages[0].url, runs: d.runs })),
  })).sort((a, b) => a.name.localeCompare(b.name));
