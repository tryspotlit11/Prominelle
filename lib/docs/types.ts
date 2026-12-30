import type { IconName } from "@/lib/site-data";

/* Content model shared by /docs and /guides. Pages are plain data so the
   sidebar, the "On this page" list, search and reading time all come from
   one source, with no MDX build step.

   Inline text supports a tiny, safe subset (components/docs/Inline.tsx):
     **bold**   `code`   [label](/path or https://…)
   Nothing else is parsed; no HTML is ever injected. */
export type Inline = string;

/* Coded product fragments from components/site/fragments.tsx, rendered as
   live, labelled sample illustrations (fictional brand "Acme Email"). */
export type FragmentName =
  | "answer"
  | "rank"
  | "sources"
  | "fix"
  | "prove"
  | "trend"
  | "crawler"
  | "searchmap"
  | "chips";

export type Block =
  | { t: "p"; text: Inline }
  | { t: "list"; items: Inline[]; ordered?: boolean }
  /** numbered steps with an optional time label ("about 2 minutes") */
  | { t: "steps"; items: { title: string; time?: string; body: Inline }[] }
  | { t: "callout"; tone: "note" | "tip" | "warn"; title?: string; text: Inline }
  | { t: "table"; head: string[]; rows: Inline[][] }
  /** a 2-column grid of cards; `outcome` renders as a muted "Outcome:" line */
  | { t: "cards"; items: { title: string; text: Inline; href?: string; outcome?: Inline; icon?: IconName }[] }
  | { t: "qa"; items: { q: string; a: Inline }[] }
  | { t: "figure"; fragment: FragmentName; caption: Inline }
  | { t: "image"; src: string; w: number; h: number; alt: string; caption: Inline }
  /** a sub-heading inside a long section */
  | { t: "h3"; text: string; id?: string }
  /** two to four headline numbers, each with a plain label */
  | { t: "stats"; items: { value: string; label: Inline }[] }
  /** a small horizontal bar chart; `value` is a percentage, 0-100 */
  | { t: "bars"; title: string; items: { label: string; value: number; note?: string; you?: boolean }[]; caption: Inline }
  | { t: "proscons"; pros: Inline[]; cons: Inline[] }
  /** text the reader can copy: an email, a prompt, a robots.txt rule */
  | { t: "copy"; title: string; text: string }
  /** one reviewed tool: logo, best for, facts, screenshot, good and weak points */
  | {
      t: "tool";
      name: string;
      domain: string;
      bestFor: string;
      facts: [string, Inline][];
      body: Inline[];
      image?: { src: string; w: number; h: number; alt: string; caption: Inline };
      pros: Inline[];
      cons: Inline[];
      /** the one thing to confirm on the vendor's page before paying */
      check?: Inline;
      link: { href: string; label: string };
    }
  /** "Choose X if…" columns at the end of a comparison */
  | { t: "choose"; items: { name: string; domain: string; points: Inline[] }[] }
  /** label → value rows ("Where", "Updated", "Plan") */
  | { t: "kv"; rows: [string, Inline][] };

export type DocSection = {
  /** URL-safe anchor, unique within the page */
  id: string;
  title: string;
  /** optional time label shown after the title, e.g. "about 2 minutes" */
  time?: string;
  blocks: Block[];
};

export type DocGroupId = "start" | "visibility" | "improve" | "manage" | "reference";

export type DocPage = {
  slug: string;
  group: DocGroupId;
  title: string;
  /** one sentence under the H1 */
  lead: string;
  icon: IconName;
  /** ISO date the content was last checked against the app */
  updated: string;
  /** "What you'll get from this page" bullets (2–4) */
  achieve?: string[];
  /** where it lives in the app, e.g. "/app/sources" */
  appPath?: string;
  sections: DocSection[];
  /** slugs of related doc pages */
  seeAlso?: string[];
};

export type GuideCategory = "Explainer" | "How-to" | "Research" | "Comparison" | "Alternatives" | "Buyer's guide";

export type Guide = {
  slug: string;
  title: string;
  /** 1–2 sentence card excerpt */
  excerpt: string;
  category: GuideCategory;
  /** the coded product fragment used as the cover image on cards and the post */
  cover?: FragmentName;
  /** pin as the featured post on /blog */
  featured?: boolean;
  /** ISO date */
  published: string;
  updated?: string;
  author: { name: string; role: string };
  /** what this article is based on: shown in a "How we know" box */
  basis: Inline;
  sections: DocSection[];
  related?: string[];
  /** "/compare" for head-to-head pages; "/blog" when left out */
  base?: "/compare";
  /** search title and description, when the H1 and excerpt are too long for a result */
  seoTitle?: string;
  description?: string;
  /** the answer in a few lines, shown above the article */
  verdict?: { label: string; text: Inline }[];
  /** every outside page the facts come from, with the date we read it */
  sources?: { label: string; href: string; note?: string }[];
};
