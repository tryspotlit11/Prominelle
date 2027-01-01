import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  base: "/compare",
  slug: "scrunch",
  title: "Prominelle vs Scrunch: a $29 fix list or a $250 platform for AI agents?",
  seoTitle: "Prominelle vs Scrunch: price, limits and best fit",
  description: "Scrunch Core costs $250 a month, Prominelle starts at $29. Compare AI engines, responses, fixes, agent traffic and seats, with screenshots of both tools.",
  excerpt: "Scrunch is built for brands that care about AI agents visiting their site. Prominelle is built for small teams that want AI to name them. They meet in the middle, but not by much.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We make Prominelle. Scrunch facts come from its homepage, pricing page and platform pages, read on ${CHECKED}. We did not run a Scrunch account.`,
  verdict: [
    { label: "Choose Prominelle if", text: "You are a small SaaS or online business and want AI to start naming you." },
    { label: "Choose Scrunch if", text: "You have a large site, a marketing team, and you want to see and serve the AI agents that visit it." },
    { label: "Price", text: "Prominelle **$29 or $99**. Scrunch Core **$250**, Enterprise custom." },
    { label: "Watch out for", text: "Scrunch's Agent Pages, SSO and API are on **Enterprise only**." },
    { label: "Free first look", text: "Prominelle: one scan, no card. Scrunch: a 7-day trial of Core." },
  ],
  sections: [
    {
      id: "difference",
      title: "The main difference",
      blocks: [
        { t: "p", text: "Two things happen when AI meets your brand. It **talks about you** in an answer. And it **visits your site** to read a page. Most tools only look at the first. Scrunch is serious about both." },
        { t: "p", text: "Scrunch shows which AI bots reach your pages, and on Enterprise it can serve them a lighter version of a page made for machines. It calls that Agent Pages. Big sites with heavy code can gain from this." },
        { t: "p", text: "Prominelle checks that AI crawlers can reach your site, and then puts its effort into the answer itself: who gets named, which pages caused it, and what you should do next." },
      ],
    },
    {
      id: "table",
      title: "Prominelle vs Scrunch at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "Scrunch"], rows: [
          ["Starting price", "$29 a month (Pro)", "$250 a month (Core)"],
          ["Next plan", "$99 a month (Growth)", "Custom (Enterprise)"],
          ["Volume", "25 or 50 questions", "15,000 AI responses a month"],
          ["AI apps", "ChatGPT, Google AI Mode, Gemini", "8 on Core, Perplexity, Grok and Meta AI included"],
          ["Checks", "Weekly on Pro, daily on Growth", "Daily"],
          ["Ranked fixes with drafts", "Yes", "Insights and recommendations"],
          ["Pages written or improved", "5 or 15 articles a month", "10 written and 10 improved a month"],
          ["Before-and-after check", "Yes", "Trends over time"],
          ["AI bot traffic", "Crawler access check", "Yes, 1 domain on Core"],
          ["Pages served to AI agents", "No", "Enterprise only"],
          ["Competitors", "Every brand AI names", "5 on Core"],
          ["Brands and seats", "1 brand and 1 seat on Pro, 3 and 3 on Growth", "1 brand, 5 seats on Core"],
          ["SSO and API", "No", "Enterprise only"],
          ["Try it", "Free scan, no card", "7-day trial"],
        ] },
      ],
    },
    {
      id: "monitoring",
      title: "Seeing where you stand",
      blocks: [
        shot("scrunch-monitoring", "Scrunch monitoring dashboard with competitive presence, brand presence at 38 percent, sentiment and top cited domains", "Scrunch's monitoring view, from its website on December 30, 2026. The brands are made up."),
        { t: "p", text: "Scrunch lets you slice answers by persona, country and buying stage. If you sell to both a CFO and a developer, you can see how AI treats each one. That is real depth, and it needs volume: 15,000 responses a month is roughly 60 questions a day across all eight engines." },
        { t: "p", text: "Prominelle keeps one screen. Your trend, your rank and your next step." },
        shot("prominelle-ranking", "Prominelle visibility trend, next page to get listed on and brand ranking", "Prominelle: you and your rivals on the same answers. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "**Better at this: Scrunch**, if you will use the filters." },
      ],
    },
    {
      id: "acting",
      title: "Doing something about it",
      blocks: [
        { t: "p", text: "Scrunch Core includes ten citation targets a month. These are pages worth getting mentioned on. It also writes ten pages and improves ten more. For a content team that is a steady plan." },
        { t: "p", text: "Prominelle mixes all types of work in one list and puts them in order. It could be a page, a listing, a wrong price or a blocked bot. Each comes with a draft, and a check afterwards." },
        shot("prominelle-fixes", "Prominelle worklist, drafted email, fix status and before and after result", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "**Better at this: Prominelle** for a person working alone. **Scrunch** for a team that can handle twenty pages a month." },
      ],
    },
    {
      id: "visibility",
      title: "Who gets recommended more?",
      blocks: [
        { t: "p", text: "We track how AI answers questions about our own market, so we can show you something no feature table does. This is how often each app named Scrunch:" },
        { t: "bars", title: "Answers that named Scrunch, by AI app", items: [
          { label: "ChatGPT", value: 36, note: "57 of 160" },
          { label: "Gemini", value: 20, note: "20 of 98" },
          { label: "Google AI Mode", value: 15, note: "14 of 95" },
          { label: "Prominelle, all three", value: 0, note: "0 of 353", you: true },
        ], caption: "Our tracking, December 15 to 26, 2026, US. 353 answers to questions about AI visibility tools." },
        { t: "p", text: "Yes, ours is zero. We are new, and we use our own tool to change that. Two lessons here. Scrunch is well known. And the apps disagree a lot, so never judge your brand by one of them." },
      ],
    },
    {
      id: "cost",
      title: "Is Scrunch worth $250 a month?",
      blocks: [
        shot("scrunch-pricing", "Scrunch Core plan at 250 dollars a month beside the custom Enterprise plan with their feature lists", "Scrunch's plans on December 30, 2026."),
        { t: "p", text: "For a company with a marketing team, it can be. Eight engines, five seats and content for $250 is a fair package. What to check first: many of the features Scrunch is known for sit on the right side of that picture, with no price." },
        { t: "p", text: "For a founder with one product, $250 is close to nine months of Prominelle Pro. Start small, learn what your gaps are, and move up when you can name the feature you miss." },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "Prominelle", domain: "prominelle.com", points: ["Your budget is under $100 a month", "One to three people do marketing", "You need to be named first, and optimized later", "ChatGPT, AI Mode and Gemini cover your buyers"] },
          { name: "Scrunch", domain: "scrunch.com", points: ["You have a large or heavy website", "You sell to several types of buyer", "You need Perplexity, Grok or Meta AI", "AI agent traffic is already a topic in your company"] },
        ] },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How much does Scrunch cost?", a: "Core is $250 a month with a 7-day free trial. Enterprise is a custom quote. The pricing page has a separate tab for agencies." },
          { q: "Which AI engines does Scrunch track?", a: "Core lists eight: ChatGPT, Perplexity, Gemini, Google AI Overviews, Google AI Mode, Bing AI Mode, Grok and Meta AI. Claude is an add-on on Enterprise." },
          { q: "Does Prominelle show AI bot visits?", a: "Prominelle checks if AI crawlers can reach your site. It does not log each visit the way Scrunch's agent traffic report does." },
          { q: "Is Scrunch good for startups?", a: "It works, but it is priced for teams. If $250 is a stretch, see the [Scrunch alternatives](/blog/scrunch-alternatives) that start at $29." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("scrunch", "prominelle"),
    { label: "Scrunch: monitoring", href: "https://scrunch.com/platform/monitoring/citations/", note: `read ${CHECKED}` },
    { label: "Scrunch: agent traffic", href: "https://scrunch.com/platform/agent-traffic/", note: `read ${CHECKED}` },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["scrunch-alternatives", "profound-alternatives", "affordable-ai-visibility-tools"],
};
