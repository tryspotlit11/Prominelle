import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  base: "/compare",
  slug: "hubspot-aeo",
  title: "Prominelle vs HubSpot AEO: which one if you do not use HubSpot?",
  seoTitle: "Prominelle vs HubSpot AEO: $29 vs $50 a month",
  description: "HubSpot AEO costs $50 a month for 25 prompts on 6 AI engines. Prominelle costs $29 for 25 questions and drafted fixes. See which fits with and without HubSpot.",
  excerpt: "HubSpot AEO is $50, covers six AI engines and works without the rest of HubSpot. That makes it one of our closest rivals. Here is where each one wins.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We make Prominelle. HubSpot facts come from its AEO product page, read on ${CHECKED}. We did not run a paid HubSpot AEO account. Its page does not say how often prompts are checked, so we do not either.`,
  verdict: [
    { label: "Choose Prominelle if", text: "You do not use HubSpot, and you want drafts and a check after each fix." },
    { label: "Choose HubSpot AEO if", text: "Your site, CRM or content already runs on HubSpot, or you need six engines." },
    { label: "Price", text: "Prominelle **$29 or $99**. HubSpot AEO **$50**, or $45 a month paid yearly." },
    { label: "Same on both", text: "25 questions on the entry plan, and a free start without a card." },
    { label: "Watch out for", text: "HubSpot says three of its six engines (Claude, AI Mode, AI Overviews) are in **public beta**." },
  ],
  sections: [
    {
      id: "what-is-it",
      title: "What HubSpot AEO is, and what it is not",
      blocks: [
        { t: "p", text: "HubSpot has several things with similar names. The AEO Grader is a free one-time check. AEO is also included in Marketing Hub Pro and Enterprise, with more prompts. **HubSpot AEO** is the standalone product, and that is what we compare here. You can buy it without any other HubSpot plan." },
        shot("hubspot-pricing", "HubSpot AEO pricing: 50 dollars a month with multi-engine coverage, sentiment, share of voice, prompt tracking and recommendations", "HubSpot AEO's price box, December 30, 2026."),
        { t: "p", text: "Prominelle is one product with two plans. It does not connect to a CRM and does not try to." },
      ],
    },
    {
      id: "table",
      title: "Prominelle vs HubSpot AEO at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "HubSpot AEO"], rows: [
          ["Price", "$29 (Pro) or $99 (Growth) a month", "$50 a month, $45 paid yearly"],
          ["Tracked questions", "25 or 50", "25, with more to buy"],
          ["AI apps", "ChatGPT, Google AI Mode, Gemini", "Those three, plus Perplexity, Claude and AI Overviews"],
          ["Checks", "Weekly on Pro, daily on Growth", "Not stated on its page"],
          ["Competitors", "Every brand AI names", "Share of voice against competitors"],
          ["Recommendations", "Ranked list with drafts", "Prioritized recommendations with reasons"],
          ["Content writing", "5 or 15 articles a month", "In Marketing Hub plans"],
          ["Before-and-after check", "Yes", "Visibility trend"],
          ["Uses your customer data", "No", "In Marketing Hub Pro and Enterprise"],
          ["In beta", "None", "Claude, AI Mode and AI Overviews"],
          ["Try it", "Free scan, no card", "Free trial, no card"],
        ] },
      ],
    },
    {
      id: "tracking",
      title: "Tracking: HubSpot covers more apps",
      blocks: [
        shot("hubspot-aeo", "HubSpot AEO dashboard with a 35 percent visibility gauge and trend lines for ChatGPT, Perplexity and Gemini", "HubSpot AEO's dashboard, from its product page on December 30, 2026."),
        { t: "p", text: "Six engines for $50 is good value, and Claude is rare at this price. The dashboard is plain and easy to read: one score, one line per engine." },
        { t: "p", text: "Prominelle has three. We chose the ones we can collect from the real apps, the way a buyer sees them. If your buyers use Perplexity or Claude, HubSpot covers a gap that we do not. **Better at this: HubSpot AEO.**" },
      ],
    },
    {
      id: "fixes",
      title: "Fixes: advice or a finished draft",
      blocks: [
        shot("hubspot-recommendations", "HubSpot AEO recommendations next to a table showing which content types AI cites most", "HubSpot AEO's recommendations, as drawn on its product page. December 30, 2026."),
        { t: "p", text: "HubSpot tells you what to create and why: a page, a technical fix, a video, or a partner to contact. It also shows which type of page AI cites. In that example, 77% are lists. That matches what we see in our own data." },
        shot("prominelle-fixes", "Prominelle ranked worklist with a drafted pitch email, status and a before and after result", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "Prominelle goes one step past the advice. The pitch email, the page draft or the prompt for your coding tool is already there. When it is live, we ask the same questions again. **Better at this: Prominelle.**" },
      ],
    },
    {
      id: "hubspot-users",
      title: "If you already use HubSpot",
      blocks: [
        { t: "p", text: "Then look at HubSpot first. In Marketing Hub Pro and Enterprise, its recommendations can use your CRM data, so it knows who your customers are. The writing tools are in the same place. No outside tool can copy that." },
        { t: "p", text: "If you are on one of those two plans, AEO is already included. Try it before you buy the standalone version, or ours." },
        { t: "p", text: "And if you do not use HubSpot? Then you are paying $21 more a month than Prominelle Pro for three extra engines. For some teams that is worth it. For most, a draft is." },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "Prominelle", domain: "prominelle.com", points: ["Your site is not on HubSpot", "You want drafts, not only advice", "You want to see if a fix worked", "You have up to three brands (Growth)"] },
          { name: "HubSpot AEO", domain: "hubspot.com", points: ["You run Marketing Hub or HubSpot CRM", "You need Claude, Perplexity or AI Overviews", "One login for everything matters", "You want everyone to work in one platform"] },
        ] },
        { t: "callout", tone: "tip", title: "Both are free to try", text: "Neither asks for a card. Put the same 25 questions in both. [Start the Prominelle scan](/scan)." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How much does HubSpot AEO cost?", a: "$50 a month, or $45 a month paid yearly. It includes 25 prompts, and you can buy more." },
          { q: "Do I need HubSpot to use HubSpot AEO?", a: "No. It is sold as a standalone product. Some extras, like using CRM data for recommendations, need Marketing Hub Pro or Enterprise." },
          { q: "Which AI engines does HubSpot AEO track?", a: "ChatGPT, Gemini, Perplexity, Claude, Google AI Mode and Google AI Overviews." },
          { q: "What is the difference between the AEO Grader and HubSpot AEO?", a: "The Grader gives you a one-time report. HubSpot AEO tracks your prompts over time and gives recommendations." },
          { q: "Does Prominelle work with a HubSpot website?", a: "Yes. Prominelle reads your public pages, so it does not matter what your site is built with. You publish the drafts yourself." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("hubspot", "prominelle"),
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["ai-visibility-tools-for-small-businesses", "ai-visibility-tools-that-give-fixes", "track-gemini-and-perplexity-mentions"],
};
