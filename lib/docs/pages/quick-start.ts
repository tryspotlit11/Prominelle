import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "quick-start",
  group: "start",
  title: "Quick start",
  lead: "Run your first AI visibility scan and read the results in about 5 minutes.",
  icon: "radar",
  updated: "2026-10-01",
  appPath: "/scan",
  achieve: [
    "Run your first scan, from website to dashboard.",
    "Know which numbers to read first on Overview.",
    "Pick the one fix to start with.",
  ],
  sections: [
    {
      id: "before-you-start",
      title: "Before you start",
      blocks: [
        { t: "p", text: "You only need your website address. Everything else is suggested for you, and you can edit it before anything runs." },
        {
          t: "list",
          items: [
            "**Your website**, for example `yourbrand.com`.",
            "**A few competitors** you already know (optional, we suggest some).",
            "**An email address** for a free account. No card.",
          ],
        },
        {
          t: "callout",
          tone: "note",
          title: "Where the answers come from",
          text: "Answers are written by Spotlit's own AI model from a live web search. They are not read from ChatGPT, Perplexity, Claude, Gemini or Google AI Overviews. See [How answers are made](/docs/method).",
        },
      ],
    },
    {
      id: "five-steps",
      title: "Five steps to your first scan",
      time: "about 5 minutes",
      blocks: [
        {
          t: "steps",
          items: [
            {
              title: "Enter your website",
              time: "under 1 minute",
              body: "Go to [/scan](/scan), type your domain in **Website** and press **Continue**. We read your site, work out what you sell, find competitors in a live AI answer and write buyer questions. This takes about 10 seconds.",
            },
            {
              title: "Check your brand",
              time: "about 1 minute",
              body: "Under **Who is this for?** pick **My brand** or **A client**. Check **Brand name** and **What you sell**. Under **Market**, set **Country** and **Language**. **Global** is fine if you sell everywhere.",
            },
            {
              title: "Confirm your competitors",
              time: "about 1 minute",
              body: "Keep, edit or remove the suggested names. You can track up to 5. The website box is only used to show the logo. Use **Add competitor** to add one.",
            },
            {
              title: "Choose the buying questions",
              time: "1 to 2 minutes",
              body: "On **Questions AI will be asked**, you get 25 questions grouped by buyer topic (Discovery, Use case, Audience, Problem, Comparison, Alternatives), written from your site and real Google searches. Edit, remove or add your own, up to 25, plus one question about your brand that is always included.",
            },
            {
              title: "Create your account and run the scan",
              time: "about 2 minutes",
              body: "If you are signed out, **Continue** takes you to a free sign-up, then the scan starts. If you are signed in, press **Run scan**. Keep the tab open. Your dashboard opens by itself when the scan is done.",
            },
          ],
        },
      ],
    },
    {
      id: "read-your-results",
      title: "Read your first results",
      time: "about 2 minutes",
      blocks: [
        { t: "p", text: "Start on **Overview**. The top line tells you where you stand, in one sentence. Then read the four tiles:" },
        {
          t: "list",
          items: [
            "**Visibility rate**: the share of answers that named you.",
            "**Answers naming you**: the same thing as a count.",
            "**Share of voice**: your share of all brand mentions.",
            "**Average position**: where you usually appear in a list. Lower is better.",
          ],
        },
        { t: "figure", fragment: "answer", caption: "Sample only: an AI answer for the fictional brand Acme Email, with the brands it named." },
        { t: "p", text: "The **Start here** checklist in the sidebar walks you through four first steps: see where you stand, read a real AI answer, see where AI gets its answers, and pick your first fix." },
      ],
    },
    {
      id: "what-next",
      title: "What to do next",
      blocks: [
        {
          t: "cards",
          items: [
            { title: "Read an answer", text: "Open a question on **Prompts** to read every answer in full.", href: "/docs/prompts", icon: "report", outcome: "You see exactly what a buyer would read." },
            { title: "Find the pages AI reads", text: "**Sources** lists the sites behind the answers and the ones that skip you.", href: "/docs/sources", icon: "sources", outcome: "A short list of sites worth getting onto." },
            { title: "Write your first page", text: "**Content** writes a page to win one tracked question; publish it and **Results** shows before and after.", href: "/docs/fix-results", icon: "fix", outcome: "One page live this week." },
            { title: "Keep it current", text: "**Tracking** re-scans a brand about once a week with the same questions.", href: "/docs/tracking", icon: "changelog", outcome: "A trend you can compare over time." },
          ],
        },
      ],
    },
    {
      id: "common-questions",
      title: "Common questions",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "How long does a scan take?", a: "Usually 1 to 2 minutes after you confirm the setup. Reading your site first takes about 10 seconds." },
            { q: "Do I need a card?", a: "No. Spotlit is free while we build it. A free account has a fair-use limit of 20 scans a month. See [Account and plan](/docs/account)." },
            { q: "Can I change my questions later?", a: "After the first scan of a site, its questions and market are locked, so every later scan asks the same thing and results compare fairly. Editing them afterwards isn't available yet." },
            { q: "Is this what ChatGPT says about me?", a: "Not directly. It shows how an AI answer built from today's web can look. Real AI apps can answer differently. See [How answers are made](/docs/method)." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["core-concepts", "overview", "method"],
};
