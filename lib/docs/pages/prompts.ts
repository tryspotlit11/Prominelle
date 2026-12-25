import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "prompts",
  group: "visibility",
  title: "Prompts",
  lead: "Prompts shows every buyer question we ask AI, which brands each answer names, and where you are missing.",
  icon: "report",
  updated: "2026-10-01",
  appPath: "/app/prompts",
  achieve: [
    "Find the questions where AI leaves you out.",
    "Open a prompt and read every answer in full.",
    "Know where your questions come from and why they stay fixed.",
  ],
  sections: [
    {
      id: "what-a-prompt-is",
      title: "What a prompt is",
      blocks: [
        { t: "p", text: "A prompt is a question a buyer might ask AI, such as “best email tool for small shops”. We write them from your website during setup, in your market's language. Each brand has up to 10, plus one question about the brand by name." },
        { t: "p", text: "Prompts are grouped into **Topics** by question type: **Discovery**, **Audience**, **Use case**, **Problem**, **Comparison**, **Alternatives**, **Your brand** and **Your questions** (the ones you wrote or picked from ideas)." },
      ],
    },
    {
      id: "read-the-page",
      title: "Read the page",
      blocks: [
        { t: "p", text: "The verdict says how many questions name you, for example “AI names you in 12 of 25 questions”, and which one to start with. Then four tiles:" },
        {
          t: "kv",
          rows: [
            ["Prompts tracked", "How many questions this report asks, and how many answers that produced."],
            ["Buying questions naming you", "Questions that ask for a recommendation without naming any brand. The real test."],
            ["Blind spots", "Prompts where no answer named you."],
            ["Average position", "Your usual place when answers rank brands. Lower is better."],
          ],
        },
        { t: "p", text: "In the table, each row shows the **Ranking** strip (brand logos in answer order), **Latest answer**, **Visibility**, **Avg. position**, **Runs** (one dot per scan: named or not) and **Sources**. Use the search box, or the **All**, **Not named** and **Named** switch." },
        { t: "p", text: "Pro tracks 25 questions. Growth tracks 50, shared by your brands. Press **Stop** on a row to free a place: later scans skip that question and its old answers stay. **Track** brings it back with the same history." },
      ],
    },
    {
      id: "open-a-prompt",
      title: "Open a prompt",
      blocks: [
        { t: "p", text: "Click a row to open its own page. It has four tabs:" },
        {
          t: "list",
          items: [
            "**Summary**: your visibility rate on this question, **Who this question favours**, **Your result, run by run**, and a **Next step**.",
            "**Answers**: every answer to this question. Open one to read it, with brands marked and pages listed. Use ← → to move between answers.",
            "**Sources**: **What kind of pages it reads** and **Pages it read**, with gaps marked.",
            "**Searches**: the web search the engine ran, plus **Predicted fan-out searches**. See [AI searches](/docs/fan-outs).",
          ],
        },
        { t: "figure", fragment: "rank", caption: "Sample only: brands ranked in answers for the fictional brand Acme Email, with change since the last scan." },
      ],
    },
    {
      id: "why-prompts-stay-fixed",
      title: "Why prompts stay fixed",
      blocks: [
        { t: "p", text: "After a site's first scan, its questions and market are locked. Every later scan, including weekly re-scans, asks exactly the same thing, so a change in the numbers is a change in the answers, not in the questions." },
        { t: "callout", tone: "warn", title: "Not available yet", text: "Adding, editing or archiving prompts after the first scan isn't in the app yet. Choose your questions with care during setup." },
      ],
    },
    {
      id: "common-questions",
      title: "Common questions",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Why does the brand question count less?", a: "A question that names your brand is easy to win. Buying questions are where buyers meet brands they don't know yet, so that tile leaves the brand question out." },
            { q: "What does a dot in Runs mean?", a: "One dot per scan, oldest to newest. Hover to see whether that scan named you and at what place." },
            { q: "What's a good first move on a blind spot?", a: "Open the prompt, read who the answers favour and which pages they read, then press **Write a page for this question** to write the page that answers it in [Content](/app/content)." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["overview", "sources", "fan-outs"],
};
