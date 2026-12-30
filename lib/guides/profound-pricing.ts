import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR, toolSources } from "./tools";

const READ = "December 31, 2026";

export const guide: Guide = {
  slug: "profound-pricing",
  title: "Profound pricing: what it costs and why old prices are wrong",
  seoTitle: "Profound Pricing (Dec 2026): No Public Price for Brands",
  description: "Profound has no public price for brands now. The $399 and $499 figures are old. See what its page says, what to ask on the call, and tools with public prices.",
  excerpt: "Search for Profound's price and you will find $399 or $499. Both are out of date. Here is what its own page says today, and how to get a real number fast.",
  category: "Buyer's guide",
  cover: "sources",
  published: "2026-12-31",
  author: AUTHOR,
  basis: `We make Prominelle, a smaller and cheaper tool. Everything about Profound comes from its pricing page and FAQ, read on ${READ}. We have not seen a Profound contract.`,
  verdict: [
    { label: "Price for brands", text: "**Custom.** One plan, Enterprise. You book a demo to get a number." },
    { label: "Old prices", text: "Profound's FAQ says the Starter and Growth plans for brands ended in **September 2026**." },
    { label: "Free trial", text: "None listed for brands." },
    { label: "Need a price today?", text: "Fifteen other tools show theirs. Compare them in our [cost calculator](/tools/ai-visibility-cost-calculator)." },
  ],
  sections: [
    {
      id: "now",
      title: "What Profound's pricing page says",
      blocks: [
        shot("profound-pricing", "Profound pricing page with a single Enterprise plan marked Custom and a Get a Demo button", "Profound's pricing page for brands on December 30, 2026. It was the same a day later."),
        { t: "table", head: ["Question", "Answer on the page"], rows: [
          ["Monthly price", "Not shown. The plan is marked “Custom”"],
          ["AI engines", "Up to 11"],
          ["How often it checks", "Daily"],
          ["Seats", "Unlimited"],
          ["Security", "SSO/SAML and SOC 2"],
          ["How to start", "“Get a Demo”"],
        ] },
      ],
    },
    {
      id: "old",
      title: "Why you still see $399 and $499",
      blocks: [
        { t: "p", text: "Many articles were written when Profound sold smaller plans to brands. Those plans are gone for new customers, but the articles are not. AI answers read those articles, so they can repeat the old price too." },
        { t: "p", text: "If a page gives you a dollar price for Profound, look for its date. If it is before September 2026, do not plan a budget with it." },
      ],
    },
    {
      id: "ask",
      title: "How to get a useful quote",
      blocks: [
        { t: "p", text: "Send this before the call. It saves you one meeting." },
        { t: "copy", title: "Email to sales", text: "Hi,\n\nWe are comparing AI visibility tools and would like a price before a call.\n\nWe want to track [50] questions in [ChatGPT, Gemini and Perplexity], for [1] brand and [3] people.\n\nCould you tell us:\n1. The total for one year\n2. The shortest contract\n3. Which AI engines are included\n4. What costs extra, and what happens when we pass a limit\n\nThank you,\n[Name]" },
        { t: "callout", tone: "tip", title: "Compare the same thing", text: "A quote for 11 engines is not comparable with a plan for 3. Decide which AI apps your buyers use before you ask." },
      ],
    },
    {
      id: "worth",
      title: "When is a custom price worth it?",
      blocks: [
        { t: "choose", items: [
          { name: "Talk to Profound", domain: "tryprofound.com", points: ["You need SSO and SOC 2", "You track many engines, brands or countries", "You want AI crawler logs and prompt volume", "Someone owns AI search full time"] },
          { name: "Pick a public price", domain: "prominelle.com", points: ["You are a founder or a small team", "Three to seven AI apps are enough", "You want to start this week", "You want to stop any month"] },
        ] },
        { t: "p", text: "For the second group, see [Profound alternatives with public prices](/blog/profound-alternatives), or read [Prominelle vs Profound](/compare/profound)." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How much does Profound cost per month?", a: "There is no public monthly price for brands. Its page shows one Enterprise plan marked “Custom”." },
          { q: "Does Profound have a free plan?", a: "We found none on its pricing page for brands. You start with a demo." },
          { q: "Is Profound's $499 plan still available?", a: "Not for new brand customers, according to its own FAQ. The smaller brand plans ended in September 2026." },
          { q: "What is a cheaper option?", a: "Several tools start at $29 to $99 a month, ours among them. They cover fewer AI engines and have fewer company features." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "Profound pricing and FAQ", href: "https://www.tryprofound.com/pricing", note: `read ${READ}` },
    ...toolSources("prominelle"),
  ],
  related: ["profound-alternatives", "ai-visibility-tool-pricing", "peec-vs-otterly-vs-profound"],
};
