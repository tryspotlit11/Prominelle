import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { firstPick } from "@/lib/shortlists/first-pick";

const f = firstPick();
const READ = "read December 31, 2026";

export const guide: Guide = {
  slug: "how-ai-picks-brands",
  title: "How AI decides which brands to recommend",
  seoTitle: "How ChatGPT Picks Brands to Recommend: 88 Answers Checked",
  description: `We read ${f.answers} ChatGPT answers about software. What stayed the same, what changed, which sites it used, and what you can do about it.`,
  excerpt: `Nobody outside OpenAI or Google can see the full recipe. But you can watch the results. We read ${f.answers} ChatGPT answers in ${f.topics.length} software categories, and some clear patterns came out.`,
  category: "Explainer",
  cover: "answer",
  featured: true,
  published: "2026-10-01",
  updated: "2026-12-31",
  author: { name: "Prominelle team", role: "Research & product" },
  basis: `${f.answers} answers from the real ChatGPT app, asked logged out from the United States, December 15 to 26, 2026, plus public guides from Google and OpenAI. We say what we saw. We cannot see inside these systems, so we do not claim to know why.`,
  verdict: [
    { label: "In short", text: "AI looks things up, reads a small set of pages, and names a few brands. It also seems to know the big names already." },
    { label: "Steady", text: "The well-known tools. In every category, at least three tools were in all the answers." },
    { label: "Not steady", text: `The order. The tool named first changed in **${f.changed} of ${f.topics.length}** categories.` },
    { label: "What you control", text: "A clear website, and being on the pages AI reads for your buyers' questions." },
  ],
  sections: [
    {
      id: "how-it-works",
      title: "What happens when someone asks",
      blocks: [
        { t: "steps", items: [
          { title: "It may search the web", body: "Google says AI Overviews and AI Mode can use “query fan-out”: several related searches for one question. OpenAI says ChatGPT search can also rewrite a question into one or more searches." },
          { title: "It reads a few pages", body: "Not the whole web. Usually a handful of pages for each answer, and often different ones the next time." },
          { title: "It writes a short list", body: `In our answers, ChatGPT named about ${Math.round(f.mentions / f.answers)} tools each time. If you are not one of them, the buyer does not see you.` },
        ] },
        shot("openai-search-help", "OpenAI help page explaining how ChatGPT search rewrites a question into searches", "OpenAI's own help page on ChatGPT search, December 30, 2026."),
      ],
    },
    {
      id: "what-we-saw",
      title: `What ${f.answers} real answers showed`,
      blocks: [
        { t: "stats", items: [
          { value: `${f.changed} of ${f.topics.length}`, label: "categories where a different tool was named first when we asked again" },
          { value: `${f.onlySometimes} of ${f.tools}`, label: "tools that were in some answers to a question but not all" },
          { value: `${f.ownShare}%`, label: "of the times a tool was named, its own website was also linked or found" },
        ] },
        { t: "p", text: "Three things follow from this." },
        { t: "list", items: [
          "**The top of the list is not a fixed rank.** We asked about affiliate software six times. Rewardful came first three times, FirstPromoter twice and PartnerStack once. [See all 17 categories](/research/chatgpt-first-pick).",
          "**There is an edge, and you can be on it.** Four in ten tools came and went between answers. That edge is where a newer product has a chance.",
          "**Your own site is part of the picture.** ChatGPT often shows a brand's website next to its name. If your site is blocked or unclear, you make that harder. This does not prove the site is why the brand was picked.",
        ] },
      ],
    },
    {
      id: "which-pages",
      title: "Which pages does it read?",
      blocks: [
        { t: "p", text: "Mostly “best tools” lists. What surprised us is whose lists. Many were on small, new sites, and not on the famous review sites. More numbers, each with its original source, are in our [AI visibility statistics](/research/ai-visibility-statistics)." },
        { t: "table", head: ["Site", "Answers that used it", "Categories"], rows: f.sites.slice(0, 7).map((s) => [s.domain, `${s.answers} of ${f.answers}`, String(s.topics)]) },
        { t: "p", text: "In [our study of 83 of these answers](/research/chatgpt-software-picks), **Reddit, G2 and Capterra were used in none**. That is for software questions, asked logged out in the US in December. Other topics and other AI apps can look very different, so check your own questions before you decide where to spend time." },
        shot("chatgpt-sources-panel", "The Sources panel in ChatGPT listing the pages used for an answer", "You can see this yourself: the Sources panel under a ChatGPT answer, December 30, 2026."),
      ],
    },
    {
      id: "why-a-rival",
      title: "Why a rival gets named and you do not",
      blocks: [
        { t: "p", text: "One answer cannot tell you why. But these are the reasons you can check:" },
        { t: "table", head: ["Possible reason", "How to check", "What to do"], rows: [
          ["You are not on the pages it reads", "Open the sources for your buyer questions. Search each page for your name.", "Ask to be added, with real facts. [Here is how](/blog/get-on-the-pages-ai-cites)."],
          ["AI cannot reach your site", "Run the [AI crawler check](/tools/ai-crawler-check).", "Let in `OAI-SearchBot` and Googlebot."],
          ["Your site does not say who it is for", "Can a stranger tell in ten seconds what you sell and to whom?", "Say it in one plain sentence near the top."],
          ["The rival is simply better known", "It is named in every answer, whatever pages were used.", "Go for a narrower question first, like “for agencies” or “with a free plan”."],
        ] },
        { t: "callout", tone: "note", title: "What does not help much", text: "Google says you do not need special AI files or special markup to appear in its AI features. An `llms.txt` file is cheap to add, but we would not expect it to change who gets recommended." },
      ],
    },
    {
      id: "what-to-do",
      title: "What to do this week",
      blocks: [
        { t: "steps", items: [
          { title: "Write down five questions", time: "10 minutes", body: "Use your buyers' words. Leave your brand name out." },
          { title: "Ask each one three times", time: "20 minutes", body: "New chat each time, logged out. Note who is named and open the sources." },
          { title: "Pick one page", time: "10 minutes", body: "Find a page that was used more than once and leaves you out." },
          { title: "Fix that one gap", time: "1 hour", body: "Send the author a short, honest email, or write the page that answers the question better. Then ask again in a few weeks." },
        ] },
        { t: "p", text: "Prominelle does the asking and the noting for you in ChatGPT, Google AI Mode and Gemini, and drafts the fix. The [first scan is free](/tools/chatgpt-visibility-checker). You can also [connect it to Claude or ChatGPT](/product/mcp) and let your own assistant do the fix." },
      ],
    },
    {
      id: "questions",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Does AI always search the web before answering?", a: "No. Each app decides. For questions about products and prices it often does. All 88 of our software answers came with web pages." },
          { q: "Can I pay ChatGPT to recommend me?", a: "Ads are separate from answers. OpenAI also says that claiming your business profile does not guarantee a higher place." },
          { q: "If I get on a page AI reads, will I be named?", a: "Not always. It makes it possible. Pages change from answer to answer, so being on several is safer than being on one." },
          { q: "Do ChatGPT and Google AI Mode pick the same brands?", a: "Not always. They search in different ways and read different pages. Check each one on the same questions." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "First named tool in 88 ChatGPT answers", href: "/research/chatgpt-first-pick", note: "our data" },
    { label: "Which sites ChatGPT uses to recommend software", href: "/research/chatgpt-software-picks", note: "our data, 83 answers" },
    { label: "Google: AI features and your website", href: "https://developers.google.com/search/docs/appearance/ai-features", note: "official guide" },
    { label: "OpenAI: ChatGPT search", href: "https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt", note: "official help page" },
    { label: "OpenAI: claiming a business", href: "https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt", note: READ },
  ],
  related: ["get-on-the-pages-ai-cites", "mentions-vs-citations", "see-which-websites-chatgpt-cites"],
};
