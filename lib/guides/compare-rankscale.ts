import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  base: "/compare",
  slug: "rankscale",
  title: "Prominelle vs Rankscale: 3 AI apps with fixes, or 20+ engines with data?",
  seoTitle: "Prominelle vs Rankscale: price, credits, engines",
  description: "Rankscale starts at $99 with 20+ AI engines and credits. Prominelle starts at $29 with drafted fixes. Compare limits, brands and real screenshots before you choose.",
  excerpt: "Rankscale's $20 days are over: it now starts at $99 a month and packs in every engine you can name. Prominelle covers three and spends the effort on what to do next.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We make Prominelle. Rankscale facts come from its homepage and pricing page, read on ${CHECKED}. Its page showed us dollars, while its title says euros, so your currency may differ. We did not run a paid account.`,
  verdict: [
    { label: "Choose Prominelle if", text: "You have one to three products and want weekly fixes for a small budget." },
    { label: "Choose Rankscale if", text: "You track many brands or need many engines, and you like working with data." },
    { label: "Price", text: "Prominelle **$29 or $99**. Rankscale **$99, $229, $385 or $780**." },
    { label: "Watch out for", text: "Many articles and even ChatGPT still say Rankscale costs about $20. **It does not any more.**" },
    { label: "Free first look", text: "Prominelle: one scan, no card. Rankscale: a 7-day trial." },
  ],
  sections: [
    {
      id: "price-myth",
      title: "First, the price you may have read is old",
      blocks: [
        { t: "p", text: "When we asked ChatGPT for cheap AI visibility tools, it put Rankscale first at “around $17 a month”. Here is that answer:" },
        shot("chatgpt-budget-tools", "ChatGPT listing Rankscale first as an ultra-budget option starting around 17 dollars a month", "ChatGPT on December 30, 2026. The $17 price is wrong."),
        { t: "p", text: "And here is Rankscale's own page on the same day:" },
        shot("rankscale-pricing", "Rankscale plans: Pro 99, Pro+ 229, Growth 385 and Enterprise 780 dollars a month with credits and included features", "Rankscale's plans on December 30, 2026."),
        { t: "p", text: "The lowest plan is $99, or $84.15 a month if you pay for a year. We point this out because it changes the comparison. Rankscale is no longer a budget tool. It is a mid-price tool with a lot inside." },
      ],
    },
    {
      id: "table",
      title: "Prominelle vs Rankscale at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "Rankscale"], rows: [
          ["Starting price", "$29 a month (Pro)", "$99 a month (Pro)"],
          ["Next plan", "$99 a month (Growth)", "$229 a month (Pro+)"],
          ["Volume", "25 or 50 questions", "Up to 4,800 AI answers a month on Pro"],
          ["AI engines", "ChatGPT, Google AI Mode, Gemini", "20+ apps and models on every plan"],
          ["Checks", "Weekly on Pro, daily on Growth", "You set the schedule, credits set the limit"],
          ["Brands", "1 or 3", "10 on Pro, up to 100"],
          ["Ranked fixes with drafts", "Yes", "Recommendations (Rankscale Scout)"],
          ["AI-written articles", "5 or 15 a month", "None listed"],
          ["Page audits", "Site check included", "50 a month on Pro"],
          ["Before-and-after check", "Yes", "Trend lines"],
          ["Countries", "Any of 34", "All regions and languages"],
          ["MCP", "Yes", "Yes"],
          ["API", "No public API", "From Pro+ ($229)"],
          ["White-label", "No", "From Growth ($385)"],
          ["Try it", "Free scan, no card", "7-day trial"],
        ] },
      ],
    },
    {
      id: "data",
      title: "Data: Rankscale goes deeper",
      blocks: [
        shot("rankscale-dashboard", "Rankscale dashboard with eight brand metrics for HubSpot and a visibility trend against Salesforce, Pipedrive, Zoho and Attio", "Rankscale's dashboard, from its homepage on December 30, 2026."),
        { t: "p", text: "Eight numbers at the top, a trend below, and filters for engine, topic, tag and search term. Rankscale also shows the searches an AI ran before it answered, and tracks shopping results. Analysts will feel at home." },
        { t: "p", text: "It covers the apps people open, like ChatGPT and AI Mode, and also the models behind them through an API: several versions of GPT, Claude and Gemini, plus Perplexity, DeepSeek and Mistral. For most sellers the apps matter more, since that is what buyers see." },
        { t: "p", text: "**Better at this: Rankscale.**" },
      ],
    },
    {
      id: "work",
      title: "Work: Prominelle goes further",
      blocks: [
        { t: "p", text: "Eight numbers do not tell you what to do on Tuesday. Prominelle starts there." },
        shot("prominelle-fixes", "Prominelle ranked worklist, drafted outreach email, fix statuses and a before and after bar", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "Say AI keeps citing a list you are not on. Prominelle puts it near the top, writes the pitch and tracks it. When the page changes, it asks the same questions again. You see if it helped." },
        { t: "p", text: "Rankscale has recommendations and 50 page audits a month, which is generous. They are most useful to someone who knows how to turn an audit into a plan. **Better at this: Prominelle** if that is not you." },
      ],
    },
    {
      id: "ninety-nine",
      title: "What $99 buys on each side",
      blocks: [
        { t: "p", text: "This is the closest match, because both tools have a $99 plan." },
        { t: "table", head: ["For $99 a month", "Prominelle Growth", "Rankscale Pro"], rows: [
          ["Answers a month", "About 4,500", "Up to 4,800"],
          ["Engines", "3", "20+"],
          ["Brands", "3", "10"],
          ["Drafted fixes", "Included", "Recommendations"],
          ["Articles", "15", "None listed"],
          ["Seats", "3", "Unlimited"],
        ] },
        { t: "p", text: "Prominelle's figure is 50 questions, three apps, every day for 30 days. The data volume is about the same. You choose between more engines and brands, or more finished work." },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "Prominelle", domain: "prominelle.com", points: ["You want to start at $29", "You need drafts and an order of work", "You want articles in the price", "Three AI apps are enough"] },
          { name: "Rankscale", domain: "rankscale.ai", points: ["You manage four or more brands", "You need Claude, Perplexity or DeepSeek", "You want 50 page audits a month", "Several people need a login"] },
        ] },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How much does Rankscale cost?", a: "Pro is $99, Pro+ $229, Growth $385 and Enterprise $780 a month. Yearly billing takes 15% off. Older articles that say $20 are out of date." },
          { q: "What is a Rankscale credit?", a: "Each AI answer uses part of a credit, usually a quarter. Pro has 1,200 credits a month, which Rankscale counts as up to 4,800 answers. Unused credits roll over, up to twice your monthly amount on Pro." },
          { q: "Does Rankscale track Claude and Perplexity?", a: "Yes, as models through an API, on every plan. Prominelle does not track either." },
          { q: "Which one is better for a single product?", a: "Usually Prominelle. Rankscale's ten brand dashboards go unused if you have one brand, and they are part of what you pay for." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("rankscale", "prominelle"),
    { label: "Rankscale homepage", href: "https://rankscale.ai/", note: `read ${CHECKED}` },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["ai-visibility-tool-pricing", "affordable-ai-visibility-tools", "ai-visibility-tools-that-give-fixes"],
};
