import type { Guide } from "@/lib/docs/types";

export const guide: Guide = {
  slug: "check-if-chatgpt-recommends-your-saas",
  title: "How to check if ChatGPT recommends your SaaS",
  seoTitle: "How to Check if ChatGPT Recommends Your SaaS (Free)",
  description: "Ask ChatGPT your buyers' questions in fresh chats, more than once, and write down who it names. Four steps, a table to read the result, and our own test.",
  verdict: [
    { label: "Do this", text: "Ask 8 to 25 buyer questions in fresh, logged-out chats, without your brand name." },
    { label: "Repeat it", text: "Ask each one at least three times. One answer is not your position." },
    { label: "Write down", text: "If you were named, who was named instead, and which pages it used." },
    { label: "Cost", text: "Free by hand, about an hour." },
  ],
  excerpt: "A simple, repeatable way to see whether ChatGPT names your SaaS when buyers ask for a tool, who it names instead, and which pages it uses. With our own test as the example.",
  category: "How-to",
  cover: "answer",
  published: "2026-12-16",
  updated: "2026-12-31",
  author: { name: "Prominelle team", role: "Research & product" },
  basis: "The method is the one Prominelle uses. The example is Prominelle's own check on December 12, 2026: eight buyer questions in the real ChatGPT app from the US, one answer per question. Prominelle makes the scanning tool mentioned in this guide. You can do every step by hand in ChatGPT for free.",
  sections: [
    {
      id: "short-answer",
      title: "The short answer",
      blocks: [
        { t: "p", text: "Ask ChatGPT the questions your buyers ask when they look for a tool like yours. Use a fresh chat each time. Ask each question more than once, write down which brands it names, and open the pages it cites. Then repeat the same questions every week or after each change. One answer is a snapshot. The pattern across several answers is what tells you where you stand." },
        { t: "callout", tone: "tip", title: "Free option", text: "You can do this by hand in ChatGPT. To run the same questions in the real ChatGPT app and see every named brand and source in one report, use the [free ChatGPT visibility checker](/tools/chatgpt-visibility-checker)." },
      ],
    },
    {
      id: "step-1-questions",
      title: "Step 1: write the questions your buyers ask",
      time: "about 15 minutes",
      blocks: [
        { t: "p", text: "Do not start with your brand name. ChatGPT usually names you when you ask about yourself. The questions that matter are the ones a buyer asks before they know you exist." },
        { t: "table", head: ["Type of question", "Example for a SaaS"], rows: [
          ["Category", "What is the best CRM for a small B2B SaaS team?"],
          ["Job to be done", "Which tool helps me send onboarding emails to new trial users?"],
          ["Budget or size", "Cheapest analytics tool for an early-stage startup"],
          ["Alternatives", "What is a good alternative to [market leader] for startups?"],
          ["Comparison", "[Competitor A] vs [Competitor B] for a SaaS company"],
        ] },
        { t: "p", text: "Write 8 to 25 questions. Use the words your customers use in sales calls, support tickets and reviews, not your marketing words." },
      ],
    },
    {
      id: "step-2-ask",
      title: "Step 2: ask each question the same way",
      time: "about 30 minutes by hand",
      blocks: [
        { t: "steps", items: [
          { title: "Open a fresh chat", body: "Use a new chat for every question, ideally logged out or with memory off. Past chats can change the answer." },
          { title: "Keep the setup the same", body: "Same country, same language, same wording every time. Write the setup down so you can repeat it." },
          { title: "Ask more than once", body: "Answers change between runs. In our own test, ChatGPT named a different tool first in [10 of 17 categories](/research/chatgpt-first-pick) when we asked again. Ask each question at least three times." },
        ] },
      ],
    },
    {
      id: "step-3-record",
      title: "Step 3: write down three things for every answer",
      blocks: [
        { t: "list", items: [
          "**Were you named?** Yes or no, and in which position.",
          "**Who was named instead?** List every brand in the answer.",
          "**Which pages did ChatGPT use?** Open the cited links. They are often \"best tools\" lists or competitor pages, not your own site. In our [83 saved software answers](/research/chatgpt-software-picks), most cited pages were lists, and many sat on very new sites.",
        ] },
        { t: "p", text: "A mention and a citation are different things. Read [mentions vs citations](/blog/mentions-vs-citations) if your report mixes them up." },
      ],
    },
    {
      id: "example",
      title: "Our own example: 0 of 8",
      blocks: [
        { t: "image", src: "/images/research/chatgpt-tools-answer.webp", w: 1600, h: 2647, alt: "ChatGPT answer listing AI visibility tools including Profound, Peec AI and OtterlyAI", caption: "A real ChatGPT answer captured for Prominelle's launch research. It is a separate example from the eight-question check below." },
        { t: "p", text: "On December 12, 2026, we ran this check on ourselves, when our name was still Spotlit. We asked eight AI visibility buyer questions in the real ChatGPT app from the US, such as \"Best AI visibility tool for B2B SaaS\" and \"Best Profound alternative for a SaaS\". ChatGPT named us in **0 of 8 answers**. Peec, Profound and Otterly appeared in almost every answer. [See the baseline](/research#prominelle-baseline)." },
        { t: "p", text: "Want to see this check for other SaaS categories? Our [ChatGPT Shortlists](/shortlists) publish the real answers to questions like \"best CRM for startups\" and \"best help desk software for a SaaS startup\", with every brand named and the pages ChatGPT cited." },
        { t: "p", text: "This was one answer per question in one market, so it is a starting point, not a score. It still told us what to do: publish pages that answer the exact comparison questions buyers ask, like [Peec AI alternatives](/blog/peec-alternatives) and [Prominelle vs Profound](/compare/profound), and then repeat the same eight questions." },
      ],
    },
    {
      id: "read-results",
      title: "Step 4: read the results and pick one fix",
      blocks: [
        { t: "table", head: ["What you see", "What it usually means", "One thing to try"], rows: [
          ["Named often, near the top", "ChatGPT already knows you for this question.", "Keep your pages and profiles up to date. Recheck monthly."],
          ["Named sometimes", "You are on the edge of the shortlist.", "Get onto the pages ChatGPT cites for this question."],
          ["Never named, same rivals every time", "The pages ChatGPT reads do not mention you.", "Ask the authors of those pages to review you, or publish a page that answers the exact question."],
          ["Named with wrong facts", "Old or wrong information about you is out there.", "Fix your own site first, then the profiles ChatGPT cites. Claim your business in ChatGPT's Business Hub: [step by step](/blog/claim-your-business-on-chatgpt)."],
        ] },
        { t: "p", text: "Pick one fix, ship it, write down the date, and ask the same questions again after a few weeks. For the full playbook, read [how to get on the pages AI cites](/blog/get-on-the-pages-ai-cites)." },
      ],
    },
    {
      id: "questions",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Why does ChatGPT give a different answer every time?", a: "Answers are generated fresh, and ChatGPT may search the web differently each time. That is why you ask each question several times and look at the pattern. Read [how AI picks brands](/blog/how-ai-picks-brands)." },
          { q: "Does asking about my own brand count?", a: "It shows what ChatGPT knows about you, but buyers who don't know you will never ask it. Track category, alternative and comparison questions instead." },
          { q: "How often should I check?", a: "Weekly is enough for most SaaS teams. Use the same questions and setup each time so the results can be compared. A [ChatGPT rank tracker](/chatgpt-rank-tracker) keeps the setup the same for you." },
          { q: "Can I do this for free?", a: "Yes, by hand in ChatGPT. Prominelle's first scan is also free with no card: it asks the real ChatGPT app your buyer questions and shows every named brand and cited page. [Try the free checker](/tools/chatgpt-visibility-checker)." },
        ] },
      ],
    },
  ],
  related: ["why-chatgpt-is-not-recommending-your-software", "track-brand-mentions-in-ai-search", "claim-your-business-on-chatgpt"],
};
