import type { Guide } from "@/lib/docs/types";
import { shot, shotFile } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, orderNote, tool, toolSources } from "./tools";

export const guide: Guide = {
  slug: "profound-alternatives",
  title: "7 Profound alternatives with prices you can see",
  seoTitle: "7 Profound alternatives with public prices (Dec 2026)",
  description: "Profound no longer lists self-serve plans for brands. Compare 7 alternatives with public prices from $29 a month, by team size, AI engines and what each does better.",
  excerpt: "Profound ended its self-serve plans and now sells to brands by contract. If you want a public price and a start today, these seven tools are worth your time.",
  category: "Alternatives",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `Prices and limits come from each tool's own page, read on ${CHECKED}. We have not used Profound's paid product. What we say about it comes from its public pages. Prominelle, one of the seven, is our own product.`,
  verdict: [
    { label: "Closest to Profound's scope", text: "**Scrunch** ($250): 8 engines, site work for AI agents, and an enterprise path." },
    { label: "Growing marketing team", text: "**Peec AI** ($95): daily analytics, unlimited users." },
    { label: "Small SaaS team", text: "**OtterlyAI Lite** ($29) for daily numbers, or **Prominelle** ($29, ours) for a weekly list of fixes." },
    { label: "Several brands or clients", text: "**Geoptie Professional** ($99): 10 brands with white-label reports." },
    { label: "Stay with Profound if", text: "You need SSO, dedicated support and up to 11 engines under one contract." },
  ],
  sections: [
    {
      id: "what-changed",
      title: "What changed at Profound",
      blocks: [
        { t: "p", text: "Many articles still list Profound at $399 or $499 a month. Those prices are gone. Profound's own FAQ says it retired the Starter and Growth plans for brands in September 2026. For brands, the pricing page now shows one plan, Enterprise, with a custom price." },
        shot("profound-pricing", "Profound pricing page with a single Enterprise plan marked Custom and a Get a Demo button", "Profound's pricing page for brands on December 30, 2026: one plan, no public number."),
        { t: "p", text: "For that you get daily tracking in up to 11 engines, unlimited seats, SSO and SOC 2, an API, prompt-volume data, AI crawler analytics, and an AI Marketer that finds and drafts work. It is a serious product. It is also a sales call, a contract and more than most small teams need." },
        { t: "callout", tone: "note", title: "Check the date on any Profound price", text: "If a list or an AI answer gives you a Profound price in dollars, it is probably reading an old page. Ask Profound for a quote." },
      ],
    },
    {
      id: "table",
      title: "Profound alternatives compared",
      blocks: [
        { t: "table", head: ["Tool", "Starts at", "Questions", "AI engines", "Buy without a call?"], rows: [
          ["Profound", "Custom", "By contract", "Up to 11", "No"],
          ["[Scrunch](#tool-scrunch)", "$250", "15,000 responses", "8", "Yes"],
          ["[Peec AI](#tool-peec-ai)", "$95", "50, daily", "3 of your choice", "Yes"],
          ["[SE Visible](#tool-se-visible)", "$89", "75, daily", "All in the plan", "Yes"],
          ["[OtterlyAI](#tool-otterlyai)", "$29", "About 20, daily", "3 of 12", "Yes"],
          ["[Prominelle](#tool-prominelle)", "$29", "25, weekly", "3", "Yes"],
          ["[Geoptie](#tool-geoptie)", "$49 ($99 for 100)", "15, daily", "4 of 10", "Yes"],
          ["[HubSpot AEO](#tool-hubspot-aeo)", "$50", "25", "6", "Yes"],
        ] },
      ],
    },
    {
      id: "tools",
      title: "The 7 Profound alternatives",
      blocks: [
        orderNote("Closest to Profound's scope first, then smaller tools."),
        tool("scrunch", {
          bestFor: "mid-size companies that want more than tracking",
          body: [
            "Scrunch is the nearest match to Profound's idea: watch the answers, then change what AI agents see on your site. Core covers eight engines, five seats and 20 pages of content work a month.",
          ],
          pros: ["Eight engines on the public plan", "Site and content work included", "Enterprise plan when you need it"],
          cons: ["$250 is a lot for a first tool", "One brand and five seats on Core"],
        }),
        tool("peec", {
          bestFor: "a marketing team that wants daily analytics at a public price",
          body: [
            "Peec covers most of what a mid-size team used Profound's old plans for: visibility, sentiment, position, sources and competitors, updated daily. Its Actions view turns the data into tasks, and it checks the facts AI states about you.",
          ],
          pros: ["Clear monthly price", "Unlimited users on every plan", "MCP on all plans, API from Pro"],
          cons: ["Three engines per self-serve plan", "SSO only on Enterprise"],
        }),
        tool("sevisible", {
          bestFor: "more questions a day for a fixed price",
          body: [
            "SE Visible keeps it plain: 75 questions checked daily in every engine in the plan. It is a tracker first, so bring your own plan for what to fix.",
          ],
          pros: ["75 daily questions for $89", "API and MCP on every plan", "14-day trial"],
          cons: ["Less help with what to do next", "One location per project on Basic"],
        }),
        tool("otterly", {
          bestFor: "a first paid tracker on a tight budget",
          image: shotFile("otterly-audit", "OtterlyAI GEO audit showing which AI crawlers can reach a website", "OtterlyAI's GEO audit checks whether AI crawlers can read a page. From its website, December 30, 2026."),
          body: [
            "Otterly gives you daily tracking for $29 and a site audit that shows which AI crawlers can reach you. You keep the question list short on Lite, then jump to $189 when you outgrow it.",
          ],
          pros: ["12 engines to choose from", "Useful GEO audit", "Free trial without a sales call"],
          cons: ["About 20 questions on Lite", "API and MCP start on Standard"],
        }),
        tool("prominelle", {
          bestFor: "a SaaS team without an AI search specialist",
          image: shotFile("prominelle-dashboard", "Prominelle overview with visibility rate, answers naming you, share of voice, average position and the next page to work on", "Prominelle's overview: your place, your rivals and what to do next. A real scan of Tally, a public brand that is not our customer."),
          body: [
            "Profound gives a big team many tools. Prominelle gives a small team one list. It asks 25 buyer questions a week in ChatGPT, Google AI Mode and Gemini, shows who gets named and which pages were used, and writes the draft for the next fix.",
            "We have a separate page that puts the two side by side: [Prominelle vs Profound](/compare/profound). For the price story, read [Profound pricing](/blog/profound-pricing).",
          ],
          pros: ["Free first scan, then $29", "Each fix comes with a draft and a before-and-after check", "Set up in minutes, no demo"],
          cons: ["3 AI apps against Profound's 11", "No SSO, no prompt-volume data, no crawler analytics", "3 seats at most"],
        }),
        tool("geoptie", {
          bestFor: "agencies and groups with many brands",
          body: [
            "Profound sells a separate agency plan. Geoptie puts ten brands, white-label reports and an API in a $99 plan. You pick four of ten engines per brand.",
          ],
          pros: ["10 brands on Professional", "White-label reports", "Claude and Copilot at no extra cost"],
          cons: ["15 questions on Starter", "Not built for enterprise security needs"],
        }),
        tool("hubspot", {
          bestFor: "teams already running on HubSpot",
          body: [
            "HubSpot now sells AEO tracking on its own. It covers six engines including Claude, and the data sits next to your CRM and content. HubSpot says Claude, AI Mode and AI Overviews are still in public beta.",
          ],
          pros: ["Six engines for $50", "Free trial without a card", "Sits next to your CRM"],
          cons: ["25 questions, then you buy more", "Best value only if you use HubSpot"],
        }),
      ],
    },
    {
      id: "small-saas",
      title: "Which Profound alternative fits a small SaaS?",
      blocks: [
        { t: "p", text: "Look at three things before the feature list: can you start this week, will one person use it, and does it tell that person what to do?" },
        { t: "table", head: ["Your situation", "Start with", "Why"], rows: [
          ["Founder doing marketing alone", "Prominelle Pro", "One ranked list a week, drafts included"],
          ["You report numbers every week", "Peec AI or SE Visible", "Daily data and shareable reports"],
          ["You only need a baseline", "A free scan, or OtterlyAI Lite", "Little or no cost to learn if AI search matters to you"],
          ["Security review before any purchase", "Profound or Scrunch Enterprise", "SSO, SOC 2 and a contract"],
        ] },
        { t: "p", text: "Here is what ChatGPT itself advised a SaaS company on December 30. Its split matches ours for Peec, Otterly and Profound:" },
        shot("chatgpt-peec-otterly-profound", "ChatGPT recommends Peec AI for growing SaaS, OtterlyAI for tight budgets and Profound for enterprise", "ChatGPT's answer on December 30, 2026, logged out. One answer on one day, so treat it as an example."),
      ],
    },
    {
      id: "ai-named",
      title: "Which tools AI apps name in this category",
      blocks: [
        { t: "bars", title: "Share of 353 AI answers that name each tool", items: [
          { label: "Peec AI", value: 76 }, { label: "OtterlyAI", value: 75 }, { label: "Semrush", value: 62 }, { label: "Profound", value: 54 }, { label: "Ahrefs", value: 54 }, { label: "Scrunch", value: 26 }, { label: "Prominelle", value: 0, you: true },
        ], caption: `${ANSWER_SET} Being named often is not the same as being right for you.` },
        { t: "p", text: "Yes, our own line is zero. We are new, and this is the problem our product works on. We would rather show you the number than hide it." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How much does Profound cost in 2026?", a: "Profound does not publish a price for brands. Its pricing page shows a custom Enterprise plan and a demo button. The older Starter and Growth plans ended in September 2026, by its own FAQ." },
          { q: "Is there a free Profound alternative?", a: "Prominelle's first scan is free with no card: 25 buyer questions in ChatGPT, Google AI Mode and Gemini. AthenaHQ also lists a free Essential plan with a $25 credit." },
          { q: "What is the cheapest Profound alternative?", a: "Prominelle Pro and OtterlyAI Lite both cost $29 a month. Prominelle checks weekly and drafts fixes. Otterly checks about 20 questions daily." },
          { q: "Which alternative covers the most AI engines?", a: "Rankscale lists more than 20 apps and models on every plan from $99. OtterlyAI has 12 to pick from. More engines only help if your buyers use them." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("profound", "prominelle", "peec", "otterly", "scrunch", "sevisible", "geoptie", "hubspot"),
    { label: "Profound Answer Engine Insights", href: "https://www.tryprofound.com/features/answer-engine-insights", note: `read ${CHECKED}` },
    { label: "Rankscale pricing", href: "https://rankscale.ai/pricing", note: `read ${CHECKED}` },
    { label: "AthenaHQ pricing", href: "https://athenahq.ai/plans", note: `read ${CHECKED}` },
  ],
  related: ["peec-vs-otterly-vs-profound", "searchable-alternatives", "affordable-ai-visibility-tools"],
};
