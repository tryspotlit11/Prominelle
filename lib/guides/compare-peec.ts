import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  base: "/compare",
  slug: "peec",
  title: "Prominelle vs Peec AI: which one should a SaaS team pick?",
  seoTitle: "Prominelle vs Peec AI: price, features, screenshots",
  description: "Prominelle starts at $29 with weekly checks and drafted fixes. Peec AI starts at $95 with daily analytics. See screenshots, limits, real costs and who each one fits.",
  excerpt: "Peec AI is a daily analytics tool for marketing teams. Prominelle is a weekly to-do list for people who also run everything else. Here is what each one shows, costs and leaves out.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We make Prominelle, so read this with that in mind. Peec facts come from its pricing and product pages, read on ${CHECKED}. We did not run a paid Peec account, so we do not judge its accuracy.`,
  verdict: [
    { label: "Choose Prominelle if", text: "You are a founder or small team, $29 fits better than $95, and you want to be told what to fix." },
    { label: "Choose Peec AI if", text: "You have a marketing team that will open dashboards daily, or you need Perplexity, Bing or other engines." },
    { label: "Price", text: "Prominelle **$29 or $99**. Peec AI **$95, $245 or $495**, then custom." },
    { label: "AI apps", text: "Prominelle: ChatGPT, Google AI Mode and Gemini, always. Peec: you choose 3 on each self-serve plan." },
    { label: "Free first look", text: "Prominelle: one free scan, no card. Peec: a free trial." },
  ],
  sections: [
    {
      id: "difference",
      title: "The main difference",
      blocks: [
        { t: "p", text: "Both tools ask AI apps your buyers' questions and record who gets named. After that they go different ways." },
        { t: "p", text: "**Peec AI gives you a dashboard to analyse.** Visibility, sentiment, position and sources move daily, and you can cut them by topic, country or model. **Prominelle gives you a list to finish.** It picks the next fix, writes the draft, then asks the same questions again to see if the answer changed." },
        { t: "p", text: "If you have someone whose job is AI search, Peec will keep them busy in a good way. If that someone is you, on a Tuesday night, a short list is worth more than a deep chart." },
      ],
    },
    {
      id: "table",
      title: "Prominelle vs Peec AI at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "Peec AI"], rows: [
          ["Starting price", "$29 a month (Pro)", "$95 a month (Starter)"],
          ["Next plan", "$99 a month (Growth)", "$245 a month (Pro)"],
          ["Tracked questions", "25 on Pro, 50 on Growth", "50, 150 or 350"],
          ["AI apps", "ChatGPT, Google AI Mode, Gemini", "3 of your choice, from a list that includes Perplexity, AI Overviews and Bing AI Mode"],
          ["Checks", "Weekly on Pro, daily on Growth", "Daily"],
          ["Brands or projects", "1 on Pro, 3 on Growth", "1, 2 or 5 projects"],
          ["Users", "1 on Pro, 3 on Growth", "Unlimited"],
          ["Next steps", "One ranked list with drafts", "Actions view, plus an AI agent that uses credits"],
          ["AI-written articles", "5 or 15 a month", "Agent credits: 500, 750 or 1,000 a month"],
          ["Before-and-after check", "Yes, on the same questions", "Daily trend lines"],
          ["Wrong facts about you", "Lists what AI got wrong", "Claim checking, with a source view"],
          ["Site check", "Yes", "Yes"],
          ["MCP", "Yes", "Yes, all plans"],
          ["API", "No public API", "From the $245 plan"],
          ["SSO", "No", "Enterprise only"],
          ["Try it", "Free scan, no card", "Free trial"],
        ] },
      ],
    },
    {
      id: "visibility",
      title: "Seeing where you stand",
      blocks: [
        { t: "p", text: "Peec opens on a brand view. Visibility and win rate sit on top, competitors on the side, and below that a feature many tools lack: a list of claims AI makes about you, with how often each one shows up." },
        shot("peec-dashboard", "Peec AI brand view with visibility, sentiment, position, win rate, competitor share and a table of claims AI makes", "Peec AI: brand view with competitor share and claim checks. From peec.ai, December 30, 2026."),
        { t: "p", text: "Prominelle opens on your place in the category and one next step. The ranking table shows every brand AI named for your questions, split by ChatGPT, AI Mode and Gemini." },
        shot("prominelle-ranking", "Prominelle visibility trend, the next page to get listed on, and a ranking table with the user's brand highlighted", "Prominelle: you and your rivals on the same answers. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "**Better at this: Peec AI**, if you want daily movement and deep filters. For a weekly look at who beats you, both do the job." },
      ],
    },
    {
      id: "sources",
      title: "Finding the pages AI reads",
      blocks: [
        { t: "p", text: "AI apps often build an answer from a few web pages. Knowing those pages is the most useful thing either tool gives you, because you can act on it: get listed, ask for a correction, or write something better." },
        shot("prominelle-sources", "Prominelle sources view listing the pages AI cited and marking the ones that do not mention the brand", "Prominelle: every page AI cited, how often, and where you are missing. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "Prominelle marks every cited page with one plain fact: are you on it or not. Peec shows domains, URLs and gaps against competitors too, with more ways to sort. **We call this one even.** The difference is what happens next." },
      ],
    },
    {
      id: "fixes",
      title: "Turning data into work",
      blocks: [
        { t: "p", text: "Peec has an Actions view. It groups work into things to publish, sites to get mentioned on, technical blockers and wrong claims to correct, and says which evidence each one came from." },
        shot("peec-actions", "Peec AI Actions page showing prioritised opportunities with evidence", "Peec AI's Actions, from its product page on December 30, 2026."),
        { t: "p", text: "Prominelle puts all of that in one order, with the draft attached. A pitch to a list owner arrives as an email. A missing page arrives as a draft. A code fix arrives as a prompt for Cursor or Claude Code." },
        shot("prominelle-fixes", "Prominelle worklist ranked by impact with a drafted outreach email and a before and after result", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "The last panel is the reason we built the product. After a fix goes live we ask the same questions again and show before next to after. AI answers change by themselves too, so one good week is a hint, not proof. We say so in [our method](/method)." },
        { t: "p", text: "**Better at this: Prominelle**, for a small team that needs one next step. Peec's version suits a team that wants to plan a quarter of content." },
      ],
    },
    {
      id: "cost",
      title: "What you really pay",
      blocks: [
        shot("peec-pricing", "Peec AI pricing page with Starter at 95 dollars, Pro at 245 dollars, Advanced at 495 dollars and Enterprise custom", "Peec AI's pricing page on December 30, 2026."),
        { t: "p", text: "Prices look simple until you work out what a month includes. Here is the same need, one brand and three AI apps, on both tools:" },
        { t: "table", head: ["Plan", "Per month", "AI answers a month*", "Cost per answer"], rows: [
          ["Prominelle Pro", "$29", "About 325", "About 9 cents"],
          ["Prominelle Growth", "$99", "About 4,500", "About 2 cents"],
          ["Peec AI Starter", "$95", "About 4,500", "About 2 cents"],
          ["Peec AI Pro", "$245", "About 13,500", "About 2 cents"],
        ] },
        { t: "p", text: "*Questions × 3 AI apps × checks in a 30-day month. Our own maths from the listed limits." },
        { t: "p", text: "Look at that honestly: Prominelle Pro costs the least per month and the most per answer. If raw data is what you are buying, Peec Starter and Prominelle Growth are level. If $95 a month is hard to defend before you have seen one result, $29 is an easier start." },
      ],
    },
    {
      id: "where-better",
      title: "Where each one is better",
      blocks: [
        { t: "h3", text: "Where Peec AI is better" },
        { t: "list", items: [
          "**More AI apps.** Perplexity, AI Overviews, Bing AI Mode, Meta AI and more. We do not read those.",
          "**More people.** Unlimited users on every plan. Prominelle stops at three.",
          "**More data work.** API from Pro, Looker Studio from Advanced, CSV export.",
          "**Better known.** Peec says 4,000+ brands and agencies use it. In our own answer set it was named in 76% of answers. We were named in none.",
        ] },
        { t: "h3", text: "Where Prominelle is better" },
        { t: "list", items: [
          "**Less money to start.** $29 against $95, and a first scan for free.",
          "**No engine choice to get wrong.** ChatGPT, Google AI Mode and Gemini are always on.",
          "**One list, already drafted.** You do not need to turn a chart into a task.",
          "**A check on every fix.** Same questions, before and after.",
        ] },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "Prominelle", domain: "prominelle.com", points: ["You run a SaaS, an online business or an online brand", "One to three people touch marketing", "You want the next fix, not a report", "ChatGPT and Google cover your buyers"] },
          { name: "Peec AI", domain: "peec.ai", points: ["A marketing team will use it every day", "You need 50 or more questions checked daily", "You need Perplexity, Bing or an API", "You report AI visibility to a boss or a client"] },
        ] },
        { t: "callout", tone: "tip", title: "Not sure? Do this first", text: "[Run the free Prominelle scan](/scan), then start Peec's trial with the same questions. In a week you will know which one you opened twice." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Is Prominelle a cheaper alternative to Peec AI?", a: "Yes by monthly price: $29 against $95. Peec Starter checks 50 questions daily, while Prominelle Pro checks 25 weekly, so you also get less data." },
          { q: "Does Peec AI have a free plan?", a: "We found a free trial and no free plan on its site on December 30, 2026. Prominelle's first scan is free and needs no card." },
          { q: "Can I use both?", a: "You can. Some teams would use Peec for daily reporting and Prominelle for the weekly fix list. Most small teams should pick one." },
          { q: "Does Prominelle track Perplexity or Claude?", a: "No. Prominelle reads ChatGPT, Google AI Mode and Gemini. If your buyers use Perplexity or Claude, pick a tool that lists them." },
          { q: "Which one is more accurate?", a: "We cannot say. We have not run a side-by-side test. Ask both the same questions during a trial and open the saved answers behind each number." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("peec", "prominelle"),
    { label: "Peec AI: Actions", href: "https://peec.ai/product/actions", note: `read ${CHECKED}` },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["peec-alternatives", "peec-vs-otterly-vs-profound", "ai-visibility-tool-pricing"],
};
