import type { Guide } from "@/lib/docs/types";
import { guide as howAiPicksBrands } from "./how-ai-picks-brands";
import { guide as mentionsVsCitations } from "./mentions-vs-citations";
import { guide as getOnThePagesAiCites } from "./get-on-the-pages-ai-cites";

import { guide as peecAlternatives } from "./peec-alternatives";
import { guide as otterlyAlternatives } from "./otterly-alternatives";

/* Newest first. Same-day articles keep reading order: concept → metrics → how-to. */
export const GUIDES: Guide[] = [otterlyAlternatives, peecAlternatives, howAiPicksBrands, mentionsVsCitations, getOnThePagesAiCites].sort(
  (a, b) => b.published.localeCompare(a.published),
);

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
