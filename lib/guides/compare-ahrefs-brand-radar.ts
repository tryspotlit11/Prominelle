import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  base: "/compare",
  slug: "ahrefs-brand-radar",
  title: "Prominelle vs Ahrefs Brand Radar: your questions or 625 million of them?",
  seoTitle: "Prominelle vs Ahrefs Brand Radar: honest comparison",
  description: "Ahrefs Brand Radar starts at $50 for your own prompts and $199 for its index. Prominelle starts at $29 with drafted fixes. See what each one is really good at.",
  excerpt: "Brand Radar is a research database with prompt tracking on the side. Prominelle is a weekly fix list. If AI does not know your product yet, that difference decides it.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We make Prominelle. Ahrefs facts come from its Brand Radar and custom prompts pages, read on ${CHECKED}. We did not test a paid Brand Radar account. For pure tracking, Ahrefs can be cheaper than us, and we show the maths.`,
  verdict: [
    { label: "Choose Prominelle if", text: "AI rarely names you yet, and you want to be told what to do about it." },
    { label: "Choose Brand Radar if", text: "You use Ahrefs already, want raw numbers, or research whole markets." },
    { label: "Price", text: "Prominelle **$29 or $99**. Brand Radar from **$50** (your prompts), **$199** (index) or **$699** (index, all models)." },
    { label: "Good to know", text: "Paid Ahrefs plans already include 5, 10 or 20 daily prompts. Check yours before buying anything." },
    { label: "Free first look", text: "Prominelle: one scan, no card. Ahrefs: a free visibility preview on its page." },
  ],
  sections: [
    {
      id: "two-products",
      title: "Brand Radar is two products",
      blocks: [
        { t: "p", text: "This is where most comparisons go wrong. Brand Radar has two halves with separate prices." },
        { t: "cards", items: [
          { title: "The AI Visibility Index", text: "A database of 625 million prompts across AI Overviews, AI Mode, ChatGPT, Gemini and Perplexity. Search any brand and see results at once, back to 2025. Retested monthly. From $199 a month." },
          { title: "Custom prompts", text: "You add your own questions and choose how often to check them on up to 8 engines. Data starts the day you add them. From $50 a month for 2,500 checks." },
        ] },
        shot("ahrefs-brand-radar", "Ahrefs Brand Radar overview with share of voice at 44.1 percent and mentions over time for four car brands", "The Brand Radar index view for car brands. From ahrefs.com, December 30, 2026."),
        { t: "p", text: "The example above uses Mercedes and Ferrari for a reason. An index shines for brands people already ask about. Ahrefs says so itself: the index is best once your brand already appears in AI search. A young SaaS will often see an empty chart." },
        { t: "p", text: "So the fair match for Prominelle is the second half, custom prompts." },
      ],
    },
    {
      id: "table",
      title: "Prominelle vs Ahrefs Brand Radar at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "Ahrefs Brand Radar"], rows: [
          ["Starting price", "$29 a month", "$50 a month for custom prompts"],
          ["What you buy", "25 or 50 questions in 3 AI apps", "2,500, 7,000 or 25,000 checks a month"],
          ["AI apps", "ChatGPT, Google AI Mode, Gemini", "Those three, plus AI Overviews, Perplexity, Claude, Muse Spark and Grok"],
          ["Checks", "Weekly on Pro, daily on Growth", "Daily, weekly or monthly, your choice per engine"],
          ["Market database", "No", "625 million prompts, from $199"],
          ["Suggests questions for you", "Yes, from your website", "Yes, with AI"],
          ["Ranked fixes with drafts", "Yes", "Not in Brand Radar"],
          ["AI-written articles", "5 or 15 a month", "Sold in other Ahrefs tools"],
          ["Before-and-after check", "Yes", "You compare the trend"],
          ["YouTube, TikTok and Reddit data", "Finds conversations to join", "Yes, free while in beta"],
          ["API", "No public API", "Yes, for brand mentions and share of voice"],
          ["Try it", "Free scan, no card", "Free preview for a brand"],
        ] },
      ],
    },
    {
      id: "tracking",
      title: "Round 1: tracking your own questions",
      blocks: [
        shot("ahrefs-custom-prompts", "Ahrefs tracked prompts table with prompts, tags, location, platforms and date added", "Custom prompts in Ahrefs: your questions, tags, country and engines. From ahrefs.com, December 30, 2026."),
        { t: "p", text: "Ahrefs charges per check. One question on one engine is one check, except Claude (8), Muse Spark (15) and Grok (28). That makes the maths easy:" },
        { t: "table", head: ["25 questions in ChatGPT, AI Mode and Gemini", "Checks a month", "Fits in"], rows: [
          ["Checked weekly", "About 325", "Ahrefs $50 plan, with lots left. Prominelle Pro at $29"],
          ["Checked daily", "About 2,250", "Ahrefs $50 plan. On Prominelle, daily needs Growth at $99"],
          ["Checked daily, plus Claude", "About 8,250", "Ahrefs $100 plan and a small overage"],
        ] },
        { t: "p", text: "So for daily numbers only, **Ahrefs is cheaper than Prominelle**. We would rather you hear it from us. If you already know what to do with the data, take it." },
      ],
    },
    {
      id: "next-step",
      title: "Round 2: what happens after the chart",
      blocks: [
        { t: "p", text: "Ahrefs gives you strong evidence. You can see the searches AI ran before it answered, the pages it cited, and the good and bad things it says about each brand." },
        shot("ahrefs-sentiment", "Ahrefs sentiment by brand chart with negative and positive shares for four car brands", "Sentiment by brand in Ahrefs, from its custom prompts page on December 30, 2026."),
        { t: "p", text: "Then it is your turn. Which gap comes first? What do you write to the owner of that list? Did last month's page help? An SEO specialist answers those in an afternoon. A founder often closes the tab." },
        { t: "p", text: "That is the part Prominelle does for you. It ranks the gaps, drafts the email or the page, checks that your change is live and compares answers before and after." },
        shot("prominelle-fixes", "Prominelle worklist with a drafted outreach email, fix status and a before and after result", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "**Better at this: Prominelle.**" },
      ],
    },
    {
      id: "market",
      title: "Round 3: studying a market",
      blocks: [
        { t: "p", text: "Say you want to know which project management tools AI names most across thousands of questions, or how a rival did last spring. Prominelle cannot tell you. It knows your questions from the day you start. Brand Radar's index can answer in seconds." },
        { t: "p", text: "Agencies, investors and big brands need that. If you do too, $199 is fair. **Better at this: Ahrefs, by a wide margin.**" },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "Prominelle", domain: "prominelle.com", points: ["AI does not name you yet, or names you wrongly", "Nobody on the team is an SEO specialist", "You want drafts and a clear order of work", "Weekly checks are enough"] },
          { name: "Ahrefs Brand Radar", domain: "ahrefs.com", points: ["You pay for Ahrefs already", "You want daily data for the lowest price", "You need Claude, Grok or Perplexity", "You study markets, not only your own brand"] },
        ] },
        { t: "callout", tone: "tip", title: "Already on Ahrefs?", text: "Use your included prompts first. Lite has 5 a day, Standard 10 and Advanced 20. Put your five most important buying questions in, and run a [free Prominelle scan](/scan) to see which fixes come out of 25." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How much does Ahrefs Brand Radar cost?", a: "Custom prompts start at $50 a month for 2,500 checks, then $100 for 7,000 and $250 for 25,000. The AI Visibility Index starts at $199 a month, or $699 for all models." },
          { q: "Is Brand Radar included in Ahrefs?", a: "Partly. Every paid Ahrefs plan includes a few custom prompts checked daily: 5 on Lite, 10 on Standard and 20 on Advanced. More checks and the index cost extra." },
          { q: "Is Brand Radar good for a new startup?", a: "The index may show little, because it covers prompts people already ask at scale. Custom prompts work for any brand, since you write the questions." },
          { q: "Does Prominelle have more AI engines than Ahrefs?", a: "No. Prominelle tracks three. Ahrefs custom prompts support eight, including Perplexity, Claude and Grok." },
          { q: "What does Prominelle do that Brand Radar does not?", a: "It turns the results into a ranked to-do list with drafts, tracks each fix, and checks the same questions again afterwards." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("ahrefs", "prominelle"),
    { label: "Ahrefs custom prompts: plans and check costs", href: "https://ahrefs.com/ai-prompt-tracking", note: `read ${CHECKED}` },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["ahrefs-brand-radar-alternatives", "ai-visibility-tools-that-give-fixes", "ai-visibility-tool-pricing"],
};
