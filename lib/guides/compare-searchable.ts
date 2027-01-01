import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  base: "/compare",
  slug: "searchable",
  title: "Prominelle vs Searchable: a short fix list or a full content studio?",
  seoTitle: "Prominelle vs Searchable: price, engines, content",
  description: "Prominelle starts at $29, Searchable at $125. Compare questions tracked, AI engines, add-on costs, articles and site audits, with real screenshots of both tools.",
  excerpt: "Searchable gives you a content studio, site audits and an AI agent for $125 a month. Prominelle gives you a ranked list of fixes for $29. The right one depends on how much you will publish.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We make Prominelle, so weigh our opinion with that in mind. Searchable facts come from its homepage, pricing page and feature pages, read on ${CHECKED}. We have not run a paid Searchable account, so we do not judge how good its articles are.`,
  verdict: [
    { label: "Choose Prominelle if", text: "You are a founder or small team, and you want to know the next thing to fix each week." },
    { label: "Choose Searchable if", text: "You publish several articles a week and want writing, audits and tracking in one place." },
    { label: "Price", text: "Prominelle **$29 or $99**. Searchable **$125 or $400**, then custom." },
    { label: "Watch out for", text: "On Searchable, Google AI Mode and Gemini are **paid add-ons**. On Prominelle, Perplexity and AI Overviews are **not available**." },
    { label: "Free first look", text: "Prominelle: one full scan, no card. Searchable: a 14-day trial." },
  ],
  sections: [
    {
      id: "difference",
      title: "The main difference",
      blocks: [
        { t: "p", text: "Searchable wants to be the place where your team does all its AI search work. It tracks answers, crawls your site, writes articles and gives you an agent you can chat with. That is a lot of product, and the price reflects it." },
        { t: "p", text: "Prominelle does less on purpose. It asks your buyers' questions, shows who AI names instead of you, and hands you a ranked list. You do the top item. It checks if the answer changed. For most small teams, that loop is the whole job." },
        { t: "p", text: "Here is a quick test. Count the articles you published last month. If the number is above ten, Searchable's 20-article plan could pay for itself. If it is two, you would be buying a kitchen to make toast." },
      ],
    },
    {
      id: "table",
      title: "Prominelle vs Searchable at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "Searchable"], rows: [
          ["Starting price", "$29 a month (Pro)", "$125 a month (Pro)"],
          ["Next plan", "$99 a month (Growth)", "$400 a month (Scale)"],
          ["Tracked questions", "25 on Pro, 50 on Growth", "100 on Pro, 500 on Scale"],
          ["AI apps included", "ChatGPT, Google AI Mode, Gemini", "ChatGPT, Google AI Overviews, Perplexity"],
          ["More AI apps", "None yet", "Paid add-ons, $25 to $200 each"],
          ["Ranked fixes with drafts", "Yes, on both plans", "Agent suggests actions and can do the work"],
          ["AI-written articles", "5 or 15 a month", "20 or 80 a month"],
          ["Site audits", "Site check included", "200 or 1,000 a month"],
          ["Before-and-after check", "Yes, same questions asked again", "Trend lines"],
          ["Brands or projects", "1 on Pro, 3 on Growth", "1 on Pro, 10 on Scale"],
          ["Seats", "1 on Pro, 3 on Growth", "Unlimited"],
          ["MCP", "Yes", "Yes"],
          ["API", "No public API", "Yes"],
          ["White-label reports", "No", "On Scale"],
          ["Try it", "Free scan, no card", "14-day trial"],
        ] },
      ],
    },
    {
      id: "tracking",
      title: "Round 1: seeing where you stand",
      blocks: [
        { t: "p", text: "Searchable's visibility screen is one of the clearest we have seen. The trend is on the left, and the brand ranking with share of voice and sentiment is on the right." },
        shot("searchable-dashboard", "Searchable visibility overview with a seven-day trend and a ranking of eight bike brands", "Searchable's visibility overview, captured from its homepage on December 30, 2026."),
        { t: "p", text: "Prominelle shows the same two things, and adds a third: the next page to get listed on." },
        shot("prominelle-ranking", "Prominelle visibility trend with the next page to get listed on and a brand ranking table", "Prominelle: you and your rivals on the same answers. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "**Better at this: Searchable** on volume. A hundred questions show more of your market than 25. Prominelle is better if AI Mode and Gemini are the apps you care about, because they are in the price." },
      ],
    },
    {
      id: "fixing",
      title: "Round 2: getting the work done",
      blocks: [
        { t: "p", text: "The two tools disagree about what you need here." },
        { t: "p", text: "**Searchable** gives you an agent. You ask why visibility dropped or what to write next, and it answers from your data. Its content tool writes a page, scores it from 0 to 100 for AI readiness and sends it to WordPress or Webflow as a draft. If you enjoy steering a tool like that, it is powerful." },
        { t: "p", text: "**Prominelle** gives you a list. You do not need to know what to ask. The top item is the one we expect to matter most, with the reason and a draft next to it. Many items are not articles at all: get listed on a page AI already cites, correct a wrong price, fix a blocked crawler." },
        shot("prominelle-fixes", "Prominelle worklist with a drafted outreach email, fixes by status and a before and after result", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "That matters because your own articles are only part of the answer. In [our study of 83 ChatGPT answers](/research/chatgpt-software-picks), 131 of the 152 pages ChatGPT used had “best” or “top” in the title. Most were lists on other people's sites. Writing more on your own blog does not put you on those." },
        { t: "p", text: "**Better at this: a tie.** Searchable for writing a lot. Prominelle for choosing what to do." },
      ],
    },
    {
      id: "cost",
      title: "Round 3: what you will really pay",
      blocks: [
        shot("searchable-pricing", "Searchable plans: Pro at 125 dollars, Scale at 400 dollars and custom Enterprise, with included models and add-ons", "Searchable's plans on December 30, 2026. Compare “Models tracked” with “Available add-ons”."),
        { t: "p", text: "Searchable Pro includes three engines. If you want the same three that Prominelle tracks, you pay for two add-ons:" },
        { t: "table", head: ["To track ChatGPT, AI Mode and Gemini", "Per month", "What you get"], rows: [
          ["Prominelle Pro", "$29", "25 questions, weekly"],
          ["Prominelle Growth", "$99", "50 questions, daily, 3 brands"],
          ["Searchable Pro + AI Mode ($25) + Gemini ($50)", "$200", "100 questions, plus AI Overviews and Perplexity, 20 articles, 200 audits"],
        ] },
        { t: "p", text: "Searchable is not overpriced for what it includes. You just have to use it. Paying $125 for a studio you open twice a month is the expensive choice." },
        { t: "p", text: "**Better at this: Prominelle** for small budgets. **Searchable** if several people will use it, since seats are free." },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "Prominelle", domain: "prominelle.com", points: ["You want one clear next step each week", "Your buyers use ChatGPT, AI Mode or Gemini", "You publish a few pages a month", "You want proof that a fix worked"] },
          { name: "Searchable", domain: "searchable.com", points: ["You publish 10 or more pages a month", "Your buyers use Perplexity", "Several people need a login", "You want an API or white-label reports"] },
        ] },
        { t: "callout", tone: "tip", title: "Not sure yet?", text: "Run the [free Prominelle scan](/scan) first. If the fix list is mostly “write new pages”, a content studio makes sense. If it is mostly “get on these lists” or “correct this fact”, it does not." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Is Prominelle cheaper than Searchable?", a: "Yes. Prominelle is $29 or $99 a month. Searchable is $125 or $400. Searchable includes more questions, more articles and unlimited seats for that money." },
          { q: "Does Searchable track Google AI Mode and Gemini?", a: "Yes, as paid add-ons. AI Mode is $25 a month and Gemini is $50 a month on its pricing page. ChatGPT, Google AI Overviews and Perplexity are included." },
          { q: "Does Prominelle track Perplexity?", a: "No. It tracks ChatGPT, Google AI Mode and Gemini. If Perplexity matters to you, Searchable includes it." },
          { q: "Can I use both?", a: "You can, but most small teams should not. Pick the one that matches your bottleneck: deciding what to do, or producing it." },
          { q: "What if neither fits?", a: "See our list of [Searchable alternatives](/blog/searchable-alternatives). It covers seven tools from $29 to $95 a month." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("searchable", "prominelle"),
    { label: "Searchable homepage", href: "https://www.searchable.com/", note: `read ${CHECKED}` },
    { label: "Searchable: AI agent", href: "https://www.searchable.com/features/agent", note: `read ${CHECKED}` },
    { label: "Searchable: content optimization", href: "https://www.searchable.com/features/content", note: `read ${CHECKED}` },
    { label: "Our study of the pages ChatGPT cites", href: "/research/chatgpt-software-picks", note: "83 answers, December 15 to 25, 2026" },
  ],
  related: ["searchable-alternatives", "ai-visibility-tools-that-give-fixes", "ai-visibility-tool-pricing"],
};
