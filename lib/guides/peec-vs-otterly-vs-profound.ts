import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  slug: "peec-vs-otterly-vs-profound",
  title: "Peec AI vs OtterlyAI vs Profound: how to choose in 2026",
  seoTitle: "Peec AI vs OtterlyAI vs Profound (2026 comparison)",
  description: "OtterlyAI starts at $29, Peec AI at $95, and Profound sells by custom contract. Compare prices, limits, engines, screenshots and which one fits your team.",
  excerpt: "These are three of the names AI apps give most often when you ask for an AI visibility tool. They are built for three different budgets, and that settles most of the choice.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `Facts come from each company's own pages, read on ${CHECKED}. We make Prominelle, a smaller tool in the same market. We did not run paid accounts of these three, so we compare what they offer and cost, not how accurate they are.`,
  verdict: [
    { label: "Tight budget", text: "**OtterlyAI Lite**, $29. Daily checks on about 20 questions." },
    { label: "Growing marketing team", text: "**Peec AI Starter**, $95. 50 daily questions, unlimited users, MCP." },
    { label: "Large company", text: "**Profound**, custom price. Up to 11 engines, SSO and dedicated support." },
    { label: "None of them if", text: "You want one weekly fix list and no dashboard. Then look at [Prominelle](/) at $29. It is ours." },
  ],
  sections: [
    {
      id: "table",
      title: "The three tools side by side",
      blocks: [
        { t: "table", head: ["", "OtterlyAI", "Peec AI", "Profound"], rows: [
          ["Starts at", "$29 a month", "$95 a month", "Custom"],
          ["Middle plan", "$189", "$245", "None public"],
          ["Top public plan", "$489", "$495", "None public"],
          ["Questions", "About 20, 160, 535", "50, 150, 350", "By contract"],
          ["AI engines", "Pick from 12, by credits", "3 per self-serve plan", "Up to 11"],
          ["Checks", "Daily", "Daily", "Daily"],
          ["Users", "Unlimited", "Unlimited", "Unlimited seats"],
          ["MCP", "From $189", "All plans", "Yes"],
          ["API", "From $189", "From $245", "Yes"],
          ["SSO", "Enterprise", "Enterprise", "Yes"],
          ["Start without a call", "Yes, free trial", "Yes, free trial", "No, book a demo"],
        ] },
        { t: "p", text: "Look at the entry and top rows. Otterly and Peec end up at nearly the same price for their biggest public plan. Otterly gives more questions there. Peec gives more analysis." },
      ],
    },
    {
      id: "otterly",
      title: "OtterlyAI: the cheapest way to get daily numbers",
      blocks: [
        shot("otterly-dashboard", "OtterlyAI brand report with coverage, mentions and position for several brands", "OtterlyAI's brand report. From otterly.ai, December 30, 2026."),
        { t: "p", text: "Otterly does the basics well: mentions, position, sentiment and citations, once a day. It also has a detailed site audit and tracks ads in ChatGPT." },
        { t: "p", text: "The plan to understand is Lite. It has 2,000 credits, which is about 20 questions on three basic engines. API, MCP and agent analytics are not included. The next plan costs $189, so many small teams will sit on Lite longer than they want to." },
        { t: "proscons", pros: ["$29 to start", "12 engines to pick from", "Good crawler and content audit"], cons: ["Credits make planning harder", "Big jump from $29 to $189", "3 recommendations a week on Lite"] },
      ],
    },
    {
      id: "peec",
      title: "Peec AI: the best fit for a marketing team",
      blocks: [
        shot("peec-dashboard", "Peec AI dashboard with visibility, sentiment, position, win rate and claim checking", "Peec AI's brand view. From peec.ai, December 30, 2026."),
        { t: "p", text: "Peec feels made for people who already read SEO reports. You get more than a visibility score: win rate, sentiment, the exact claims AI makes about you, and which source each claim came from. Everyone on the team gets a login at no extra cost." },
        shot("peec-actions", "Peec AI Actions page listing opportunities to publish content and get mentioned", "Peec AI's Actions view turns data into tasks. From its product page, December 30, 2026."),
        { t: "p", text: "You pick three engines per plan. Paying more buys more questions, not more engines, until Enterprise." },
        { t: "proscons", pros: ["Deep daily analysis", "Unlimited users, MCP on every plan", "Fact checking and Actions built in"], cons: ["Three times Otterly's entry price", "Three engines until Enterprise", "API starts at $245"] },
      ],
    },
    {
      id: "profound",
      title: "Profound: for large companies with a budget",
      blocks: [
        shot("profound-dashboard", "Profound visibility score over time beside a ranked list of brands", "Profound's Answer Engine Insights. From its product page, December 30, 2026."),
        { t: "p", text: "Profound does the most. On top of tracking it has prompt-volume data, AI crawler analytics, and agents that plan and write work. You also get SSO, SOC 2 and a support team." },
        { t: "p", text: "It no longer sells to small brands by card. Its FAQ says the old Starter and Growth plans were retired in September 2026, so ignore any page that still lists $399 or $499." },
        shot("profound-pricing", "Profound pricing page showing only a custom Enterprise plan", "Profound's pricing for brands on December 30, 2026."),
        { t: "proscons", pros: ["Widest feature set of the three", "Up to 11 engines", "Built for security reviews"], cons: ["No public price or trial", "Needs a sales call", "Too much tool for a small team"] },
      ],
    },
    {
      id: "cost",
      title: "What one brand costs for a year",
      blocks: [
        { t: "p", text: "Say you have one brand, three AI engines and 50 questions a day. This is the plan you would need:" },
        { t: "table", head: ["Tool", "Plan that fits 50 daily questions", "Twelve monthly payments"], rows: [
          ["OtterlyAI", "Standard, $189 (Lite stops near 20)", "$2,268"],
          ["Peec AI", "Starter, $95", "$1,140"],
          ["Profound", "Custom", "Ask for a quote"],
        ] },
        { t: "p", text: "So the cheaper brand is not always the cheaper bill. At 20 questions Otterly wins clearly. At 50, Peec costs about half." },
      ],
    },
    {
      id: "ai-answers",
      title: "Which one do AI apps recommend?",
      blocks: [
        { t: "p", text: "We tracked this over 12 days. Peec and Otterly are close to level. Profound shows up in about half of the answers." },
        { t: "bars", title: "Named in 353 AI answers about this category", items: [{ label: "Peec AI", value: 76 }, { label: "OtterlyAI", value: 75 }, { label: "Profound", value: 54 }, { label: "Prominelle", value: 0, you: true }], caption: ANSWER_SET },
        { t: "table", head: ["Named in", "Peec AI", "OtterlyAI", "Profound"], rows: [
          ["ChatGPT (160 answers)", "81%", "76%", "63%"],
          ["Google AI Mode (95)", "68%", "73%", "35%"],
          ["Gemini (98)", "74%", "77%", "57%"],
        ] },
        { t: "p", text: "When we asked ChatGPT to choose for a SaaS company, it gave the same split we reached from the pricing pages:" },
        shot("chatgpt-peec-otterly-profound", "ChatGPT answer recommending Peec AI for a growing B2B SaaS, OtterlyAI for a tight budget and Profound for enterprise", "ChatGPT on December 30, 2026, logged out. One answer on one day."),
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "OtterlyAI", domain: "otterly.ai", points: ["20 questions are enough", "You want daily checks for $29", "You need a wider choice of engines"] },
          { name: "Peec AI", domain: "peec.ai", points: ["A team will share the tool", "You track 50 to 350 questions", "You want analysis, not only counts"] },
          { name: "Profound", domain: "tryprofound.com", points: ["You are an enterprise", "Security review comes first", "You want agents and support in one contract"] },
        ] },
        { t: "p", text: "Want to see us against each one? Read [Prominelle vs Peec AI](/compare/peec), [Prominelle vs OtterlyAI](/compare/otterly) and [Prominelle vs Profound](/compare/profound)." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Which is best for a B2B SaaS: Peec, Otterly or Profound?", a: "Peec AI for most growing SaaS teams, OtterlyAI if $29 is the limit, and Profound for enterprise needs such as SSO and dedicated support." },
          { q: "Is OtterlyAI cheaper than Peec AI?", a: "To start, yes: $29 against $95. For 50 daily questions on three engines, Peec Starter at $95 is cheaper than Otterly Standard at $189." },
          { q: "Can I still buy Profound for $399 or $499?", a: "No. Profound's FAQ says those plans were retired for new subscriptions in September 2026. Brands now get custom pricing." },
          { q: "Which one tracks the most AI engines?", a: "OtterlyAI lists 12 and Profound up to 11. Peec AI lets you pick 3 on self-serve plans and lists up to 26 models on Enterprise." },
          { q: "Do I need any of them?", a: "Not to begin with. Ask ChatGPT your ten most important buyer questions and note who it names. If you are missing, a tool saves you repeating that every week." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("otterly", "peec", "profound"),
    { label: "OtterlyAI: how many prompts your credits cover", href: "https://help.otterly.ai/amount-searchprompts", note: "dated December 22, 2026" },
    { label: "Peec AI: Actions", href: "https://peec.ai/product/actions", note: `read ${CHECKED}` },
    { label: "Profound Answer Engine Insights", href: "https://www.tryprofound.com/features/answer-engine-insights", note: `read ${CHECKED}` },
  ],
  related: ["profound-alternatives", "peec-alternatives", "otterly-ai-alternatives"],
};
