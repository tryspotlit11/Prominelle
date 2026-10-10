import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "competitors",
  group: "visibility",
  title: "Competitors",
  lead: "Competitors shows which brands AI recommends in your category, and in which answers they beat you.",
  icon: "compare",
  updated: "2026-10-01",
  appPath: "/app/competitors",
  achieve: [
    "See your place among every brand the answers named.",
    "Find the prompts where a rival is named and you are not.",
    "Understand brands marked “Found in answers”.",
  ],
  sections: [
    {
      id: "who-counts",
      title: "Who counts as a competitor",
      blocks: [
        { t: "p", text: "Two groups. First, the up to 5 competitors you confirmed during setup. Second, any other brand the answers ranked in a list at least twice, up to 15 of them. Those carry a **Found in answers** tag." },
        { t: "p", text: "We add them because the brands that really beat you are not always the ones you picked. A ranking of only your chosen rivals could flatter you." },
        { t: "callout", tone: "warn", title: "Not available yet", text: "Managing your competitor list after setup (adding, removing, or merging spellings) isn't in the app yet." },
      ],
    },
    {
      id: "headline-numbers",
      title: "The headline numbers",
      blocks: [
        {
          t: "kv",
          rows: [
            ["Your rank", "Your place among every brand named, by how many answers named each."],
            ["Category leader", "The brand AI names most often for these questions."],
            ["Your share of voice", "Of every brand mention in these answers, the share that was you."],
            ["Answers to win", "Prompts where the latest answer named a competitor but not you."],
          ],
        },
      ],
    },
    {
      id: "comparison-and-charts",
      title: "The comparison and charts",
      blocks: [
        {
          t: "list",
          items: [
            "**Comparison**: every brand, with you pinned on top. Columns: **Visibility**, **Share of voice**, **Avg. position**, **Citation share** (how much of all citations went to that brand's own website), **Strongest topic** and **Wins most on**. Changes compare the latest scan with the one before.",
            "**Share of voice**: one bar showing how brand mentions split between brands.",
            "**Visibility by question type**: which kinds of question each brand owns.",
            "**Visibility map**: each brand placed by how often AI names it (across) and how often it lands in the top 3 when named (up).",
            "**Prompt by prompt**: the latest answer to each prompt and the place it gave each brand. A dash means not named. **Named** means mentioned outside the ranked list. **Missing** marks where you're absent.",
          ],
        },
        { t: "figure", fragment: "rank", caption: "Sample only: a competitor ranking for the fictional brand Acme Email, with change since the last scan." },
      ],
    },
    {
      id: "visibility-map",
      title: "Reading the visibility map",
      blocks: [
        {
          t: "table",
          head: ["Area", "What it means"],
          rows: [
            ["Leader", "Named often, and usually near the top."],
            ["Seen, not chosen", "Named often, but rarely in the top 3."],
            ["Niche", "Named less often, but near the top when it is."],
            ["Invisible", "Rarely named, and rarely near the top."],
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
            { q: "Why is a brand I've never heard of ranked above me?", a: "The answers ranked it in at least two lists. Open the prompts it wins on to see why, and which pages the answers read." },
            { q: "Why is my rank different here and in Scan history?", a: "Here the rank uses every answer in the date range and includes brands found in answers. Scan history shows each scan on its own. Both count answers that named each brand." },
            { q: "Is a #1 place a guaranteed recommendation?", a: "No. Places change from run to run. Read them as a tendency across many answers, not a fixed rank." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["overview", "prompts", "sources"],
};
