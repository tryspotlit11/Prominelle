import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "method",
  group: "reference",
  title: "How answers are made",
  lead: "Exactly how Spotlit produces and reads AI answers, and what that means for how you use the numbers.",
  icon: "method",
  updated: "2026-10-01",
  achieve: [
    "Know where every answer comes from.",
    "Know how mentions, positions and scores are worked out.",
    "Know the limits before you act on a number.",
  ],
  sections: [
    {
      id: "where-answers-come-from",
      title: "Where answers come from",
      blocks: [
        { t: "p", text: "Every answer is written by Spotlit's own AI model from a live web search, at the time of the scan. That is the same basic way AI assistants build answers: search first, then write from what they found." },
        {
          t: "callout",
          tone: "warn",
          title: "Not read from AI apps",
          text: "We do not read answers from ChatGPT, Perplexity, Claude, Gemini or Google AI Overviews. Real AI apps use their own search, models and settings, and can name different brands. Read our answers as a careful estimate of how an AI answer can look, not as a copy of any app.",
        },
      ],
    },
    {
      id: "one-question-step-by-step",
      title: "One question, step by step",
      blocks: [
        {
          t: "steps",
          items: [
            { title: "Search", body: "We run a live web search for the question, leaning to your chosen country, and keep up to 10 results. If a search comes back empty, we retry once, then search without the country lean." },
            { title: "Write", body: "A large language model (LLM) writes an answer from those results, in your chosen language." },
            { title: "Read", body: "We find each tracked brand's name in the answer, and its place when the answer lists brands. We record the pages the answer cited." },
            { title: "Classify sources", body: "Each cited site is sorted into a kind (review site, community, list, reference, other, yours or a rival's) and checked for your brand name." },
          ],
        },
        { t: "p", text: "A scan does this for each of your questions, plus the one about your brand. A few questions are asked several times in the same scan, and some in slightly different wording, to measure how much answers vary." },
      ],
    },
    {
      id: "how-numbers-are-worked-out",
      title: "How the numbers are worked out",
      blocks: [
        {
          t: "list",
          items: [
            "**Visibility rate**: answers that named you, divided by all answers in the range.",
            "**Share of voice**: your mentions, divided by all brand mentions in those answers.",
            "**Average position**: your mean place in the answers that ranked you.",
            "**Visibility score** (one scan, 0–100): points per buying question, then scaled so small gains near zero still show.",
          ],
        },
        {
          t: "table",
          head: ["Your place in an answer", "Points for the visibility score"],
          rows: [
            ["Named in places 1–3", "10"],
            ["Named in places 4–10", "6"],
            ["Named at place 11 or lower", "3"],
            ["Named, but not in a ranked list", "2"],
            ["Not named", "0"],
          ],
        },
        { t: "p", text: "The question about your brand by name is left out of the visibility score, because it is easy to win." },
      ],
    },
    {
      id: "market",
      title: "Country and language",
      blocks: [
        { t: "p", text: "Your market changes two things: the search leans to pages from your country, and the answer is written in your language. It is not a reading taken from inside that country, the way a person there would see it." },
      ],
    },
    {
      id: "limits",
      title: "Limits to keep in mind",
      blocks: [
        {
          t: "list",
          items: [
            "**Answers vary.** The same question can name different brands on different runs. We don't show a precise “AI rank”; read rates and trends.",
            "**Name matching is text matching.** An unusual spelling of a brand can be missed, and two similar names can be confused.",
            "**Fan-outs are predicted.** The searches on [AI searches](/docs/fan-outs) come from our AI model, not from any AI app.",
            "**A mention is not a visit.** We measure mentions and citations, not clicks, traffic or leads.",
            "**No proven levers.** Studies have not shown that llms.txt or structured data alone get a brand named more often.",
            "**Change is not cause.** [Fix results](/docs/fix-results) records what changed, not why.",
          ],
        },
      ],
    },
  ],
  seeAlso: ["core-concepts", "glossary", "faq"],
};
