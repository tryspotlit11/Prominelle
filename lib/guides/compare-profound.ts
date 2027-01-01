import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, toolSources } from "./tools";

const READ = "December 31, 2026";

export const guide: Guide = {
  base: "/compare",
  slug: "profound",
  title: "Prominelle vs Profound: a $29 fix list or an enterprise platform?",
  seoTitle: "Prominelle vs Profound: price and features (Dec 2026)",
  description: "Profound has no public price for brands: one custom Enterprise plan, up to 11 AI engines. Prominelle starts at $29 for 3 apps and drafted fixes. Compare both.",
  excerpt: "These two are rarely right for the same company. Profound is a large platform sold by contract. Prominelle is a small tool you can start tonight. This page helps you see quickly which side you are on.",
  category: "Comparison",
  cover: "prove",
  published: "2026-12-14",
  updated: "2026-12-31",
  author: AUTHOR,
  basis: `We make Prominelle. Profound facts come from its pricing and product pages, read again on ${READ}. We have not used a paid Profound account.`,
  verdict: [
    { label: "Choose Profound if", text: "You are a larger company that needs many engines, SSO, SOC 2, crawler analytics and people to help you set up." },
    { label: "Choose Prominelle if", text: "You are a founder or a small team and want a public price, a free first look and a short list of fixes." },
    { label: "Price", text: "Profound: **custom**, by quote. Prominelle: **$29 or $99** a month." },
    { label: "Watch out for", text: "Old articles quote Profound at $399 or $499. Its FAQ says the Starter and Growth plans ended in **September 2026**." },
    { label: "Free first look", text: "Profound: none listed, you book a demo. Prominelle: one full scan, no card." },
  ],
  sections: [
    {
      id: "price",
      title: "What does Profound cost now?",
      blocks: [
        { t: "p", text: "Nobody outside a sales call can tell you. Since September 2026 the pricing page for brands shows one plan, Enterprise, marked “Custom”. If a list or an AI answer gives you a dollar figure, it is reading an old page." },
        shot("profound-pricing", "Profound pricing page with a single Enterprise plan marked Custom and a Get a Demo button", "Profound's pricing page for brands on December 30, 2026. It had not changed when we looked again a day later."),
        { t: "p", text: "Ours is on [the pricing page](/pricing): $29 a month for Pro, $99 for Growth, and a first scan that is free." },
        { t: "callout", tone: "tip", title: "Four questions for the Profound call", text: "What is the total for one year? How long is the contract? Which of the 11 engines are in it? What happens when the AI Marketer credits run out?" },
      ],
    },
    {
      id: "table",
      title: "Prominelle vs Profound at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "Profound"], rows: [
          ["Price", "$29 or $99 a month", "Custom"],
          ["Start without a call", "Yes", "No, book a demo"],
          ["AI apps", "ChatGPT, Google AI Mode, Gemini", "Up to 11, with Perplexity, Claude, Grok, DeepSeek and AI Overviews among them"],
          ["Tracked questions", "25 or 50", "Set in your contract"],
          ["Checks", "Weekly on Pro, daily on Growth", "Daily"],
          ["Ranked fixes with drafts", "Yes", "Suggestions and agents that prepare work"],
          ["Before-and-after check per fix", "Yes", "Not listed on the pricing page"],
          ["AI crawler visits to your site", "Access check only", "Yes, with Cloudflare, Vercel, AWS and others"],
          ["Prompt volume data", "No", "Yes"],
          ["Shopping answers", "No", "Yes, in ChatGPT"],
          ["Seats", "1 or 3", "Unlimited"],
          ["SSO and SOC 2", "No", "Yes"],
          ["MCP / API", "MCP yes, public API no", "API yes"],
        ] },
      ],
    },
    {
      id: "profound-better",
      title: "Where Profound is clearly better",
      blocks: [
        shot("profound-dashboard", "Profound visibility score chart next to a ranked list of competing brands", "Profound's Answer Engine Insights, from its product page on December 30, 2026."),
        { t: "list", items: [
          "**Coverage.** Eleven engines against our three.",
          "**Depth.** It can log AI crawlers on your site and estimate how often people ask a question. We do neither.",
          "**Company needs.** Single sign-on, SOC 2, unlimited seats and dedicated support. If your security team has a form to fill in, stop here and call Profound.",
          "**Fact checking at scale.** It checks what AI says about you across engines.",
        ] },
        shot("profound-factcheck", "Profound fact check view with claims AI makes about a brand", "Profound's fact checks, from its website on December 30, 2026."),
      ],
    },
    {
      id: "prominelle-better",
      title: "Where Prominelle fits better",
      blocks: [
        shot("prominelle-dashboard", "Prominelle overview with visibility rate, share of voice, average position and the next page to work on", "Prominelle's overview: your place, your rivals and what to do next. A real scan of Tally, a public brand that is not our customer."),
        { t: "list", items: [
          "**You can know tonight.** Type your website, check the questions, read the answers. No meeting.",
          "**One list.** A big platform needs somebody to run it. We rank the work and draft the first item.",
          "**The price is small enough to stop.** If it does not help after a month, you lost $29.",
        ] },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "Profound", domain: "tryprofound.com", points: ["AI search has its own budget and owner", "You need 4 or more engines", "Security review comes before any purchase", "You want crawler and prompt-volume data"] },
          { name: "Prominelle", domain: "prominelle.com", points: ["You do marketing next to other work", "ChatGPT, AI Mode and Gemini are enough", "You want to start without a call", "You need drafts more than dashboards"] },
        ] },
        { t: "p", text: "In between? Look at [seven Profound alternatives with public prices](/blog/profound-alternatives). Peec AI and Scrunch sit between us and Profound." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Does Profound have a free trial?", a: "None is listed on its pricing page for brands. The button is “Get a Demo”." },
          { q: "What happened to Profound's Starter plan?", a: "Profound's own FAQ says the Starter and Growth plans for brands were retired in September 2026. New brand customers get a custom Enterprise plan." },
          { q: "Is Prominelle a replacement for Profound?", a: "For a small team that mainly wants to know who AI names and what to fix, yes. For an enterprise that needs 11 engines, SSO or crawler logs, no." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("prominelle"),
    { label: "Profound pricing and FAQ", href: "https://www.tryprofound.com/pricing", note: `read ${READ}` },
    { label: "Profound Answer Engine Insights", href: "https://www.tryprofound.com/features/answer-engine-insights", note: "read December 30, 2026" },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["profound-alternatives", "peec-vs-otterly-vs-profound", "ai-visibility-tool-pricing"],
};
