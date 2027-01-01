import type { Guide } from "@/lib/docs/types";
import { shot, shotFile } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, orderNote, tool, toolSources } from "./tools";

export const guide: Guide = {
  slug: "ai-visibility-tools-for-small-businesses",
  title: "6 AI visibility tools for small businesses, and when you need none",
  seoTitle: "6 AI visibility tools for small businesses (Dec 2026)",
  description: "Six AI visibility tools a small online business can afford, from free checks to $89 a month. What you get, what to skip and how much time each one takes.",
  excerpt: "You have one hour a week and a small budget. Most AI visibility tools are built for teams with neither problem. These six work for a small online business, and we say who should not buy one yet.",
  category: "Buyer's guide",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `Prices and limits come from each tool's own page, read on ${CHECKED}. We picked tools with a public price under $90, a free start and no need for an SEO specialist. We did not score them by hand. Prominelle is our own product.`,
  verdict: [
    { label: "Free first step", text: "Ask ten buyer questions yourself, or run one **free scan**." },
    { label: "Easy daily numbers", text: "**OtterlyAI** ($29). About 20 questions a day." },
    { label: "No time to write", text: "**Prominelle** ($29, ours). A short list of jobs with drafts." },
    { label: "Already on HubSpot", text: "**HubSpot AEO** ($50), or check if your plan already has it." },
    { label: "Lowest tracking cost", text: "**ZipTie**, about a cent per check. You decide the fixes." },
    { label: "Skip all of them if", text: "You are a local shop and your customers find you on a map. Start with your Google Business Profile." },
  ],
  sections: [
    {
      id: "do-you-need-one",
      title: "Do you need one at all?",
      blocks: [
        { t: "p", text: "Let us start with the answer that sells nothing. Many small businesses do not need a paid AI visibility tool today. [Claiming your business on ChatGPT](/blog/claim-your-business-on-chatgpt) is free, and its [Business Hub](/compare/chatgpt-business-hub) may be enough. Use this table." },
        { t: "table", head: ["Your business", "Do this first"], rows: [
          ["Restaurant, salon, plumber, clinic", "Complete your Google Business Profile and get reviews. AI trackers are mostly built for online products"],
          ["Online shop with well-known brands", "Run [five free store checks](/blog/check-if-chatgpt-can-find-your-online-store) first. Then see what AI says"],
          ["Software, online course, web app", "Run a check now. Buyers compare these by asking AI"],
          ["Agency, consultant or B2B service", "Run a check for “best [service] for [customer]”"],
          ["Brand new, no live website", "Wait. There is nothing for AI to read yet"],
        ] },
        { t: "p", text: "If you are in the middle rows, an hour of checking is worth it. Whether you pay depends on what you find." },
      ],
    },
    {
      id: "table",
      title: "The six tools compared",
      blocks: [
        { t: "table", head: ["Tool", "A month", "Questions", "Free start", "Who does the work"], rows: [
          ["[OtterlyAI](#tool-otterlyai)", "$29", "About 20, daily", "Trial", "Mostly you"],
          ["[ZipTie](#tool-ziptie)", "From about $26", "You choose", "7 days, no card", "You, with alerts"],
          ["[Prominelle](#tool-prominelle)", "$29", "25, weekly", "One full scan", "It drafts, you approve"],
          ["[Geoptie](#tool-geoptie)", "$49", "15, daily", "Trial", "Content tools included"],
          ["[HubSpot AEO](#tool-hubspot-aeo)", "$50", "25", "Trial, no card", "You, with advice"],
          ["[SE Visible](#tool-se-visible)", "$89", "75, daily", "14 days", "You"],
        ] },
        { t: "p", text: "The last column matters most for a small business. A tool that leaves the work to you costs $29 plus your Saturday." },
      ],
    },
    {
      id: "tools",
      title: "What each one is like for a small team",
      blocks: [
        orderNote("Roughly by monthly price, lowest first."),
        tool("otterly", {
          bestFor: "someone who likes checking numbers every morning",
          body: [
            "Otterly is one of the oldest and best-known names here, and the report is easy to read. For $29 you can follow about 20 questions a day on three basic engines. You learn quickly how much answers move.",
            "The Lite plan gives three recommendations a week. The next plan is $189, which is a hard jump for a small company.",
          ],
          pros: ["Daily data for $29", "Many AI engines to pick from", "Unlimited team members"],
          cons: ["Credits instead of simple limits", "Limited advice on Lite", "Nothing between $29 and $189"],
        }),
        tool("ziptie", {
          bestFor: "careful spenders who know what they want to track",
          body: [
            "You move sliders for questions, engines and frequency, and the price changes with them. It also tells you when a change is probably just noise, which saves beginners from false joy.",
            "Writing help is extra: $20 a month per brand profile for ten briefs and ten pieces.",
          ],
          pros: ["Pay only for what you check", "Perplexity and Bing included", "Trial without a card"],
          cons: ["You have to set up the plan yourself", "Writing and API cost extra", "Many screens for a beginner"],
          image: shotFile("ziptie-price", "ZipTie plan builder where you tick AI engines and the price updates", "ZipTie's plan builder on December 30, 2026."),
        }),
        tool("prominelle", {
          bestFor: "an owner or a small team selling software or services online",
          body: [
            "You type your website address. Prominelle suggests the questions your buyers ask and puts them to ChatGPT, Google AI Mode and Gemini. Then you see who gets named and which pages the answers came from.",
            "After that you get a list in order of impact. One item might be a page to write, another an email to a site that lists your competitors. The draft is there. You change a few words and send it. Later we ask the same questions again.",
          ],
          pros: ["Plain words, no SEO knowledge needed", "Drafts for pages and emails", "Free scan without a card"],
          cons: ["Not built for local “near me” searches", "Three AI apps only", "One person per account on Pro"],
        }),
        tool("geoptie", {
          bestFor: "a business with two small brands",
          body: [
            "Starter covers two brands, 15 questions and any four of ten engines. Content tools and audits are part of every plan. If you run a shop and a side project, this is the cheapest way to watch both.",
          ],
          pros: ["Two brands for $49", "You pick the engines", "Audits and content on every plan"],
          cons: ["Only 15 questions", "Built with agencies in mind"],
        }),
        tool("hubspot", {
          bestFor: "a business that already runs on HubSpot",
          body: [
            "It is simple and covers six engines for $50, with advice on what to create. If your site and contacts are in HubSpot, everything stays in one place. Marketing Hub Pro and Enterprise already include it, so check your plan first.",
          ],
          pros: ["Six engines, Claude and Perplexity included", "Easy to read", "Trial without a card"],
          cons: ["Best parts need Marketing Hub Pro or Enterprise", "Three of the six engines are in public beta", "Advice, not drafts, in the standalone product"],
        }),
        tool("sevisible", {
          bestFor: "a business with many products or categories",
          body: [
            "If 25 questions cannot cover what you sell, 75 daily ones for $89 is good value. You will need somebody who enjoys data, because the product shows gaps and leaves the next step to you.",
          ],
          pros: ["75 daily questions", "Unlimited seats", "Shows sources that skip you"],
          cons: ["Most expensive in this list", "One location per project on Basic"],
          image: shotFile("se-visible-sources", "SE Visible sources with coverage, brand mention status and gap score", "SE Visible's source list with a gap score. December 30, 2026."),
        }),
      ],
    },
    {
      id: "hour",
      title: "What to do with one hour a week",
      blocks: [
        { t: "p", text: "The tool is the small part. This is a routine that fits a small business, with or without one." },
        { t: "steps", items: [
          { title: "Check", time: "10 minutes", body: "Look at your ten most important questions. Did AI name you? Did it say something wrong?" },
          { title: "Pick one gap", time: "5 minutes", body: "Choose the page AI used most that does not mention you. Or the question where three rivals appear and you do not." },
          { title: "Do one thing", time: "40 minutes", body: "Write one page, send one email to a list, or correct one old price. **One.** Not a plan for ten." },
          { title: "Write it down", time: "5 minutes", body: "Note the date and what you changed. In four weeks, check the same questions again." },
        ] },
        shot("prominelle-fixes", "Prominelle worklist ranked by impact with a drafted email and a before and after result", "The same routine inside Prominelle. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "For ideas on the “one thing”, read [how to get your SaaS recommended by ChatGPT](/blog/get-your-saas-recommended-by-chatgpt). Most of it works for services too." },
      ],
    },
    {
      id: "avoid",
      title: "Four things a small business should not pay for",
      blocks: [
        { t: "list", items: [
          "**A yearly plan in the first month.** Pay monthly until you have used the tool for three months.",
          "**Engines your customers do not use.** Ask your next ten customers. Pay for those apps.",
          "**A promise to be number one in ChatGPT.** Nobody can sell that. Answers change from one person to the next.",
          "**A score without the answer behind it.** If you cannot open the saved answer, you cannot check it.",
        ] },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "What is the best AI visibility tool for a small business?", a: "It depends on what you are short of. For daily numbers, OtterlyAI at $29 or ZipTie is a good choice. If you are short of time and nobody does SEO, look for a tool that drafts the work. Ours, Prominelle, does that for $29. Try it next to one other." },
          { q: "Is there a free AI visibility tool for small businesses?", a: "Prominelle gives you one full scan for free. HubSpot has a free one-time AEO Grader. You can also ask the questions yourself in a logged-out chat." },
          { q: "How much should a small business spend?", a: "Nothing until you have seen a problem. After that, $29 to $50 a month covers most needs." },
          { q: "Does this work for local businesses?", a: "Not well. These tools ask general questions by country, not “near me” questions by street. A complete Google Business Profile is the better first step." },
          { q: "How long until I see a result?", a: "It depends on the fix. When AI already reads a page and that page adds you, it can show within weeks. New pages usually take longer. Nobody can promise a date." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("prominelle", "otterly", "ziptie", "geoptie", "hubspot", "sevisible"),
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["affordable-ai-visibility-tools", "get-your-saas-recommended-by-chatgpt", "ai-visibility-tools-that-give-fixes"],
};
