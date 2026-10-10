import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "faq",
  group: "reference",
  title: "FAQ",
  lead: "Short answers to the questions people ask most about Spotlit.",
  icon: "guide",
  updated: "2026-10-01",
  achieve: [
    "Get quick answers about data, results and cost.",
    "Find the right page for more detail.",
  ],
  sections: [
    {
      id: "the-data",
      title: "The data",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Is this what ChatGPT says about my brand?", a: "No. Answers come from Spotlit's own AI model with live web search. We don't read ChatGPT, Perplexity, Claude, Gemini or Google AI Overviews. See [How answers are made](/docs/method)." },
            { q: "Why does ChatGPT show me something different?", a: "Each AI app uses its own search, model and settings, and answers change from run to run. Our numbers show a careful estimate and a trend, not a copy of any app." },
            { q: "What is my exact AI rank?", a: "There isn't a stable one. Places move between runs, so we show rates and average positions across many answers instead." },
            { q: "Are the fan-out searches real?", a: "They are predicted by our AI model and marked **Predicted**. We can't see the searches any AI app runs." },
          ],
        },
      ],
    },
    {
      id: "results",
      title: "Results",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Why did my numbers change when I did nothing?", a: "Answers vary, other sites change, and rivals act too. Look at the trend over several scans." },
            { q: "Does being named mean I'll get traffic?", a: "Not necessarily. A mention, a citation, a visit and a lead are different things. Spotlit measures mentions and citations only." },
            { q: "Will llms.txt or schema get me into AI answers?", a: "Studies haven't shown that either one, on its own, gets a brand named more often. Getting onto the sites AI already cites is usually stronger. See [Sources](/docs/sources)." },
            { q: "Can Spotlit prove my fix worked?", a: "It records what changed before and after, and whether the change is outside normal variation. It doesn't claim what caused it. See [Fix results](/docs/fix-results)." },
          ],
        },
      ],
    },
    {
      id: "setup-and-use",
      title: "Setup and use",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Can I change my questions after the first scan?", a: "Not yet. Questions and market lock after a site's first scan so later scans compare fairly." },
            { q: "Can I track a client's brand?", a: "Yes. Pick **A client** during setup. See [Brands, agencies and clients](/docs/brands)." },
            { q: "How often is my brand re-checked?", a: "About once a week when tracking is on. See [Tracking](/docs/tracking)." },
            { q: "Can I use any tools without an account?", a: "Yes. The [free tools](/tools) run without sign-up." },
          ],
        },
      ],
    },
    {
      id: "cost-and-account",
      title: "Cost and account",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "What does it cost?", a: "Nothing today. Spotlit is free while we build it: free account, no card, fair use of 20 scans a month. See [Account, plan and data](/docs/account)." },
            { q: "What happens to my data if I delete my account?", a: "Your sign-in is removed. Saved scans stay in our database but are no longer linked to any account. See the [Privacy policy](/privacy)." },
            { q: "How do I get help?", a: "Use the [contact page](/contact)." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["method", "glossary", "quick-start"],
};
