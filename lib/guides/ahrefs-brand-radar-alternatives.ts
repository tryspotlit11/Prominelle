import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, orderNote, tool, toolSources } from "./tools";

export const guide: Guide = {
  slug: "ahrefs-brand-radar-alternatives",
  title: "7 Ahrefs Brand Radar alternatives, sorted by why you are looking",
  seoTitle: "7 Ahrefs Brand Radar alternatives (prices, Dec 2026)",
  description: "Brand Radar's index starts at $199 and custom prompts at $50. Compare 7 alternatives by reason: price, fixes, more prompts or market research. With screenshots.",
  excerpt: "People leave Brand Radar for different reasons: an empty chart, a high price, or data with no next step. Find your reason first, then the tool.",
  category: "Alternatives",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `Prices and limits come from each tool's own page, read on ${CHECKED}. We did not score products by hand. We make Prominelle, one of the seven.`,
  verdict: [
    { label: "“The chart is empty”", text: "**Ahrefs custom prompts** first, then **OtterlyAI** or **Prominelle** (ours). Small brands need their own questions, not an index." },
    { label: "“I don't know what to do next”", text: "**Searchable** ($125) for content, or **Prominelle** ($29, ours) for a ranked list." },
    { label: "“$199 is too much”", text: "**ZipTie** (about 1 cent a check) or **OtterlyAI** ($29)." },
    { label: "“I need market research”", text: "**Semrush AI toolkit** ($99, yearly) or **Profound** (custom)." },
    { label: "Stay with Ahrefs if", text: "You use its custom prompts daily. At $50 for 2,500 checks, it is hard to beat on price." },
  ],
  sections: [
    {
      id: "before",
      title: "Before you leave: check which half you are using",
      blocks: [
        { t: "p", text: "Brand Radar is sold in two parts, and many people judge the whole by one of them." },
        { t: "table", head: ["", "AI Visibility Index", "Custom prompts"], rows: [
          ["What it is", "625 million prompts, already collected", "Your own questions, checked for you"],
          ["Good for", "Known brands and whole markets", "Any brand, small ones included"],
          ["Price", "From $199 a month, $699 for all models", "From $50 for 2,500 checks"],
          ["Refresh", "Monthly", "Daily, weekly or monthly"],
          ["In your Ahrefs plan", "No, extra", "5, 10 or 20 prompts a day are included"],
        ] },
        shot("ahrefs-custom-prompts", "Ahrefs tracked prompts list with tags, location, platforms and date added", "Custom prompts in Ahrefs. From ahrefs.com, December 30, 2026."),
        { t: "p", text: "If you pay $199 and see almost nothing, your brand may be too new for the index. The fix might be the $50 half, and not a new tool. Ahrefs says that itself." },
      ],
    },
    {
      id: "table",
      title: "Brand Radar alternatives compared",
      blocks: [
        { t: "table", head: ["Tool", "Starts at", "What you track", "Main reason to switch"], rows: [
          ["Ahrefs Brand Radar", "$50 / $199", "2,500 checks / index", ""],
          ["[OtterlyAI](#tool-otterlyai)", "$29", "About 20 questions, daily", "Simple and cheap"],
          ["[Prominelle](#tool-prominelle)", "$29", "25 questions, 3 AI apps", "Drafted fixes"],
          ["[ZipTie](#tool-ziptie)", "From about $26", "You choose", "Lowest price per check"],
          ["[Peec AI](#tool-peec-ai)", "$95", "50 questions, daily", "Analytics for a team"],
          ["[Semrush AI toolkit](#tool-semrush-ai-visibility-toolkit)", "$99, yearly", "25 prompts + research", "Research at half the price"],
          ["[Searchable](#tool-searchable)", "$125", "100 questions", "Writes the content"],
          ["[Profound](#tool-profound)", "Custom", "Set in contract", "Enterprise research"],
        ] },
      ],
    },
    {
      id: "small-brand",
      title: "If your brand is small and the data is thin",
      blocks: [
        orderNote("By your reason for leaving, not from best to worst."),
        tool("otterly", {
          bestFor: "a cheap daily look at your own questions",
          body: [
            "If you want tracking without the rest of Ahrefs, this is an easy start. About 20 questions a day on three basic engines for $29, in a report you can read in a minute.",
          ],
          pros: ["Daily at $29", "12 engines to pick from", "Unlimited team members"],
          cons: ["Credits take maths", "Big step to $189"],
        }),
        tool("prominelle", {
          bestFor: "a product AI does not name yet",
          body: [
            "Zero mentions is a normal start, and an index cannot help you with it. Prominelle asks 25 questions about your category and shows who gets named in your place, and which pages caused it. The gap is the useful part.",
            "It then ranks what to do and drafts it. We use it on ourselves: in 353 answers about our own market, we were named zero times. That is our worklist. Read the full [Prominelle vs Ahrefs Brand Radar](/compare/ahrefs-brand-radar) page.",
          ],
          pros: ["Useful from zero mentions", "Drafts for pages and outreach", "Free scan, no card"],
          cons: ["No market index", "Three AI apps", "Costs more than Ahrefs for daily checks"],
        }),
      ],
    },
    {
      id: "price",
      title: "If the price is the problem",
      blocks: [
        tool("ziptie", {
          bestFor: "many checks for little money",
          body: [
            "ZipTie charges about a cent per check, and less with all seven engines. So does Ahrefs in effect: $50 for 2,500 checks is two cents. ZipTie adds page audits and an action queue, and you do not need an SEO suite around it.",
          ],
          pros: ["About half of Ahrefs' $50 plan per check", "Seven engines, Bing included", "Unlimited seats and projects"],
          cons: ["No Claude or Grok", "Content and API are add-ons"],
        }),
      ],
    },
    {
      id: "team",
      title: "If you need a tool your whole team can use",
      blocks: [
        tool("peec", {
          bestFor: "a marketing team with someone who owns AI search",
          body: [
            "Peec has the depth Ahrefs users expect: position, sentiment, sources, and claims with their origin. Everyone can log in on every plan. It is built around your prompts and not around a market database.",
          ],
          pros: ["Unlimited users", "Claim checking", "Actions linked to sources"],
          cons: ["50 questions for $95", "Three engines at a time"],
        }),
        tool("searchable", {
          bestFor: "a team that needs content, not only data",
          body: [
            "Its AI agent works on top of your tracking and writes, scores and audits pages. That is the step Brand Radar leaves to you. ChatGPT, AI Overviews and Perplexity are included; others cost extra.",
          ],
          pros: ["20 articles a month", "Site audits included", "Unlimited seats"],
          cons: ["AI Mode and Gemini cost extra", "$125 to start"],
        }),
      ],
    },
    {
      id: "research",
      title: "If you need market research",
      blocks: [
        tool("semrush", {
          bestFor: "looking up any brand for half the price",
          body: [
            "Semrush is the most direct replacement for the index. You can look up any domain, see topics with volume and difficulty, and compare rivals. It costs $99 a month per domain, but you pay for a year and there is no trial.",
          ],
          pros: ["Research and 25 tracked prompts together", "300 brand queries a day", "Links to SEO data"],
          cons: ["Billed yearly", "No free trial", "Extra domains cost $99 each"],
        }),
        tool("profound", {
          bestFor: "a large brand with a research budget",
          body: [
            "Profound has its own prompt-volume data, up to 11 engines and people to help you. There is no public price for brands any more, so expect a call.",
          ],
          pros: ["Prompt volumes", "Enterprise security", "Agents that prepare work"],
          cons: ["No public price", "You must book a demo"],
        }),
      ],
    },
    {
      id: "choose",
      title: "A short way to decide",
      blocks: [
        { t: "list", ordered: true, items: [
          "**Search your brand in the free preview** on the Brand Radar page. If you appear often, the index is useful to you.",
          "**If you do not appear, write 10 questions** and use the custom prompts your Ahrefs plan already includes.",
          "**Look at the results for a week.** If you know what to do, you do not need another tool.",
          "**If you do not, try a tool that drafts the fix.** [Our scan is free](/scan), and Searchable has a 14-day trial.",
        ] },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "What is the best free alternative to Ahrefs Brand Radar?", a: "For one-time checks, a free Prominelle scan covers 25 questions in three AI apps. If you pay for Ahrefs already, your plan includes 5 to 20 daily custom prompts at no extra cost." },
          { q: "Why does Brand Radar show no data for my brand?", a: "The index covers prompts people ask at scale. A new or niche brand may not appear in those answers. Track your own questions instead." },
          { q: "Which alternative has the biggest prompt database?", a: "Ahrefs itself states 625 million prompts. Semrush and Profound also have prompt databases. Smaller trackers, ours included, only use the questions you set." },
          { q: "Is $50 enough for daily tracking in Ahrefs?", a: "For 25 questions on three engines, yes. That is about 2,250 of the 2,500 checks. Claude, Muse Spark and Grok use many more checks each." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("ahrefs", "prominelle", "otterly", "ziptie", "peec", "searchable", "semrush", "profound"),
    { label: "Ahrefs custom prompts: plans and check costs", href: "https://ahrefs.com/ai-prompt-tracking", note: `read ${CHECKED}` },
    { label: "Semrush knowledge base: AI Visibility Toolkit", href: "https://www.semrush.com/kb/1493-ai-visibility-toolkit", note: `read ${CHECKED}` },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["semrush-ai-toolkit-alternatives", "profound-alternatives", "ai-visibility-tool-pricing"],
};
