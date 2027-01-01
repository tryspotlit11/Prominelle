import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  base: "/compare",
  slug: "ziptie",
  title: "Prominelle vs ZipTie: cheap checks or finished fixes?",
  seoTitle: "Prominelle vs ZipTie: pricing, engines, fixes",
  description: "ZipTie charges about a cent per AI check and covers 7 engines. Prominelle charges $29 flat and drafts your fixes. See the real cost of each, with worked examples.",
  excerpt: "ZipTie (ziptie.ai) lets you build a plan from the number of checks you need. Prominelle sells a fixed plan with the work included. We ran the numbers both ways, and ZipTie wins some of them.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We make Prominelle. ZipTie facts come from its homepage, product tour and pricing page, read on ${CHECKED}. Cost examples marked “our maths” use ZipTie's published rate. We did not run a paid ZipTie account.`,
  verdict: [
    { label: "Choose Prominelle if", text: "You want to be told what to fix and given the draft, for one flat price." },
    { label: "Choose ZipTie if", text: "You want the lowest price per check, or you need Perplexity and Bing." },
    { label: "Price", text: "Prominelle **$29 or $99**. ZipTie **about $0.01 per check**, so you set the total." },
    { label: "Watch out for", text: "On ZipTie, writing help and API/MCP are add-ons. Its engine list has **no Claude**, and neither does ours." },
    { label: "Free first look", text: "Prominelle: one scan, no card. ZipTie: 7 days, 25 daily questions, no card." },
  ],
  sections: [
    {
      id: "difference",
      title: "The main difference",
      blocks: [
        { t: "p", text: "ZipTie sells measurement by the piece. You choose questions, engines and how often to check, and a calculator shows the bill. Seats, projects and competitors are free. There are no fixed tiers to squeeze into." },
        { t: "p", text: "Prominelle sells an outcome in a box. Pro is $29, with 25 questions, three AI apps, ranked fixes, drafts and five articles. You do not configure much." },
        { t: "p", text: "If you like building your own setup, you will enjoy ZipTie. If you want to open one page on Monday and know what to do, that is what we built." },
      ],
    },
    {
      id: "table",
      title: "Prominelle vs ZipTie at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "ZipTie"], rows: [
          ["How you pay", "Flat: $29 or $99 a month", "By checks. Preset plans from $25.65 a month"],
          ["Tracked questions", "25 or 50", "As many as you buy"],
          ["AI apps", "ChatGPT, Google AI Mode, Gemini", "ChatGPT, AI Overviews, AI Mode, Gemini, Perplexity, Bing AI Mode, Bing AI Overview"],
          ["Checks", "Weekly on Pro, daily on Growth", "Daily, weekly or monthly"],
          ["Ranked to-do list", "Yes, with drafts", "Action Center, ordered by severity"],
          ["Content writing", "5 or 15 articles a month, included", "Add-on: $20 a month per brand profile, 10 pieces"],
          ["Page audit", "Site check included", "Included, within limits"],
          ["Wrong facts", "Flags them as fixes", "Register up to 15 facts and see which answers disagree"],
          ["Before-and-after check", "Yes, same questions", "Marks a change only when it is likely real"],
          ["Brands", "1 or 3", "Unlimited projects"],
          ["Seats", "1 or 3", "Unlimited"],
          ["API and MCP", "MCP included, no public API", "Both, $10 a month add-on"],
          ["Client reports", "No", "Yes, with your logo"],
          ["Try it", "Free scan, no card", "7-day trial, no card"],
        ] },
      ],
    },
    {
      id: "cost",
      title: "What the same tracking costs",
      blocks: [
        shot("ziptie-price", "ZipTie plan builder with seven AI engines to choose from and a note about how the price works", "Step one of ZipTie's plan builder, December 30, 2026. The price depends on how many engines you tick, not which."),
        { t: "p", text: "Here are both tools on the same workload, using three engines:" },
        { t: "table", head: ["Workload", "Prominelle", "ZipTie"], rows: [
          ["25 questions, weekly", "$29 (Pro)", "About $3*"],
          ["25 questions, daily", "$99 (Growth)", "About $21*"],
          ["50 questions, daily", "$99 (Growth)", "$42.75 (its own example)"],
          ["50 daily, plus writing and MCP", "$99, included", "About $73*"],
        ] },
        { t: "p", text: "*Our maths from ZipTie's rate of $0.01 per check, times 2.85 for three engines, plus $20 for one brand profile and $10 for API and MCP. ZipTie may set a minimum that we could not see." },
        { t: "p", text: "**Better at this: ZipTie, clearly.** If you only want readings, do not pay us $29 for them. What you pay us for is the next section." },
      ],
    },
    {
      id: "acting",
      title: "What each one tells you to do",
      blocks: [
        shot("ziptie-actions", "ZipTie Action Center queue with items about unpublished content, prompts with no coverage and a lost mention", "ZipTie's Action Center, from its website on December 30, 2026."),
        { t: "p", text: "ZipTie's Action Center is good. It notices when an engine stops naming you, or when a group of questions has no coverage. Each card points to the screen where you work on it. Look at the wording though: it tells you what happened. Deciding the exact move is mostly up to you, unless you add the content tool." },
        { t: "p", text: "Prominelle starts from the move. “Pitch this list. Here is the email.” “Claim this profile. Here is what to write.” Then it checks." },
        shot("prominelle-fixes", "Prominelle worklist with a score per task, a drafted pitch, status and a before and after result", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "**Better at this: Prominelle.**" },
      ],
    },
    {
      id: "honest-numbers",
      title: "Can you trust the change you see?",
      blocks: [
        { t: "p", text: "AI answers move on their own. Ask the same thing twice and you can get two lists. ZipTie handles this better than any rival we looked at. It prints a likely range next to each number and labels small moves “could be noise”." },
        shot("ziptie-overview", "ZipTie overview showing an AI Success Score of 27 percent with likely ranges and could be noise labels", "ZipTie's overview with likely ranges, from its website on December 30, 2026."),
        { t: "p", text: "Prominelle takes a simpler road: same questions, repeated checks, before and after. We also tell you to look at the trend and not at one answer. **Better at this: ZipTie**, if you like statistics." },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "Prominelle", domain: "prominelle.com", points: ["You want tasks with drafts", "You do not want to configure a plan", "You have one to three brands", "Writing help should be in the price"] },
          { name: "ZipTie", domain: "ziptie.ai", points: ["You track hundreds of questions", "You need Perplexity or Bing", "You run many client projects", "You decide the fixes yourself"] },
        ] },
        { t: "callout", tone: "tip", title: "Try both without a card", text: "Run a [free Prominelle scan](/scan) and start ZipTie's 7-day trial with the same questions. Compare one thing: which of them gave you a task you finished that week?" },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How does ZipTie pricing work?", a: "You pay for prompts, times how often they run, times engines. One check is about $0.01. Its page shows a Starter preset at $25.65 a month and a Professional preset at $350.20." },
          { q: "Is ZipTie cheaper than Prominelle?", a: "For tracking alone, yes. Fifty daily questions on three engines cost $42.75 on ZipTie and $99 on Prominelle Growth. Prominelle includes drafted fixes and articles in that price." },
          { q: "Does ZipTie track Claude?", a: "Its engine list on December 30, 2026 has seven names, and Claude is not one of them. Prominelle does not track Claude either." },
          { q: "Is ZipTie the same as ziptie.dev?", a: "Yes. The old ziptie.dev address was sending visitors to ziptie.ai when we checked." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("ziptie", "prominelle"),
    { label: "ZipTie product tour", href: "https://ziptie.ai/product/", note: `read ${CHECKED}` },
    { label: "ZipTie homepage", href: "https://ziptie.ai/", note: `cost examples, read ${CHECKED}` },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["ai-visibility-tool-pricing", "ai-visibility-tools-that-give-fixes", "track-gemini-and-perplexity-mentions"],
};
