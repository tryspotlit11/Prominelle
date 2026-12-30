import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, orderNote, tool, toolSources } from "./tools";

export const guide: Guide = {
  slug: "affordable-ai-visibility-tools",
  title: "7 affordable AI visibility tools for startups and small SaaS teams",
  seoTitle: "7 affordable AI visibility tools, $29 to $79 (Dec 2026)",
  description: "AI visibility tools a startup can afford, from free to $79 a month. Real prices, limits and screenshots, plus when a spreadsheet is enough and when to pay.",
  excerpt: "You do not need a $500 platform to learn if ChatGPT knows your product. These tools cost $79 a month or less, and two ways to start cost nothing.",
  category: "Buyer's guide",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We only list tools with a public monthly price of $79 or less that we could read on the tool's own page on ${CHECKED}. We compare plans and limits, not hands-on test scores. Prominelle, second on the list, is our own product.`,
  verdict: [
    { label: "No budget yet", text: "Ask ten buyer questions by hand, or run one [free Prominelle scan](/scan)." },
    { label: "Daily numbers", text: "**OtterlyAI Lite**, $29. About 20 questions a day." },
    { label: "Help with the work", text: "**Prominelle Pro** (ours), $29. Weekly checks and drafted fixes." },
    { label: "Needs Perplexity", text: "**Promptmonitor Starter**, $39, or **OtterlyAI Lite**." },
    { label: "Two brands", text: "**Geoptie Starter**, $49." },
    { label: "Many questions", text: "**LLMrefs**, $79 for 500 prompts, refreshed weekly." },
  ],
  sections: [
    {
      id: "table",
      title: "Affordable AI visibility tools compared",
      blocks: [
        { t: "table", head: ["Tool", "Per month", "Questions", "AI engines", "Checks", "Try it"], rows: [
          ["[OtterlyAI](#tool-otterlyai)", "$29", "About 20", "3 basic ones of 12", "Daily", "Free trial"],
          ["[Prominelle](#tool-prominelle)", "$29", "25", "ChatGPT, AI Mode, Gemini", "Weekly", "Free scan, no card"],
          ["[Promptmonitor](#tool-promptmonitor)", "$39", "25", "ChatGPT, Gemini, Perplexity", "Twice a week", "7 days"],
          ["[Geoptie](#tool-geoptie)", "$49", "15", "4 of 10", "Daily", "See its page"],
          ["[HubSpot AEO](#tool-hubspot-aeo)", "$50", "25", "6", "Not stated", "Free trial, no card"],
          ["[AIclicks](#tool-aiclicks)", "$59", "30", "3 of your choice", "Daily", "3 days"],
          ["[LLMrefs](#tool-llmrefs)", "$79", "500", "All it supports", "Weekly", "7 days"],
        ] },
      ],
    },
    {
      id: "free-first",
      title: "Start free: do you need a tool at all?",
      blocks: [
        { t: "p", text: "Maybe not this month. If you have fewer than ten questions and one product, a spreadsheet works. Open ChatGPT in a logged-out window, ask each question, and write down who it names. Do it twice, on different days, because the answer changes." },
        shot("chatgpt-budget-tools", "ChatGPT answer listing AI visibility tools for startups on a tight budget", "We asked ChatGPT for tools on a tight budget on December 30, 2026. It put Rankscale first at “around $17”. Rankscale's page starts at $99."),
        { t: "p", text: "That screenshot is also a warning. AI apps are handy for finding names and poor at prices. Check every number on the tool's own page, as we did here." },
        { t: "p", text: "Pay for a tool when one of these is true: you skip the manual check two weeks in a row, you want to know if a change worked, or you need to see the pages behind the answers without opening them one by one." },
        { t: "p", text: "AthenaHQ also lists a free Essential plan with $25 of free credit. Its first paid plan is $295, so it is not a budget tool after that." },
      ],
    },
    {
      id: "tools",
      title: "The 7 tools, cheapest first",
      blocks: [
        orderNote("By monthly price, lowest first. OtterlyAI and Prominelle cost the same, so OtterlyAI goes first because it checks daily."),
        tool("otterly", {
          bestFor: "startups that want a daily reading",
          body: ["Otterly is the name AI apps give most often for small budgets, and the price is right. Keep three basic engines and about 20 questions, and 2,000 credits will last the month. Add Claude or Grok and they run out much faster."],
          pros: ["Daily checks for $29", "Unlimited team members", "Good site audit"],
          cons: ["Next plan is $189", "3 recommendations a week", "No API or MCP on Lite"],
        }),
        tool("prominelle", {
          bestFor: "bootstrapped founders who need the next step, not more charts",
          body: [
            "Prominelle is for the person who does marketing between everything else. It suggests buyer questions from your website, asks them in three AI apps every week, and gives you one ranked list. Each job comes with a draft you can send or publish.",
            "The price is low because the limits are clear: one brand, 25 questions, weekly checks. If you outgrow that, Growth is $99.",
          ],
          pros: ["You can see real results before paying", "Drafts save you the writing time", "Shows wrong facts AI says about you"],
          cons: ["Weekly on Pro, not daily", "No Perplexity, Claude or Copilot", "One user on Pro"],
        }),
        tool("promptmonitor", {
          bestFor: "teams that plan to pitch publishers",
          body: ["Promptmonitor tracks the usual numbers and adds contact details for the publishers behind cited pages. That is useful if your plan is outreach. Starter covers ChatGPT, Gemini and Perplexity, and Claude comes with Growth."],
          pros: ["Perplexity included at $39", "Publisher contacts", "Growth is only $79 for 50 daily questions"],
          cons: ["Twice-weekly checks on Starter", "One website"],
        }),
        tool("geoptie", {
          bestFor: "a founder with two products",
          body: ["Starter covers two brands and lets you pick any four engines, including Claude and Copilot. Fifteen questions is thin when you split it, but the $99 plan jumps to 100 questions and ten brands."],
          pros: ["Two brands for $49", "Four engines, freely chosen", "Unlimited audits"],
          cons: ["15 questions", "API and MCP come with the $99 plan"],
        }),
        tool("hubspot", {
          bestFor: "startups already on HubSpot",
          body: ["HubSpot AEO tracks six engines and puts recommendations where your content already lives. It works without the rest of HubSpot, though that is not where it shines. Three of the six engines (Claude, AI Mode and AI Overviews) were in public beta when we looked."],
          pros: ["Six engines, Claude included", "No card for the trial", "Recommendations included"],
          cons: ["Three engines still in beta", "Extra questions cost more"],
        }),
        tool("aiclicks", {
          bestFor: "teams that want articles written too",
          body: ["AIclicks mixes tracking with content. Starter gives you 30 daily questions and five articles a month. Read those drafts before you publish them. A thin AI-written page helps nobody."],
          pros: ["Tracking and writing in one bill", "Daily checks", "You choose the engines"],
          cons: ["3-day trial", "One website, one country", "Next plan is $189"],
        }),
        tool("llmrefs", {
          bestFor: "small SEO teams with a keyword list",
          body: ["LLMrefs starts from keywords, not questions. You type “expense software for startups” and it builds the prompts. For $79 you get 500 of them with every engine included."],
          pros: ["Most prompts for the money here", "Unlimited projects and members", "API and CSV included"],
          cons: ["Weekly refresh", "The page calls the price a limited-time offer"],
        }),
      ],
    },
    {
      id: "left-out",
      title: "Good tools that cost more",
      blocks: [
        { t: "table", head: ["Tool", "Starts at", "Worth it when"], rows: [
          ["SE Visible", "$89", "You want 75 daily questions"],
          ["Peec AI", "$95", "A marketing team will use it daily"],
          ["Rankscale", "$99", "You need 20+ engines"],
          ["Semrush AI Visibility Toolkit", "$99, billed yearly", "You already use Semrush"],
          ["Searchable", "$125", "You will use 20 AI-written articles a month"],
          ["Scrunch", "$250", "AI agents visiting your site matter to you"],
        ] },
        { t: "p", text: "Ahrefs also sells prompt tracking from $50 a month for 2,500 checks. One question in one AI app every day uses about 30 checks. That can be cheap if you track a handful of questions and use Ahrefs already. The full list is in our [price comparison](/blog/ai-visibility-tool-pricing)." },
      ],
    },
    {
      id: "b2b-saas",
      title: "What a small B2B SaaS should buy first",
      blocks: [
        { t: "list", ordered: true, items: [
          "**Month 0, $0.** Write ten questions a buyer would ask before they know you. Ask them by hand or with a free scan.",
          "**Month 1, $29.** Pick one tool. Track 20 to 25 questions. Fix what is wrong on your own site first.",
          "**Months 2 and 3, still $29.** Get on two or three pages that AI already cites. Watch if your name starts to appear.",
          "**After that.** Move to a $79 to $99 plan only if you act on what you have. More data will not fix a list nobody works through.",
        ] },
        { t: "callout", tone: "note", title: "What not to pay for yet", text: "SSO, white-label reports, 12 engines and prompt-volume data. They are fine features. They will not get a ten-person SaaS its first mention." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "What is the cheapest AI visibility tool?", a: "In this list, Prominelle Pro and OtterlyAI Lite at $29 a month. Before paying, you can run one free Prominelle scan or check a few questions by hand." },
          { q: "Is there a free AI visibility tool for startups?", a: "Prominelle gives you one full scan for free: 25 questions in ChatGPT, Google AI Mode and Gemini, no card. Ongoing tracking is paid. AthenaHQ lists a free plan with a $25 credit." },
          { q: "How many questions should a startup track?", a: "Ten to 25. Cover the category (“best X for Y”), your main competitors (“X alternatives”) and the problem you solve. Add more when those stop teaching you something." },
          { q: "Is it worth it for an early-stage startup?", a: "A free check is always worth it. A paid tool makes sense once you have a live product, a clear category and an hour a week to act on it." },
          { q: "Do I need daily tracking?", a: "Rarely at this stage. Weekly is enough to see a trend. AI answers change from one run to the next, so a single day tells you little either way." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("prominelle", "otterly", "promptmonitor", "geoptie", "hubspot", "aiclicks", "llmrefs", "sevisible", "peec", "searchable", "scrunch"),
    { label: "Rankscale pricing", href: "https://rankscale.ai/pricing", note: `read ${CHECKED}` },
    { label: "Semrush AI Visibility Toolkit pricing", href: "https://www.semrush.com/pricing/ai/", note: `read ${CHECKED}` },
    { label: "Ahrefs Brand Radar", href: "https://ahrefs.com/brand-radar", note: `read ${CHECKED}` },
    { label: "AthenaHQ plans", href: "https://athenahq.ai/plans", note: `read ${CHECKED}` },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["ai-visibility-tool-pricing", "searchable-alternatives", "track-brand-mentions-in-ai-search"],
};
