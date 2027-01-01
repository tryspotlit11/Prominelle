import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED } from "./tools";

export const guide: Guide = {
  slug: "track-brand-mentions-in-ai-search",
  title: "How to track brand mentions in AI search",
  seoTitle: "How to track brand mentions in AI search (ChatGPT, Gemini)",
  description: "Track when ChatGPT, Google AI Mode and Gemini mention your brand. Choose the questions, log answers in a free sheet, measure four numbers, and when to use a tool.",
  excerpt: "Pick the questions buyers ask, ask them the same way every week, and count four things. You can do it in a sheet today. Here is the full method, with a template.",
  category: "How-to",
  cover: "trend",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `The method is the one we use on our own brand: ${ANSWER_SET} Tool prices were read on ${CHECKED}. We make one of the tools named below.`,
  verdict: [
    { label: "Short answer", text: "Track a fixed list of 10 to 25 buyer questions in each AI app, once a week, and record if you were named, where, with whom, and from which pages." },
    { label: "Free way", text: "A spreadsheet and about 45 minutes a week for ten questions in three apps." },
    { label: "Tool way", text: "From $29 a month. Worth it at about 15 questions, or when you want to compare weeks." },
    { label: "Biggest mistake", text: "Checking once, in your own logged-in account, and believing the result." },
  ],
  sections: [
    {
      id: "what-counts",
      title: "What counts as a brand mention in AI search?",
      blocks: [
        { t: "p", text: "Three different things get called a “mention”. Keep them apart, because each one needs a different fix." },
        { t: "table", head: ["Type", "What it means", "Example"], rows: [
          ["**Mention**", "The answer names your brand", "“For small teams, look at Acme.”"],
          ["**Recommendation**", "The answer suggests you as a choice", "Acme is second in a list of five"],
          ["**Citation**", "The answer links a page of yours as a source", "acme.com/pricing in the sources"],
        ] },
        { t: "p", text: "You can be mentioned without being cited, and cited without being recommended. We explain the difference in [mentions vs citations](/blog/mentions-vs-citations)." },
      ],
    },
    {
      id: "questions",
      title: "Step 1. Choose the questions to track",
      time: "30 minutes, once",
      blocks: [
        { t: "p", text: "Good tracking is mostly good questions. Use the words a buyer uses before they know your name. Leave your brand out of most of them, or you will only learn that ChatGPT can repeat what you typed." },
        { t: "copy", title: "Question patterns to fill in", text: "Best [category] for [customer type]\nBest [category] for [job they need done]\n[Biggest competitor] alternatives\n[Competitor A] vs [Competitor B]\nCheapest [category] for [customer type]\nHow do I [problem your product solves]?\nWhat should a [role] use to [task]?\nIs [your product] any good?   (only one or two with your name)" },
        { t: "p", text: "Ten is enough to start. Twenty-five covers most small products. Once chosen, do not change the wording. If you edit the question, you start a new line on the chart." },
      ],
    },
    {
      id: "apps",
      title: "Step 2. Decide which AI apps matter",
      blocks: [
        { t: "p", text: "Do not assume they agree. This is how often each app named five tools in our own category over the same 12 days:" },
        { t: "table", head: ["Brand", "ChatGPT", "Google AI Mode", "Gemini"], rows: [
          ["Peec AI", "81%", "68%", "74%"],
          ["OtterlyAI", "76%", "73%", "77%"],
          ["Profound", "63%", "35%", "57%"],
          ["Scrunch", "36%", "15%", "20%"],
          ["ZipTie", "2%", "39%", "42%"],
        ] },
        { t: "p", text: "Look at ZipTie. If its team checked only ChatGPT, they would think nobody sees them. In Google's two AI apps, it is in about four of ten answers. So track at least ChatGPT and one Google app. Add Perplexity, Claude or Copilot if customers tell you they use them. The steps for two of them are in [tracking Gemini and Perplexity](/blog/track-gemini-and-perplexity-mentions)." },
      ],
    },
    {
      id: "ask",
      title: "Step 3. Ask the same way every time",
      time: "45 minutes a week",
      blocks: [
        { t: "list", items: [
          "**Log out**, or use a Temporary Chat. Memory and past chats can change your results.",
          "**One question, one new chat.** Earlier questions influence later answers.",
          "**Same country.** Answers can change by location. Do not switch your VPN between weeks.",
          "**Same day each week.** Monday morning is as good as any.",
          "**Copy the whole answer**, not only a yes or no. You will want to look back.",
        ] },
        shot("chatgpt-b2b-saas-tools", "A logged-out ChatGPT answer recommending AI visibility tools for a B2B SaaS with sources", "One question, one new chat, logged out. December 30, 2026."),
      ],
    },
    {
      id: "log",
      title: "Step 4. Log it",
      blocks: [
        { t: "p", text: "Copy this line into a sheet as the header. One row is one answer." },
        { t: "copy", title: "Sheet header (paste into Google Sheets, then split by comma)", text: "date,app,question,named (yes/no),position,brands named before us,all brands named,our page cited (yes/no),pages cited,anything wrong about us" },
        { t: "table", head: ["date", "app", "question", "named", "position", "brands before us", "pages cited"], rows: [
          ["Dec 7", "ChatGPT", "best X for startups", "no", "", "Brand A, Brand B", "site1.com, site2.com"],
          ["Dec 7", "AI Mode", "best X for startups", "yes", "4", "Brand A, Brand B, Brand C", "site2.com"],
        ] },
        { t: "p", text: "The rows are an example." },
      ],
    },
    {
      id: "numbers",
      title: "Step 5. Read four numbers, not twenty",
      blocks: [
        { t: "table", head: ["Number", "How to work it out", "What it tells you"], rows: [
          ["**Mention rate**", "Answers that name you ÷ all answers", "Do you exist in this category?"],
          ["**Position**", "Average place when you are named", "First choice, or an extra?"],
          ["**Share of voice**", "Your mentions ÷ all brand mentions", "How you compare with rivals"],
          ["**Pages with you on them**", "Cited pages that mention you ÷ all cited pages", "Where the next win is"],
        ] },
        { t: "p", text: "Start with mention rate and the fourth one. Position and share of voice are only useful once you are named regularly. See [how Prominelle compares you with rivals](/docs/competitors)." },
        { t: "p", text: "Watch the size of the sample. With ten questions, one extra mention moves the rate by ten points. That is not growth, it is one answer. Wait for the same direction three weeks in a row." },
        shot("prominelle-ranking", "Prominelle visibility over time and a ranking of brands by share of answers", "The same numbers in Prominelle. A real scan of Tally, a public brand that is not our customer."),
      ],
    },
    {
      id: "traffic",
      title: "Bonus: see the visits AI apps send you",
      blocks: [
        { t: "p", text: "Two free sources show another side of the picture:" },
        { t: "list", items: [
          "**Your analytics.** OpenAI says ChatGPT adds utm_source=chatgpt.com to the links it sends people through. Filter your traffic source for “chatgpt”.",
          "**Bing Webmaster Tools.** Its AI Performance report shows how often your pages are cited in Microsoft Copilot and Bing's AI answers. It covers your own site, not your rivals.",
        ] },
        { t: "p", text: "Neither one shows the answers where you are missing. Most people read an answer and never click, so visits alone will make AI search look smaller than it is." },
      ],
    },
    {
      id: "tools",
      title: "When to use a tool, and which one",
      blocks: [
        { t: "p", text: "Ten questions in three apps is 30 chats a week. Most people stop after the third week. That is the moment to pay. A [ChatGPT rank tracker](/chatgpt-rank-tracker) asks the same questions for you every week." },
        { t: "table", head: ["You want", "Look at", "From"], rows: [
          ["Weekly checks and drafted fixes", "[Prominelle](/chatgpt-rank-tracker)", "$29"],
          ["Daily numbers on a few questions", "[OtterlyAI](https://otterly.ai/pricing)", "$29"],
          ["Two brands, engines you choose", "[Geoptie](https://geoptie.com/pricing)", "$49"],
          ["Daily analytics for a team", "[Peec AI](https://peec.ai/pricing)", "$95"],
          ["Enterprise needs", "[Profound](https://www.tryprofound.com/pricing)", "Custom. [What it really costs](/blog/profound-pricing)"],
        ] },
        { t: "p", text: "Before you buy, ask one thing: can I open the saved answer behind each number? If not, you cannot check if the count is right. More options are in [affordable AI visibility tools](/blog/affordable-ai-visibility-tools)." },
        { t: "callout", tone: "tip", title: "Get your first reading today", text: "[The free Prominelle scan](/scan) asks 25 questions in ChatGPT, Google AI Mode and Gemini. Use it as week one, by hand or by tool." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How do I track my brand mentions in ChatGPT for free?", a: "Pick ten buyer questions, ask each in a new logged-out chat once a week, and log if you were named and which pages were cited. One Prominelle scan is also free." },
          { q: "Can Google Analytics show ChatGPT mentions?", a: "No. It can show visits that came from ChatGPT links. It cannot show answers that named you without a click, or answers that left you out." },
          { q: "How often should I check?", a: "Weekly suits most teams. Go daily during a launch, a rename or a problem with wrong facts." },
          { q: "Does Google Search Console show AI mentions?", a: "It counts visits and impressions from Google's search features, but it will not tell you which answers named your brand or a competitor." },
          { q: "Why does my result differ from my colleague's?", a: "Different wording, memory, location and plain chance. That is why a fixed list and repeated checks matter more than any one answer." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "OpenAI: publishers and developers FAQ (chatgpt.com tag)", href: "https://help.openai.com/en/articles/12627856-publishers-and-developers-faq", note: `checked ${CHECKED}` },
    { label: "OpenAI Help: ranking and personalization in ChatGPT search", href: "https://help.openai.com/en/articles/20001763-chatgpt-search-recommendation-ranking-and-personalization", note: `read ${CHECKED}` },
    { label: "Bing: AI Performance in Webmaster Tools", href: "https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview", note: "February 2026" },
    { label: "How Prominelle collects answers and counts mentions", href: "/method" },
  ],
  related: ["see-which-websites-chatgpt-cites", "mentions-vs-citations", "affordable-ai-visibility-tools"],
};
