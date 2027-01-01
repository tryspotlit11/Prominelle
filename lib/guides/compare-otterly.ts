import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  base: "/compare",
  slug: "otterly",
  title: "Prominelle vs OtterlyAI: same $29, two different jobs",
  seoTitle: "Prominelle vs OtterlyAI: both $29, what you get",
  description: "Prominelle and OtterlyAI both start at $29 a month. One checks weekly and drafts fixes, the other checks daily across more AI engines. See limits and screenshots.",
  excerpt: "Both tools start at $29. Otterly spends that money on daily checks across more AI engines. Prominelle spends it on telling you what to fix. Here is how to pick.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We make Prominelle, so read this with that in mind. Otterly facts come from its pricing, product and help pages, read on ${CHECKED}. We did not run a paid Otterly account, so we do not judge its accuracy.`,
  verdict: [
    { label: "Choose Prominelle if", text: "You want a ranked list of fixes with drafts, and a check on whether each one worked." },
    { label: "Choose OtterlyAI if", text: "You want daily numbers, or you need Perplexity, AI Overviews, Claude or Grok." },
    { label: "Price", text: "Prominelle **$29 or $99**. OtterlyAI **$29, $189 or $489**, then custom." },
    { label: "Watch out for", text: "Otterly counts **credits**, and some engines use more. Prominelle Pro checks **weekly**, not daily." },
    { label: "Free first look", text: "Prominelle: one free scan, no card. Otterly: a free trial." },
  ],
  sections: [
    {
      id: "difference",
      title: "The main difference",
      blocks: [
        { t: "p", text: "Otterly is a monitoring tool. You choose questions and engines, and it reports every day: who was mentioned, in what position, with which sources. Prominelle is a fixing tool. It checks less often and spends the rest of your $29 on what to do about the result." },
        { t: "p", text: "That makes the choice easier than the equal price suggests. Ask yourself what you were missing last month. Numbers, or time to work out what they mean?" },
      ],
    },
    {
      id: "table",
      title: "Prominelle vs OtterlyAI at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "OtterlyAI"], rows: [
          ["Starting price", "$29 a month (Pro)", "$29 a month (Lite)"],
          ["Next plan", "$99 a month (Growth)", "$189 a month (Standard)"],
          ["Tracked questions", "25 on Pro, 50 on Growth", "About 20, 160 or 535, on 3 basic engines"],
          ["AI apps", "ChatGPT, Google AI Mode, Gemini", "Pick from 12"],
          ["Checks", "Weekly on Pro, daily on Growth", "Daily"],
          ["Recommendations", "Ranked list with drafts", "3 a week on Lite, unlimited from Standard"],
          ["AI-written articles", "5 or 15 a month", "None listed"],
          ["Before-and-after check", "Yes, on the same questions", "Daily trend lines"],
          ["Site check", "Yes", "Yes, a detailed GEO audit"],
          ["Team members", "1 on Pro, 3 on Growth", "Unlimited"],
          ["Workspaces or brands", "1 on Pro, 3 on Growth", "1 on Lite, unlimited from Standard"],
          ["MCP", "Yes", "From Standard ($189)"],
          ["API", "No public API", "From Standard ($189)"],
          ["ChatGPT ads tracking", "No", "Yes"],
          ["Try it", "Free scan, no card", "Free trial"],
        ] },
      ],
    },
    {
      id: "tracking",
      title: "Daily tracking",
      blocks: [
        { t: "p", text: "Otterly's brand report is clean and quick to read. Coverage over time on the left, mentions and average position on the right." },
        shot("otterly-dashboard", "OtterlyAI brand report with coverage over time, mentions and average position for competing brands", "OtterlyAI's brand report. From otterly.ai, December 30, 2026."),
        { t: "p", text: "Prominelle puts the next step beside the trend. You can also filter by AI app, because the apps disagree. In our own tracking, Profound was named in 63% of ChatGPT answers but only 35% of AI Mode answers." },
        shot("prominelle-ranking", "Prominelle visibility trend against five rivals, the next page to get listed on, and a brand ranking table", "Prominelle: you and your rivals on the same answers. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "**Better at this: OtterlyAI.** Daily checks at $29 beat weekly ones if you want to spot a change fast. Prominelle gives you daily checks at $99." },
      ],
    },
    {
      id: "fixes",
      title: "Knowing what to do next",
      blocks: [
        { t: "p", text: "Otterly has added recommendations. They name a page or a site and explain why. On Lite you get three a week." },
        shot("otterly-recommendations", "OtterlyAI recommendations list suggesting pages and sources to work on", "OtterlyAI's recommendations, from its product page on December 30, 2026."),
        { t: "p", text: "In Prominelle the list is the main screen, not a side feature. Each job has a reason, a rank and a draft. When you mark it done, we check that it is live and start the before-and-after clock." },
        shot("prominelle-fixes", "Prominelle worklist with a drafted pitch email, fixes by status and a before and after result", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "**Better at this: Prominelle.**" },
      ],
    },
    {
      id: "audit",
      title: "Checking your own site",
      blocks: [
        { t: "p", text: "If AI crawlers cannot read your page, nothing else matters. Otterly's audit is strong here: it covers crawler access, content and structured data." },
        shot("otterly-audit", "OtterlyAI GEO audit report listing which AI crawlers can access the site", "OtterlyAI's GEO audit. From otterly.ai, December 30, 2026."),
        { t: "p", text: "Prominelle includes a site check too, and the crawler part is free without an account. This is the result for our own site:" },
        shot("prominelle-crawler-check", "Prominelle's free crawler check result saying all six AI crawlers can reach the site", "Our [free AI crawler check](/tools/ai-crawler-check), run on prominelle.com on December 30, 2026."),
        { t: "p", text: "**Better at this: OtterlyAI** for depth. For a quick yes or no, use the free check." },
      ],
    },
    {
      id: "cost",
      title: "How far $29 goes",
      blocks: [
        shot("otterly-pricing", "OtterlyAI pricing page with Lite at 29 dollars, Standard at 189 dollars, Premium at 489 dollars and Enterprise", "OtterlyAI's pricing page on December 30, 2026."),
        { t: "p", text: "Otterly Lite includes 2,000 credits a month. A basic engine uses one credit per question per check. Others use more: Claude and DeepSeek 3, Grok 8, Meta Muse 16. So the same plan gives you very different lists:" },
        { t: "table", head: ["What you track daily on Otterly Lite", "Questions you can fit*"], rows: [
          ["3 basic engines", "About 20 (Otterly's own figure)"],
          ["4 basic engines", "About 16 (Otterly's own figure)"],
          ["2 basic engines and Claude", "About 13"],
          ["2 basic engines and Grok", "About 6"],
        ] },
        { t: "p", text: "*2,000 credits ÷ 31 days ÷ credits per question. The last two rows are our maths from Otterly's listed credit costs." },
        { t: "p", text: "Prominelle has no credits for tracking. Pro is 25 questions in three AI apps every week. That is about 325 answers a month, against about 1,800 on Otterly Lite. **Otterly gives you more data for $29. Prominelle gives you more help.**" },
        { t: "p", text: "Growing changes the picture. Otterly's next step is $189 and Prominelle's is $99." },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "Prominelle", domain: "prominelle.com", points: ["You run a SaaS, an online business or an online brand", "You have an hour a week for this", "You want drafts, not only data", "You may need daily checks later, for $99"] },
          { name: "OtterlyAI", domain: "otterly.ai", points: ["You want to look at numbers daily", "Your buyers use Perplexity or Claude", "You already know how to fix what you find", "Several people need a login"] },
        ] },
        { t: "callout", tone: "tip", title: "Try both for the price of none", text: "Start with a [free Prominelle scan](/scan). Copy its questions into Otterly's free trial. Compare what each one tells you to do on day seven." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Is Prominelle or OtterlyAI cheaper?", a: "Both start at $29 a month. The next step is $99 on Prominelle and $189 on OtterlyAI." },
          { q: "How many prompts do you get on Otterly Lite?", a: "About 20 a day on three basic engines or 16 on four, by Otterly's help page. Engines that use more credits lower that number." },
          { q: "Does OtterlyAI include an API or MCP on the $29 plan?", a: "No. Its pricing page crosses out API and MCP access on Lite. They start on Standard at $189. Prominelle includes MCP and has no public API." },
          { q: "Does Prominelle check every day?", a: "On Growth, yes. Pro checks weekly and includes 10 scans a month, so you can run an extra check after a change." },
          { q: "Is a weekly check enough?", a: "For planning content, usually. Changes to pages take days or weeks to show up in answers. For a launch or a PR problem, daily is better." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("otterly", "prominelle"),
    { label: "OtterlyAI: how many prompts your credits cover", href: "https://help.otterly.ai/amount-searchprompts", note: "dated December 22, 2026" },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["otterly-ai-alternatives", "affordable-ai-visibility-tools", "peec-vs-otterly-vs-profound"],
};
