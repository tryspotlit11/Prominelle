import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  slug: "track-gemini-and-perplexity-mentions",
  title: "How to track your brand mentions in Gemini and Perplexity",
  seoTitle: "How to track brand mentions in Gemini and Perplexity (2026)",
  description: "Check if Gemini and Perplexity mention your brand: a free weekly method, where each app shows sources, crawler rules, and the tools that track both, with prices.",
  excerpt: "Gemini and Perplexity find and show their sources in different ways, so you check them differently. Here is a free method for both, and which tools can do it for you. Ours covers only one of them.",
  category: "How-to",
  cover: "trend",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `Product facts come from Google's and Perplexity's own help pages, read on ${CHECKED}. Gemini numbers come from our own tracking. **Prominelle tracks Gemini and does not track Perplexity**, so for Perplexity we point you to other tools.`,
  verdict: [
    { label: "Short answer", text: "Ask 10 to 25 buyer questions in each app every week, and log if you were named and which pages were used." },
    { label: "Easier to check by hand", text: "**Perplexity.** It is built around cited answers." },
    { label: "Harder", text: "**Gemini.** It shows sources only some of the time." },
    { label: "Tools that track both", text: "**ZipTie** (about 1 cent a check), **OtterlyAI** ($29, as chosen engines), **HubSpot AEO** ($50), **Geoptie** ($49)." },
    { label: "Tool for Gemini only", text: "**Prominelle** ($29), together with ChatGPT and Google AI Mode." },
  ],
  sections: [
    {
      id: "difference",
      title: "Why the two need different checks",
      blocks: [
        { t: "table", head: ["", "Gemini", "Perplexity"], rows: [
          ["Made by", "Google", "Perplexity AI"],
          ["How it answers", "From its model, with web results when needed", "Searches the web in real time for the question"],
          ["Sources", "Sometimes, under a Sources button or inline", "Citations are a core part of the answer"],
          ["What to log", "The names, even when there are no links", "The names and every cited page"],
          ["Site access", "Uses Google's crawlers", "PerplexityBot"],
          ["Main lever", "Be known across the web Google sees", "Be on the pages it cites for that question"],
        ] },
        { t: "p", text: "In short: Perplexity shows its work, and Gemini often does not. In Perplexity you study the sources. In Gemini you count the names over many answers." },
      ],
    },
    {
      id: "questions",
      title: "Step 1. Write one list for both",
      time: "20 minutes",
      blocks: [
        { t: "p", text: "Use the same questions in both apps, or you cannot compare them. Write them the way a buyer talks, without your brand name." },
        { t: "copy", title: "Ten questions to fill in", text: "What is the best [category] for [customer type]?\nWhich [category] should a small team use?\nWhat are good alternatives to [biggest competitor]?\n[Competitor A] or [Competitor B] for [use case]?\nWhat is the cheapest [category] that does [must-have]?\nHow do I [problem your product solves]?\nWhich tools help with [task]?\nWhat do people use instead of [old way]?\nWhich [category] works with [popular tool]?\nIs [your brand] a good choice for [use case]?" },
        { t: "p", text: "Only the last one has your name. It checks if the facts are right, so do not count it in your mention rate." },
      ],
    },
    {
      id: "gemini",
      title: "Step 2. Check Gemini",
      time: "15 minutes a week",
      blocks: [
        { t: "list", ordered: true, items: [
          "Open Gemini in a private window, or use a chat without your history. Your past chats can shape the answer.",
          "Ask one question per new chat. Copy the whole answer.",
          "Look for the **Sources** button at the bottom, or link icons inside the text.",
          "Log every brand it names, in order, even if there is no source.",
        ] },
        shot("gemini-sources-help", "Google help text: when sources are available, the Sources button is at the bottom of the response or inline, and opens a side panel", "Google's own help page on Gemini sources, December 30, 2026. Note the words “when sources are available”."),
        { t: "p", text: "No sources does not mean nothing happened. The names still matter. Ask the same question on three different days, and write down how many times you appear." },
        { t: "h3", text: "Do not mix up Gemini and Google AI Mode" },
        { t: "p", text: "AI Mode is inside Google Search. Gemini is a separate app. Both come from Google, and they still disagree. In our own market, over the same 12 days:" },
        { t: "table", head: ["Brand", "Gemini", "Google AI Mode", "ChatGPT"], rows: [
          ["OtterlyAI", "77%", "73%", "76%"],
          ["Peec AI", "74%", "68%", "81%"],
          ["Profound", "57%", "35%", "63%"],
          ["ZipTie", "42%", "39%", "2%"],
          ["Scrunch", "20%", "15%", "36%"],
        ] },
        { t: "p", text: "Share of answers that named each brand. Look at ZipTie: in four of ten Gemini answers, and almost never in ChatGPT. If you only track one app, you can miss your best channel or your worst gap." },
      ],
    },
    {
      id: "perplexity",
      title: "Step 3. Check Perplexity",
      time: "15 minutes a week",
      blocks: [
        { t: "list", ordered: true, items: [
          "Open Perplexity. When we tried it logged out on December 30, 2026, it asked us to sign in before showing the answer, so you may need a free account.",
          "Ask each question in a new thread.",
          "Open the source list. Copy the pages, not only the names.",
          "Mark each page: does it name you, a rival, or both?",
        ] },
        { t: "p", text: "After ten questions you will see the same few pages again and again. That short list is your to-do list. A page that names three rivals and not you is worth an email. [Here is how to write it](/blog/get-on-the-pages-ai-cites)." },
        { t: "h3", text: "Make sure Perplexity can read your site" },
        shot("perplexity-crawlers", "Perplexity documentation explaining that PerplexityBot surfaces and links websites in search results and should be allowed in robots.txt", "Perplexity's crawler documentation, December 30, 2026."),
        { t: "p", text: "Perplexity has two visitors. **PerplexityBot** finds and links websites for its search results, and it follows your robots.txt. **Perplexity-User** opens a page when a person asks about it, and generally ignores robots.txt. If you use a firewall, it can block both without telling you. Changes to robots.txt can take up to 24 hours." },
        { t: "copy", title: "robots.txt lines that let PerplexityBot in", text: "User-agent: PerplexityBot\nAllow: /" },
        { t: "p", text: "You can check this in a minute with our [free AI crawler checker](/tools/ai-crawler-check). The crawler check covers PerplexityBot, even though our answer tracking does not cover Perplexity." },
      ],
    },
    {
      id: "log",
      title: "Step 4. Log and compare",
      time: "10 minutes a week",
      blocks: [
        { t: "copy", title: "Sheet header for both apps", text: "date,app,question,named (yes/no),position,other brands named,sources shown (yes/no),pages cited,pages that name us,wrong facts" },
        { t: "p", text: "Then look at two numbers per app. **Mention rate** is the share of answers that name you. **Pages with you** is the share of cited pages that mention you. For Gemini, trust the first one more. For Perplexity, the second one tells you what to do." },
        { t: "p", text: "Our longer guide on [tracking brand mentions in AI search](/blog/track-brand-mentions-in-ai-search) explains the numbers and how many answers you need before you believe a change." },
      ],
    },
    {
      id: "tools",
      title: "Tools that track Gemini and Perplexity",
      blocks: [
        { t: "p", text: "Ten questions in two apps is 20 chats a week. If you stop doing it, use a tool. These are the prices and coverage we read on December 30, 2026:" },
        { t: "table", head: ["Tool", "From", "Gemini", "Perplexity", "Note"], rows: [
          ["[ZipTie](https://ziptie.ai/pricing/)", "About $26", "Yes", "Yes", "Pay per check. You pick engines"],
          ["[OtterlyAI](https://otterly.ai/pricing)", "$29", "Yes", "Yes", "Lite: credits cover about 20 questions on 3 basic engines"],
          ["[Geoptie](https://geoptie.com/pricing)", "$49", "Yes", "Yes", "Any 4 of 10 engines"],
          ["[HubSpot AEO](https://www.hubspot.com/products/aeo)", "$50", "Yes", "Yes", "25 prompts"],
          ["[Ahrefs custom prompts](https://ahrefs.com/ai-prompt-tracking)", "$50", "Yes", "Yes", "2,500 checks a month"],
          ["[Semrush AI toolkit](https://www.semrush.com/pricing/ai/)", "$99", "Yes", "Yes", "Billed yearly, 25 prompts"],
          ["[Searchable](https://www.searchable.com/pricing)", "$125", "$50 add-on", "Yes", "100 questions"],
          ["[Prominelle](/pricing)", "$29", "Yes", "**No**", "Gemini, ChatGPT and AI Mode, with drafted fixes"],
        ] },
        shot("hubspot-aeo", "HubSpot AEO dashboard showing separate visibility lines for ChatGPT, Perplexity and Gemini", "HubSpot AEO draws one line per app, Perplexity and Gemini included. From its product page, December 30, 2026."),
        { t: "p", text: "**Which one?** If you need both apps and little else, ZipTie or OtterlyAI is the cheapest way. If Gemini, AI Mode and ChatGPT cover your buyers and you want help fixing things, that is what we make. You can also pay for us and check Perplexity by hand for 15 minutes a week." },
      ],
    },
    {
      id: "improve",
      title: "What to do if you are not mentioned",
      blocks: [
        { t: "list", items: [
          "**In Perplexity:** go through the cited pages and get on the ones that list your category. Because it searches for each question, a changed page can matter soon.",
          "**In Gemini:** make sure Google has your key pages indexed, then build up mentions on sites Google already trusts. This is slower.",
          "**In both:** have one clear page that says what you do, for whom, and what it costs. Vague homepages are hard to quote.",
        ] },
        { t: "callout", tone: "tip", title: "Start with Gemini today", text: "[The free Prominelle scan](/scan) asks 25 buyer questions in Gemini, ChatGPT and Google AI Mode, and shows who gets named. No card." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Does Prominelle track Perplexity?", a: "No. Prominelle tracks ChatGPT, Google AI Mode and Gemini. For Perplexity, use one of the tools in the table above or check by hand." },
          { q: "Can I track Gemini mentions for free?", a: "Yes. Ask your questions by hand once a week and log the names. One Prominelle scan is free too, and it includes Gemini." },
          { q: "Why does Gemini not show sources?", a: "Google says sources appear when they are available. Many answers come without them. Log the brand names anyway." },
          { q: "Does blocking Google-Extended remove me from Gemini?", a: "Google-Extended is a robots.txt setting that controls whether your content helps train and ground Gemini models. It is not a separate crawler, and it does not affect your place in Google Search. If you want Gemini to know you, do not block it." },
          { q: "How often should I check Perplexity?", a: "Weekly is enough. Check the day after a big change, such as being added to a list it often cites." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "Google: view related sources from Gemini Apps", href: "https://support.google.com/gemini/answer/14143489", note: `read ${CHECKED}` },
    { label: "Google: common crawlers and Google-Extended", href: "https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers", note: `read ${CHECKED}` },
    { label: "Perplexity: how Perplexity works", href: "https://www.perplexity.ai/help-center/en/articles/10352895-how-does-perplexity-work", note: `read ${CHECKED}` },
    { label: "Perplexity: crawlers", href: "https://docs.perplexity.ai/docs/resources/perplexity-crawlers", note: `read ${CHECKED}` },
    ...toolSources("ziptie", "otterly", "geoptie", "hubspot", "ahrefs", "semrush", "searchable"),
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["track-brand-mentions-in-ai-search", "see-which-websites-chatgpt-cites", "get-on-the-pages-ai-cites"],
};
