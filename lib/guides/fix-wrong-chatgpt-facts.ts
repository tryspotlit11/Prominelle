import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR, CHECKED } from "./tools";

export const guide: Guide = {
  slug: "fix-wrong-chatgpt-facts",
  title: "How to fix wrong facts ChatGPT says about your product",
  seoTitle: "How to fix wrong information in ChatGPT about your product",
  description: "ChatGPT shows the wrong price, features or company for your product? Find the page it read, correct it, report the answer and test again. Steps and templates.",
  excerpt: "You cannot edit ChatGPT. You can find the page it learned the mistake from, fix that, and check again. Here are the steps, with emails and prompts you can copy.",
  category: "How-to",
  cover: "answer",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `The ChatGPT examples are our own tests, logged out, on ${CHECKED}. The rules about crawlers, search and feedback come from OpenAI's help and developer pages, read the same day. We say so where something is our experience and not a rule.`,
  verdict: [
    { label: "Short answer", text: "Fix the page ChatGPT read, make the right fact easy to find on your own site, report the bad answer, then ask again in a new chat." },
    { label: "Fastest win", text: "If the answer shows sources, the mistake is usually on one of those pages. Start there." },
    { label: "How long", text: "OpenAI says a robots.txt change takes about a day to count. Page corrections have no promised time. Check weekly." },
    { label: "What does not work", text: "Arguing with ChatGPT in your own chat. That does not change what other people see." },
  ],
  sections: [
    {
      id: "why",
      title: "Why does ChatGPT get your product wrong?",
      blocks: [
        { t: "p", text: "There are two ways ChatGPT answers. It can search the web and read a few pages. Or it can answer from memory, meaning what the model learned before its cut-off date. Each one fails in its own way." },
        { t: "table", head: ["What you see", "Likely cause", "What to fix"], rows: [
          ["Wrong price or plan, with sources", "It read an old or wrong page", "That page"],
          ["Wrong price, no sources", "It answered from old training data", "Your own pages, and make people's questions trigger a search"],
          ["Facts that belong to another company", "Two names look alike", "Your name, category and domain, written the same everywhere"],
          ["“I can't find reliable information”", "Few pages describe you, or yours cannot be read", "Crawler access, then more pages that mention you"],
          ["Old name or old feature", "Old pages still live", "Redirects, and old profiles on other sites"],
        ] },
        { t: "p", text: "OpenAI says this plainly in its help pages. ChatGPT can be wrong while sounding sure, and search results can be incomplete or out of date." },
      ],
    },
    {
      id: "examples",
      title: "Four real mistakes we found in one day",
      blocks: [
        { t: "p", text: "This is not rare. On December 30, 2026 we asked ChatGPT a few normal buyer questions about software and compared the answers with each company's own page:" },
        { t: "table", head: ["Product", "ChatGPT said", "The official page said"], rows: [
          ["Rankscale", "Around $17 a month", "Pro starts at $99 a month"],
          ["SE Visible", "$99 with 200 questions", "$89 with 75 questions"],
          ["OtterlyAI Lite", "15 prompts", "About 20 on three basic engines"],
          ["Prominelle (us)", "Right price, wrong product picture", "We read 3 AI apps. The picture showed 6 platforms"],
        ] },
        shot("chatgpt-about-prominelle", "ChatGPT answer about Prominelle showing correct prices with an image of a different dashboard", "ChatGPT on our own product, December 30, 2026. The prices are right. The dashboard picture is not ours."),
        { t: "p", text: "Our case is a good lesson. It first said it had no reliable information. Then it opened our website and got the three AI apps and all the prices right. **A clear page of your own fixes a lot.**" },
      ],
    },
    {
      id: "step-1",
      title: "Step 1. Write down exactly what is wrong",
      time: "10 minutes",
      blocks: [
        { t: "p", text: "Open ChatGPT logged out, or use a Temporary Chat, so your own history does not shape the answer. Ask what a buyer would ask:" },
        { t: "copy", title: "Questions to ask", text: "What is [product] ([yourdomain.com])?\nHow much does [product] cost?\nWhat are the main limits of [product]?\nDoes [product] have [feature people ask about]?\n[Product] vs [competitor]: which is better for [your customer]?\nWho owns [product]?" },
        { t: "p", text: "Save each answer with the date. Mark every wrong line and write the right fact next to it with a link that proves it. Ask twice. If a mistake shows up once and then disappears, put it lower on your list." },
      ],
    },
    {
      id: "step-2",
      title: "Step 2. Find the page it learned from",
      time: "10 minutes",
      blocks: [
        { t: "p", text: "Under the answer, open the menu and choose View sources. In some answers there is a Sources button." },
        shot("chatgpt-view-sources-menu", "ChatGPT message menu open with the View sources option", "The three-dot menu under a ChatGPT answer. December 30, 2026."),
        { t: "p", text: "Open each page and search it for the wrong fact. Usually you will find it on one of these: an old page of yours, a software directory, a “best tools” list, or a competitor's comparison." },
        { t: "p", text: "No sources? Then ask again and force a search. Use + and then Web search. If the searched answer is right and the unsearched one is wrong, your pages are fine and the model's memory is old. You cannot edit that. Keep your pages clear and it matters less each time ChatGPT searches." },
      ],
    },
    {
      id: "step-3",
      title: "Step 3. Fix your own pages first",
      time: "1 hour",
      blocks: [
        { t: "p", text: "You control these, so do them today." },
        { t: "list", items: [
          "**Put the fact in plain text.** “Pro costs $29 a month and includes 25 questions.” Not only in an image, a slider or a table that loads later. Many AI crawlers do not run JavaScript.",
          "**Say it the same way everywhere.** Pricing page, home page, docs and FAQ should not disagree.",
          "**Date it.** “Last updated December 30, 2026” helps a reader, human or not, pick the newer page.",
          "**Remove or redirect old pages.** An old pricing post is still a source.",
          "**Clear up your name.** If another company sounds like you, say so in one sentence. We do this on our [facts page](/ai-facts).",
        ] },
        { t: "copy", title: "A facts section you can adapt", text: "[Product] is a [category] for [who it is for], at [yourdomain.com].\nPrice: [plan] costs $[X] a month and includes [limits].\nFree plan or trial: [yes/no, exact terms].\nWorks with: [list].\nDoes not do: [list].\nNot related to [similar name] ([their domain]).\nLast updated: [date]." },
        { t: "p", text: "Then make sure ChatGPT can read the page. Its search uses a crawler called OAI-SearchBot. OpenAI recommends allowing it in robots.txt, and says changes there take about 24 hours to count." },
        shot("openai-crawlers", "OpenAI documentation listing OAI-SearchBot, GPTBot and ChatGPT-User and what each one does", "OpenAI's list of its crawlers. Search uses OAI-SearchBot. Training uses GPTBot. December 30, 2026."),
        { t: "copy", title: "robots.txt: allow ChatGPT search", text: "User-agent: OAI-SearchBot\nAllow: /" },
        { t: "p", text: "Your firewall can still block it, even with the right robots.txt. Our [free crawler check](/tools/ai-crawler-check) tests both." },
      ],
    },
    {
      id: "step-4",
      title: "Step 4. Ask other sites to correct the fact",
      time: "20 minutes a site",
      blocks: [
        { t: "p", text: "Write to the owner of each wrong page. Keep it short, give the exact line and the exact replacement, and link the proof. Do not ask for a better review. You will get a yes faster." },
        { t: "copy", title: "Correction email", text: "Subject: Small correction on your [page title]\n\nHi [name],\n\nYour page [URL] says [product] costs $49 a month. That was our old price.\n\nIt is now $29 a month. You can check it here: [pricing URL]\n\nCould you change that line? Nothing else needs to move.\n\nThank you,\n[Your name], [product]" },
        { t: "p", text: "For directories, log in and update your profile yourself. Check the ones you forgot: G2, Capterra, Product Hunt, Crunchbase, LinkedIn and your app store pages." },
      ],
    },
    {
      id: "step-5",
      title: "Step 5. Report the answer to OpenAI",
      time: "2 minutes",
      blocks: [
        { t: "p", text: "Press thumbs down under the wrong answer and say what is wrong, with a link to the right page." },
        shot("chatgpt-feedback-buttons", "Thumbs up and thumbs down buttons under a ChatGPT answer", "The feedback buttons under an answer. December 30, 2026."),
        { t: "p", text: "Many guides, and ChatGPT itself, still send you to a “model behavior feedback” form. We opened it. OpenAI has closed that form and now points people to the feedback inside ChatGPT." },
        shot("openai-feedback-form-closed", "OpenAI page saying the model behavior feedback form is no longer in use", "The old form, as we found it on December 30, 2026."),
        { t: "p", text: "Do report it, but do not wait for it. OpenAI does not promise a reply or a fix. If the claim is harmful, such as a false statement about a person or a crime, use the Report option and talk to a lawyer." },
      ],
    },
    {
      id: "step-6",
      title: "Step 6. Ask again and keep a log",
      time: "5 minutes a week",
      blocks: [
        { t: "p", text: "Ask the same questions, word for word, in a new logged-out chat. Do it once a week for a month. Call it fixed when the right fact shows up three times in a row." },
        { t: "table", head: ["Date", "Question", "Wrong fact", "Source page", "What we did", "Now"], rows: [
          ["Dec 1", "How much does X cost?", "$49", "Old blog list", "Emailed the owner", "Still wrong"],
          ["Dec 8", "How much does X cost?", "$49", "Old blog list", "Owner replied, page changed", "Right once"],
          ["Dec 22", "How much does X cost?", "None", "Our pricing page", "Nothing", "Right 3 times"],
        ] },
        { t: "p", text: "The rows above are an example, not a customer result." },
        { t: "callout", tone: "tip", title: "Let Prominelle keep the log", text: "Prominelle saves the answers from ChatGPT, Google AI Mode and Gemini, lists the facts they got wrong about you and shows the pages they used. [The first scan is free](/scan)." },
      ],
    },
    {
      id: "google",
      title: "What about Google AI Mode and Gemini?",
      blocks: [
        { t: "p", text: "The same steps work, with one difference. Google's AI features use the normal Google index. So after you fix a page, open Search Console, inspect the URL and ask Google to index it again. Google also says you need no special files or markup for its AI answers. A page that can be indexed and shown with a snippet is enough." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Can I ask OpenAI to correct information about my company?", a: "You can report an answer with the thumbs-down button and explain what is wrong. There is no form that lets a company edit its facts in ChatGPT. Fixing the pages it reads is the part you control." },
          { q: "How long does it take ChatGPT to update?", a: "Nobody can promise a date. OpenAI gives about 24 hours for robots.txt changes. For a corrected page, it depends on when it is crawled again. Check every week." },
          { q: "If I correct ChatGPT in a chat, will it remember for everyone?", a: "No. It may use your correction in that chat, or in your own memory if that is on. Other people will still get the old answer." },
          { q: "Does llms.txt fix wrong facts?", a: "Do not count on it. Google says it ignores the file for AI features, and Ahrefs found that 97% of the llms.txt files it studied got no requests in a month. Put the facts on a normal page." },
          { q: "Should I block GPTBot?", a: "That is your choice about training. It is separate from OAI-SearchBot, which decides if you can appear in ChatGPT search. You can block one and allow the other." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "OpenAI: overview of its crawlers", href: "https://developers.openai.com/api/docs/bots", note: `read ${CHECKED}` },
    { label: "OpenAI Help: does ChatGPT tell the truth?", href: "https://help.openai.com/en/articles/8313428-does-chatgpt-tell-the-truth", note: `read ${CHECKED}` },
    { label: "OpenAI Help: ChatGPT search", href: "https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt", note: `read ${CHECKED}` },
    { label: "OpenAI: model behavior feedback form (closed)", href: "https://openai.com/form/model-behavior-feedback/", note: `read ${CHECKED}` },
    { label: "Google: guide to generative AI features on Search", href: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide", note: `read ${CHECKED}` },
    { label: "Ahrefs: how to get cited by ChatGPT", href: "https://ahrefs.com/blog/how-to-get-cited-by-chatgpt/", note: "December 8, 2026" },
  ],
  related: ["see-which-websites-chatgpt-cites", "why-chatgpt-is-not-recommending-your-software", "get-your-saas-recommended-by-chatgpt"],
};
