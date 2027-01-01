/* The evidence list behind /research/what-works-in-ai-search.

   Rules: open the source before adding a row. Say who measured it and what the
   test can't show. When two honest tests disagree, the row goes to "unsure",
   even if one answer suits us. Vendor results are labelled by name. */

export const WORKS_PATH = "/research/what-works-in-ai-search";
export const WORKS_PUBLISHED = "2027-01-02";

export type Evidence = { who: string; found: string; href: string };
export type Tactic = { name: string; short: string; evidence: Evidence[]; but: string; todo: string };
export type Verdict = { id: "works" | "unsure" | "no"; title: string; sub: string; items: Tactic[] };

export const VERDICTS: Verdict[] = [
  {
    id: "works",
    title: "Worth your time",
    sub: "More than one source points the same way, or the AI company says so itself.",
    items: [
      {
        name: "Get on the “best” lists in your category",
        short: "The strongest pattern in our own data and in others’.",
        evidence: [
          { who: "Prominelle", found: "“Best” and “top” pages were 59% of the links in Google AI Mode, 52% in Gemini and 24% in ChatGPT.", href: "/research/chatgpt-vs-gemini-vs-ai-mode" },
          { who: "Ahrefs", found: "Lists were 43.8% of the page types in ChatGPT’s sources, across 750 questions.", href: "https://ahrefs.com/blog/best-lists-research/" },
          { who: "OtterlyAI", found: "Being in top-10 lists went together with being recommended.", href: "https://insights.otterly.ai/" },
        ],
        but: "It is a link, not proof. Known brands are on more lists anyway. Seer saw Gemini cut list citations by 40% in March 2026.",
        todo: "Find the three lists AI uses most for your question. Write to those authors first.",
      },
      {
        name: "Be talked about on other websites",
        short: "Mentions count, even without a link.",
        evidence: [
          { who: "Ahrefs", found: "Across 75,000 brands, web mentions moved with AI visibility (0.66 to 0.71, where 1 is a perfect match). The number of pages on a brand’s own site hardly did (0.19).", href: "https://ahrefs.com/blog/ai-brand-visibility-correlations/" },
        ],
        but: "Big brands have more of everything. Google warns against fake mentions and says its systems block spam.",
        todo: "Spend less time on your tenth blog post and more on being named on someone else’s site.",
      },
      {
        name: "Put the answer at the top of the page",
        short: "AI rarely reads to the end.",
        evidence: [
          { who: "Peec AI", found: "In 92% of 1,640 pages, the part ChatGPT used began in the first tenth of the page.", href: "https://peec.ai/blog/how-to-get-cited-by-chatgpt" },
        ],
        but: "One company’s look at leaked ChatGPT data. It is good writing for people too, so there is little to lose.",
        todo: "Answer the title in your first two sentences. Move the story below.",
      },
      {
        name: "Make sure Google can index you and may use you in AI",
        short: "This one is a rule, not a theory.",
        evidence: [
          { who: "Google", found: "A page must be indexed and allowed to show a snippet. The site must also be included in the Search Console setting for AI features.", href: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide" },
        ],
        but: "Being allowed in does not mean being chosen. “Include” is the default, so most sites have nothing to change.",
        todo: "In Search Console, open Settings, then “Search generative AI”, and check it says “Include”.",
      },
    ],
  },
  {
    id: "unsure",
    title: "Still not clear",
    sub: "Good tests disagree, or the answer depends on the AI app.",
    items: [
      {
        name: "Schema markup",
        short: "Two tests, two answers.",
        evidence: [
          { who: "Ahrefs", found: "1,885 pages added schema. ChatGPT citations moved +2.2% and AI Mode +2.4%, both too small to tell from nothing. AI Overviews fell 4.6%.", href: "https://ahrefs.com/blog/schema-ai-citations/" },
          { who: "OtterlyAI", found: "Reports that it helped in Google AI Mode and AI Overviews only.", href: "https://insights.otterly.ai/" },
          { who: "Google", found: "Says it is not needed for its AI features, but still useful for normal results.", href: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide" },
        ],
        but: "The Ahrefs test is much larger and has a control group.",
        todo: "Add it for normal Google results. Do not expect AI to notice.",
      },
      {
        name: "Reddit",
        short: "Strong in Gemini, weak in ChatGPT.",
        evidence: [
          { who: "Ahrefs", found: "Reddit held 29.9% of the citations among Gemini’s top sources in November 2026.", href: "https://ahrefs.com/blog/most-cited-domains-gemini/" },
          { who: "Prominelle", found: "Gemini linked to Reddit in 35% of our answers and AI Mode in 25%. ChatGPT almost never did.", href: "/research/chatgpt-vs-gemini-vs-ai-mode" },
          { who: "OtterlyAI", found: "ChatGPT cut Reddit from 4.01% to 0.44% of its citations.", href: "https://insights.otterly.ai/" },
        ],
        but: "These shares can move a lot in a few weeks.",
        todo: "Answer real questions there if your buyers use it. Never post fake praise.",
      },
      {
        name: "YouTube",
        short: "The strongest pattern in one study, a sudden drop in another.",
        evidence: [
          { who: "Ahrefs", found: "YouTube mentions had the closest match with AI visibility of anything tested (0.74).", href: "https://ahrefs.com/blog/ai-brand-visibility-correlations/" },
          { who: "Seer", found: "Gemini’s use of YouTube fell from 18% of answers to 3% within weeks.", href: "https://seerinteractive.com/insights/gemini-citations-decreased-23pp-why-that-matters" },
        ],
        but: "The first is a match, not a cause. The second covers 20 brands.",
        todo: "A few honest demo videos are fine. Do not start a channel only for AI.",
      },
      {
        name: "A new year in the title",
        short: "The pages that were not touched grew too.",
        evidence: [
          { who: "OtterlyAI", found: "Changed pages grew 56% and 61%. The page left alone grew about the same.", href: "https://insights.otterly.ai/" },
          { who: "Peec AI", found: "An old year in the title hurt: ChatGPT picked those pages less often.", href: "https://peec.ai/blog/how-to-get-cited-by-chatgpt" },
        ],
        but: "Changing only the date is also misleading for readers.",
        todo: "Check the facts again, then change the year. Never the other way round.",
      },
    ],
  },
  {
    id: "no",
    title: "Skip it",
    sub: "Tested without effect, or it can hurt you.",
    items: [
      {
        name: "llms.txt",
        short: "Almost nobody opens the file.",
        evidence: [
          { who: "Ahrefs", found: "97% of about 38,000 llms.txt files got no visit at all in May 2026.", href: "https://ahrefs.com/blog/llmstxt-study/" },
          { who: "Google", found: "Says Google Search ignores it. It neither helps nor harms.", href: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide" },
          { who: "OtterlyAI", found: "Saw no measurable effect.", href: "https://insights.otterly.ai/" },
        ],
        but: "It can help AI coding tools read developer docs. We have one ourselves and expect nothing from it.",
        todo: "If it takes you five minutes, fine. If someone charges for it, no.",
      },
      {
        name: "Thousands of AI-written pages",
        short: "The quickest way to lose Google.",
        evidence: [
          { who: "OtterlyAI", found: "Both test sites were removed from Google.", href: "https://insights.otterly.ai/" },
          { who: "Google", found: "Making pages for every possible wording, mainly to influence results, breaks its spam rules.", href: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide" },
        ],
        but: "Using AI to help write one good, checked page is allowed.",
        todo: "One page per real question, with something in it only you know.",
      },
      {
        name: "Hidden text and hidden instructions for AI",
        short: "No gain, real risk.",
        evidence: [{ who: "OtterlyAI", found: "Hidden text and hidden prompts had no effect, and some platforms flagged them as abuse.", href: "https://insights.otterly.ai/" }],
        but: "There is no good version of this.",
        todo: "If an agency did this for you, have it removed.",
      },
      {
        name: "Markdown copies of your pages",
        short: "AI reads normal pages fine.",
        evidence: [
          { who: "OtterlyAI", found: "No measurable effect on AI visits or citations.", href: "https://insights.otterly.ai/" },
          { who: "Google", found: "Says you do not need special files or Markdown to appear.", href: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide" },
        ],
        but: "Developer docs are a separate case.",
        todo: "Keep one good HTML page.",
      },
    ],
  },
];
