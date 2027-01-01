import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR, CHECKED } from "./tools";

export const guide: Guide = {
  slug: "get-your-saas-recommended-by-chatgpt",
  title: "How to get your SaaS recommended by ChatGPT: a 30-day plan",
  seoTitle: "How to get your SaaS recommended by ChatGPT (30-day plan)",
  description: "A week-by-week plan to get your SaaS into ChatGPT's shortlists: pick winnable questions, become readable, get on cited pages and check the result. With templates.",
  excerpt: "ChatGPT builds software shortlists from a small set of pages. This plan gets you readable, described clearly, and onto those pages, in about four hours a week.",
  category: "How-to",
  cover: "fix",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `The plan rests on OpenAI's and Google's documentation, read on ${CHECKED}, our study of 83 ChatGPT software answers, and published Ahrefs experiments. It is not a promise. We are following it for our own product, which ChatGPT does not recommend yet.`,
  verdict: [
    { label: "Short answer", text: "Pick five narrow buyer questions, make your site readable and clear, then get mentioned on the pages ChatGPT already uses for those questions." },
    { label: "Week 1", text: "Baseline, and let the crawler in." },
    { label: "Week 2", text: "One clear page about who you are, and one that answers your best question." },
    { label: "Week 3", text: "Contact the owners of the ten most useful cited pages." },
    { label: "Week 4", text: "Ask the same questions again and compare." },
    { label: "Honest limit", text: "Nobody can guarantee a place in ChatGPT's answers. Leave if someone sells you one." },
  ],
  sections: [
    {
      id: "how-shortlists",
      title: "How does ChatGPT choose software to recommend?",
      blocks: [
        { t: "p", text: "For a question like “best invoicing software for freelancers”, ChatGPT usually does four things. It rewrites the question into one or more searches. It gets back a list of pages. It reads some of them. Then it writes a shortlist from those pages and from what it already knows." },
        shot("chatgpt-b2b-saas-tools", "ChatGPT recommending AI visibility tools for B2B SaaS with source links beside each one", "A real shortlist: ChatGPT on December 30, 2026, logged out."),
        { t: "p", text: "OpenAI names relevance, recency and what the person wants as things that shape search results. It does not publish a formula. What we can add is what we counted:" },
        { t: "stats", items: [
          { value: "80%", label: "of recommended tools stayed the same when we asked again" },
          { value: "131 of 152", label: "cited pages had “best” or “top” in the title" },
          { value: "42%", label: "of the cited sites we could date were registered in 2026" },
        ] },
        { t: "p", text: "In short: the shortlist is fairly stable, it leans on lists, and new sites do get in. The numbers are from [our study](/research/chatgpt-software-picks). Studies by others are in our [AI visibility statistics](/research/ai-visibility-statistics)." },
      ],
    },
    {
      id: "week-1",
      title: "Week 1. Know where you stand",
      time: "3 hours",
      blocks: [
        { t: "h3", text: "Pick five questions you could win" },
        { t: "p", text: "Go narrow. “Best project management tool” is taken. “Best project management tool for architects” may not be." },
        { t: "copy", title: "Turn your product into five questions", text: "Best [category] for [your smallest clear customer group]\nBest [category] for [the one job you do better]\n[Competitor your customers left] alternatives for [customer group]\n[Category] with [feature few others have]\nAffordable [category] for [customer group]" },
        { t: "h3", text: "Save the starting point" },
        { t: "p", text: "Ask each question three times, logged out, on different days. Write down who is named and which pages are cited. This is your “before”. Without it you will never know if the work paid off. Our guide on [tracking brand mentions](/blog/track-brand-mentions-in-ai-search) has the sheet." },
        { t: "h3", text: "Let ChatGPT in" },
        { t: "p", text: "Allow OAI-SearchBot in robots.txt and in your firewall. OpenAI says sites that block it are left out of search answers." },
        shot("prominelle-crawler-check", "Free crawler check result for a website showing all AI crawlers allowed", "Two minutes: our [free crawler check](/tools/ai-crawler-check), run on our own site. December 30, 2026."),
      ],
    },
    {
      id: "week-2",
      title: "Week 2. Make your own pages worth reading",
      time: "5 hours",
      blocks: [
        { t: "h3", text: "Say what you are in two sentences" },
        { t: "copy", title: "Put this on your home page, in plain text", text: "[Product] is [category] for [customer].\nIt [main job] so that [result]. Plans start at $[X] a month." },
        { t: "p", text: "Use the same words on your site, LinkedIn, Product Hunt, G2 and in every guest post. If ten places describe you ten ways, a reader cannot tell what you are, and neither can a model. Put the facts on one page, like our own [facts page](/ai-facts)." },
        { t: "h3", text: "Write one page for your best question" },
        { t: "p", text: "One page, not twenty. Put the question in the title. Answer it in the first lines. Then give the reader something they cannot get elsewhere: your own numbers, a real test, real prices with dates, screenshots, or a clear “do not choose us if”." },
        { t: "table", head: ["Skip", "Do instead"], rows: [
          ["“We are the leading solution”", "“Built for clinics with 2 to 10 dentists”"],
          ["A price behind a demo form", "The price, or an honest range"],
          ["Twenty near-identical pages", "One page kept up to date"],
          ["Text only inside images or scripts", "Normal text in the page"],
          ["Calling yourself number one", "Say where others are better too"],
        ] },
        { t: "p", text: "Google's advice for its AI features points the same way: make useful, original pages, keep them indexable, and do not bother with special AI files or tricks." },
        shot("google-ai-features-guide", "Google Search Central guide on optimizing for generative AI features", "Google's guide for its AI features. The basics of SEO still apply. December 30, 2026."),
      ],
    },
    {
      id: "week-3",
      title: "Week 3. Get on the pages ChatGPT already reads",
      time: "5 hours",
      blocks: [
        { t: "p", text: "This week matters most. Take the cited pages from week 1 and sort them:" },
        { t: "table", head: ["Page", "Chance", "What to do"], rows: [
          ["Independent list, updated this year", "Best", "Pitch the author"],
          ["Partner or integration page", "Good", "Ask for a mention, offer one back only if it is useful"],
          ["Directory with an open form", "Good", "Fill in the full profile"],
          ["Old list, no updates", "Low", "One email, then move on"],
          ["Competitor's own list", "None", "Skip"],
        ] },
        { t: "copy", title: "Pitch to a list author", text: "Subject: One gap in your [list title]\n\nHi [name],\n\nYour list of [category] tools covers large teams well. I did not see an option for [customer group].\n\nWe make [product]. It [one clear difference], and costs $[X] a month. Here is a test account, no card: [link]\n\nIf it is not a fit for the list, I would still like to hear why.\n\n[Your name]" },
        { t: "p", text: "Send ten. Follow up once after five days. Do not pay for a hidden placement and do not write fake reviews. Google says made-up mentions do not help, and a reader who finds out will not come back." },
        { t: "p", text: "Not sure where to look? See [which websites ChatGPT cites](/blog/see-which-websites-chatgpt-cites) in your category." },
      ],
    },
    {
      id: "week-4",
      title: "Week 4. Ask again and decide",
      time: "2 hours",
      blocks: [
        { t: "p", text: "Ask the same five questions, three times each, the same way. That gives you 15 answers before and 15 after." },
        { t: "table", head: ["What you see", "What it means", "Next month"], rows: [
          ["Named in none, on none of the cited pages", "Outreach has not landed yet", "Ten more pitches, new pages"],
          ["Named in none, but on a cited page", "Close. One page is often not enough", "Get on a second and third page"],
          ["Named in a few answers", "It has started", "Repeat for five more questions"],
          ["Named in most answers", "You own this question", "Move to a wider one"],
          ["Named, with wrong facts", "A source is out of date", "[Fix the wrong fact](/blog/fix-wrong-chatgpt-facts)"],
        ] },
        { t: "callout", tone: "note", title: "Do not over-read a small change", text: "Going from 0 to 2 of 15 can be luck. Going from 0 to 2, then 4, then 6 over three months is not." },
        shot("prominelle-who-gets-named", "Prominelle view showing which brands AI names for tracked buyer questions", "Prominelle: each buyer question, and who was named. A real scan of Tally, a public brand that is not our customer."),
      ],
    },
    {
      id: "own-list",
      title: "Should you publish your own “best tools” list?",
      blocks: [
        { t: "p", text: "Everyone does it, so it deserves a straight answer: maybe one, if it is honest. Ahrefs published 34 test pages and collected nearly 10,000 AI answers. Self-promotion helped a new brand get mentioned. It hardly moved a known one. When AI cited the promotional page, it still left the brand out 43% of the time, and many citations did not last." },
        { t: "p", text: "If you write one, say it is yours at the top, use prices you checked, and name cases where a rival is the better choice. A reader should be glad they found it even if they buy something else." },
      ],
    },
    {
      id: "waste",
      title: "What is not worth your time",
      blocks: [
        { t: "list", items: [
          "**An llms.txt file as your plan.** Google ignores it for AI features. Ahrefs found that 97% of such files got no requests in a month.",
          "**Asking ChatGPT to recommend you.** Telling it in your chat changes only your chat.",
          "**Hundreds of AI-written pages.** Thin pages make it harder to see what you are about.",
          "**Chasing every AI app.** Win five questions in one or two apps first.",
        ] },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How long does it take to be recommended by ChatGPT?", a: "There is no fixed time. A page can be found within days once the crawler can reach it. Getting onto lists that others run often takes weeks or months. Judge the trend after three months." },
          { q: "Can a new SaaS with no backlinks get recommended?", a: "Yes, for narrow questions. In our study, 42% of the cited sites we could date were registered in 2026. New sites are read. A clear fit matters more than age." },
          { q: "Do I need reviews on G2 or Capterra?", a: "They help buyers. None of the 83 ChatGPT answers we studied cited them, so do not expect them alone to get you named." },
          { q: "Is this different from SEO?", a: "It builds on it. You still need pages that can be crawled and answer a question. The extra part is being named on other people's pages, because the answer is built from several of them." },
          { q: "Can Prominelle do this for me?", a: "It does the measuring, ranks what to fix and writes the drafts. You still approve, publish and send. The first scan is free, then it is $29 a month." },
        ] },
        { t: "callout", tone: "tip", title: "Start week 1 now", text: "[Run a free scan](/scan). You get your baseline, the cited pages and the first fixes for 25 questions." },
      ],
    },
  ],
  sources: [
    { label: "Our study: which sites ChatGPT uses to pick software", href: "/research/chatgpt-software-picks", note: "83 answers, December 2026" },
    { label: "OpenAI Help: ranking and personalization in ChatGPT search", href: "https://help.openai.com/en/articles/20001763-chatgpt-search-recommendation-ranking-and-personalization", note: `read ${CHECKED}` },
    { label: "OpenAI: overview of its crawlers", href: "https://developers.openai.com/api/docs/bots", note: `read ${CHECKED}` },
    { label: "Google: guide to generative AI features on Search", href: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide", note: `read ${CHECKED}` },
    { label: "Ahrefs: self-promotional content experiment", href: "https://ahrefs.com/blog/self-promotional-content-ai-seo-experiment/", note: "34 pages, February to May 2026" },
    { label: "Ahrefs: how to get cited by ChatGPT", href: "https://ahrefs.com/blog/how-to-get-cited-by-chatgpt/", note: "December 8, 2026" },
  ],
  related: ["why-chatgpt-is-not-recommending-your-software", "get-on-the-pages-ai-cites", "track-brand-mentions-in-ai-search"],
};
