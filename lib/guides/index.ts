import type { Guide } from "@/lib/docs/types";
import { guide as howAiPicksBrands } from "./how-ai-picks-brands";
import { guide as mentionsVsCitations } from "./mentions-vs-citations";
import { guide as getOnThePagesAiCites } from "./get-on-the-pages-ai-cites";
import { guide as peecAlternatives } from "./peec-alternatives";
import { guide as otterlyAlternatives } from "./otterly-alternatives";
import { guide as checkIfChatgptRecommends } from "./check-if-chatgpt-recommends-your-saas";
import { guide as getRecommended } from "./get-your-saas-recommended-by-chatgpt";
import { guide as affordableTools } from "./affordable-ai-visibility-tools";
import { guide as peecOtterlyProfound } from "./peec-vs-otterly-vs-profound";
import { guide as fixWrongFacts } from "./fix-wrong-chatgpt-facts";
import { guide as toolPricing } from "./ai-visibility-tool-pricing";
import { guide as chatgptCites } from "./see-which-websites-chatgpt-cites";
import { guide as searchableAlternatives } from "./searchable-alternatives";
import { guide as whyNotRecommended } from "./why-chatgpt-is-not-recommending-your-software";
import { guide as trackMentions } from "./track-brand-mentions-in-ai-search";
import { guide as profoundAlternatives } from "./profound-alternatives";
import { guide as vsPeec } from "./compare-peec";
import { guide as vsOtterly } from "./compare-otterly";
import { guide as vsSearchable } from "./compare-searchable";
import { guide as vsSemrush } from "./compare-semrush";
import { guide as vsAhrefsBrandRadar } from "./compare-ahrefs-brand-radar";
import { guide as vsScrunch } from "./compare-scrunch";
import { guide as vsZipTie } from "./compare-ziptie";
import { guide as vsRankscale } from "./compare-rankscale";
import { guide as vsSeVisible } from "./compare-se-visible";
import { guide as vsAthenaHq } from "./compare-athenahq";
import { guide as vsHubspotAeo } from "./compare-hubspot-aeo";
import { guide as vsProfound } from "./compare-profound";
import { guide as vsAiclicks } from "./compare-aiclicks";
import { guide as vsLlmrefs } from "./compare-llmrefs";
import { guide as vsBusinessHub } from "./compare-chatgpt-business-hub";
import { guide as claimBusiness } from "./claim-your-business-on-chatgpt";
import { guide as profoundPricing } from "./profound-pricing";
import { guide as smallBusinessTools } from "./ai-visibility-tools-for-small-businesses";
import { guide as toolsThatGiveFixes } from "./ai-visibility-tools-that-give-fixes";
import { guide as trackGeminiPerplexity } from "./track-gemini-and-perplexity-mentions";
import { guide as semrushAlternatives } from "./semrush-ai-toolkit-alternatives";
import { guide as ahrefsAlternatives } from "./ahrefs-brand-radar-alternatives";
import { guide as scrunchAlternatives } from "./scrunch-alternatives";
import { guide as storeChecks } from "./check-if-chatgpt-can-find-your-online-store";
import { guide as whatIsGeo } from "./what-is-geo";
import { guide as showUpInAiMode } from "./how-to-show-up-in-google-ai-mode";
import { guide as recommendedByGemini } from "./how-to-get-recommended-by-gemini";
import { guide as queryFanOut } from "./query-fan-out";
import { guide as howOftenToCheck } from "./how-often-to-check-ai-visibility";
import { guide as measureAiCustomers } from "./measure-customers-from-chatgpt";
import { guide as llmsTxtSchema } from "./do-llms-txt-and-schema-help";

/* Newest first. Same-day articles keep the order they have here. */
export const GUIDES: Guide[] = [
  whatIsGeo,
  showUpInAiMode,
  recommendedByGemini,
  queryFanOut,
  howOftenToCheck,
  measureAiCustomers,
  llmsTxtSchema,
  storeChecks,
  claimBusiness,
  profoundPricing,
  getRecommended,
  affordableTools,
  peecOtterlyProfound,
  fixWrongFacts,
  toolPricing,
  chatgptCites,
  searchableAlternatives,
  whyNotRecommended,
  trackMentions,
  profoundAlternatives,
  smallBusinessTools,
  toolsThatGiveFixes,
  trackGeminiPerplexity,
  semrushAlternatives,
  ahrefsAlternatives,
  scrunchAlternatives,
  checkIfChatgptRecommends,
  otterlyAlternatives,
  peecAlternatives,
  howAiPicksBrands,
  mentionsVsCitations,
  getOnThePagesAiCites,
].sort((a, b) => b.published.localeCompare(a.published));

/** Long head-to-heads. Same shape as a guide, but they live under /compare. */
export const HEAD_TO_HEADS: Guide[] = [vsPeec, vsOtterly, vsSearchable, vsSemrush, vsAhrefsBrandRadar, vsScrunch, vsZipTie, vsRankscale, vsSeVisible, vsAthenaHq, vsHubspotAeo, vsProfound, vsAiclicks, vsLlmrefs, vsBusinessHub];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
