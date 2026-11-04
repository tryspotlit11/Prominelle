import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "fan-outs",
  group: "visibility",
  title: "AI searches (fan-outs)",
  lead: "AI searches predicts the web searches AI runs behind your buyers' questions, and checks whether your site has a page for each.",
  icon: "research",
  updated: "2026-11-05",
  appPath: "/app/fan-outs",
  achieve: [
    "Understand what a fan-out search is.",
    "Run a prediction and read which searches have no page yet.",
    "Know the limits: these searches are predicted, not captured.",
  ],
  sections: [
    {
      id: "what-a-fan-out-is",
      title: "What a fan-out is",
      blocks: [
        { t: "p", text: "Before an AI assistant answers, it often runs several short web searches of its own. This is called query fan-out. Those searches decide which pages it reads, so they hint at the pages your site should have." },
        { t: "p", text: "In the sidebar this page is called **AI searches**." },
        { t: "figure", fragment: "searchmap", caption: "Sample only: the searches behind one buyer question for the fictional brand Acme Email." },
      ],
    },
    {
      id: "predicted-not-captured",
      title: "Predicted, not captured",
      blocks: [
        {
          t: "callout",
          tone: "warn",
          title: "These are predictions",
          text: "ChatGPT doesn't always search or report its searches, so this page doesn't rely on them. Our own AI model predicts likely searches from each prompt. Every screen marks them **Predicted**. Treat them as content ideas, not as a record.",
        },
      ],
    },
    {
      id: "run-a-prediction",
      title: "Run a prediction",
      time: "about 20 seconds",
      blocks: [
        {
          t: "steps",
          items: [
            { title: "Open AI searches", time: "a few seconds", body: "Go to [AI searches](/app/fan-outs). You need at least one scan of the brand." },
            { title: "Press Predict searches", time: "about 20 seconds", body: "We predict up to 5 searches for each prompt (up to 12 prompts per run) and read your site." },
            { title: "Read the gaps", time: "1 to 2 minutes", body: "Filter to **No page yet**. Each one is a page or section you could write." },
          ],
        },
        { t: "p", text: "After you add pages, press **Predict again** to re-check." },
      ],
    },
    {
      id: "read-the-page",
      title: "Read the page",
      blocks: [
        {
          t: "kv",
          rows: [
            ["Predicted searches", "How many searches we predicted, and for how many prompts."],
            ["Have a page", "Searches one of your pages already answers, by matching its title, main heading or description."],
            ["No page yet", "Searches no page on your site answers yet."],
            ["Prompts covered", "Prompts with predictions, and when we last predicted."],
          ],
        },
        { t: "p", text: "Switch between **List** and **Tree** views. Each search has a copy button. A prompt AI already misses you on is a good place to start." },
      ],
    },
    {
      id: "which-pages-we-check",
      title: "Which of your pages we check",
      blocks: [
        { t: "p", text: "We check up to 10 pages found by your latest [site check](/docs/site-checks), which runs on its own after each scan. Until it has run, we only check your homepage, so more searches may show **No page yet** than is true. Open [Site check](/app/site) if it hasn't run yet." },
      ],
    },
    {
      id: "common-questions",
      title: "Common questions",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Is this the same as the Searches tab on a prompt?", a: "That tab shows the searches ChatGPT ran for the answer when it reports them, plus the predicted searches for that prompt." },
            { q: "Does a page for every search guarantee a mention?", a: "No. It makes it more likely AI can find a relevant page of yours. Whether an answer names you depends on many sources." },
            { q: "Does predicting use a scan?", a: "No. It doesn't run a scan and doesn't count toward your monthly scans." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["prompts", "site-checks", "method"],
};
