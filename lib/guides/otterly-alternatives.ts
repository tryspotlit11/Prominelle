import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, orderNote, tool, toolSources } from "./tools";

export const guide: Guide = {
  slug: "otterly-ai-alternatives",
  title: "8 OtterlyAI alternatives for SaaS teams in 2026",
  seoTitle: "8 OtterlyAI alternatives (prices checked Dec 2026)",
  description: "OtterlyAI is $29 a month, then $189. Compare 8 OtterlyAI alternatives by questions, AI engines and help with fixes, with current prices and real screenshots.",
  excerpt: "Most people outgrow OtterlyAI Lite for one of two reasons: 20 questions are not enough, or they want help with the work. The next plan is $189. These eight tools sit in between, or do another job.",
  category: "Alternatives",
  cover: "sources",
  published: "2026-12-14",
  updated: "2026-12-31",
  author: AUTHOR,
  basis: `Prices and limits come from each tool's own page, read again on ${CHECKED}. We did not test every product by hand, so there are no scores. Prominelle, one of the eight, is ours.`,
  verdict: [
    { label: "Pay as you go", text: "**ZipTie**: 50 daily questions on three engines for $42.75." },
    { label: "Between $29 and $189", text: "**SE Visible** ($89, 75 questions) or **Geoptie** ($99, 100 questions)." },
    { label: "Same price, other job", text: "**Prominelle** ($29, ours): 25 questions weekly, with a ranked list and drafts." },
    { label: "For a marketing team", text: "**Peec AI** ($95): deeper analysis, unlimited users." },
    { label: "Stay with Otterly if", text: "About 20 daily questions cover you. At $29 with daily checks, Lite is very good value." },
  ],
  sections: [
    {
      id: "why-switch",
      title: "What OtterlyAI gives you, and where it stops",
      blocks: [
        shot("otterly-pricing", "OtterlyAI pricing with Lite at 29 dollars, Standard at 189 dollars and Premium at 489 dollars a month", "OtterlyAI's plans on December 30, 2026."),
        { t: "p", text: "Otterly now sells credits. Lite has 2,000 a month. With three basic engines that is about 20 questions a day, and 16 with four, by [its own help page](https://help.otterly.ai/amount-searchprompts). Claude and DeepSeek use three credits per check, Grok eight." },
        { t: "table", head: ["You hit this limit", "What Otterly offers next"], rows: [
          ["More than about 20 questions", "Standard, $189 a month"],
          ["API or MCP", "Standard, $189 a month"],
          ["More than 3 recommendations a week", "Standard, $189 a month"],
          ["The same question in a second country", "Counts again, so your 20 become 10"],
        ] },
        { t: "p", text: "The jump from $29 to $189 is the real reason this page exists. If you need a little more, you pay six times as much." },
      ],
    },
    {
      id: "comparison",
      title: "OtterlyAI alternatives compared",
      blocks: [
        { t: "table", head: ["Tool", "Starts at", "Questions", "AI engines at that price", "Checks"], rows: [
          ["OtterlyAI", "$29", "About 20", "Any 3 basic engines of 12", "Daily"],
          ["[ZipTie](#tool-ziptie)", "From about $26", "You choose", "Up to 7", "You choose"],
          ["[SE Visible](#tool-se-visible)", "$89", "75", "5 in the plan", "Daily"],
          ["[Geoptie](#tool-geoptie)", "$49", "15", "Any 4 of 10", "Daily"],
          ["[Prominelle](#tool-prominelle)", "$29", "25", "ChatGPT, AI Mode, Gemini", "Weekly"],
          ["[HubSpot AEO](#tool-hubspot-aeo)", "$50", "25", "6", "Not stated"],
          ["[AIclicks](#tool-aiclicks)", "$59", "30", "Any 3", "Daily"],
          ["[Peec AI](#tool-peec-ai)", "$95", "50", "Any 3", "Daily"],
          ["[Searchable](#tool-searchable)", "$125", "100", "3 included", "Not stated for Pro"],
        ] },
      ],
    },
    {
      id: "tools",
      title: "The 8 OtterlyAI alternatives",
      blocks: [
        orderNote("Tools that fill the gap between $29 and $189 first, then the ones that do another job."),
        tool("ziptie", {
          bestFor: "outgrowing Lite without paying for Standard",
          body: [
            "You add questions, engines and checks one step at a time, and the bill grows slowly. Its Professional preset goes much higher, but nothing forces you there.",
          ],
          pros: ["No jump between plans", "7 engines", "Unlimited seats and projects"],
          cons: ["No Claude or Grok", "API, MCP and writing are add-ons"],
        }),
        tool("sevisible", {
          bestFor: "a bigger question list with a fixed price",
          body: [
            "Almost four times the questions of Lite, on five engines, with no credits. API and MCP are included, which Otterly keeps for the $189 plan.",
          ],
          pros: ["75 daily questions", "Engines do not reduce your limit", "Unlimited seats"],
          cons: ["$89 needs to earn its place", "One location per project on Basic"],
        }),
        tool("geoptie", {
          bestFor: "teams with several brands",
          body: [
            "Starter has fewer questions than Otterly Lite. The interesting plan is Professional: 100 questions, 10 brands, API and MCP for $99. That is about half of Otterly Standard.",
          ],
          pros: ["API and MCP at $99", "10 brands", "Claude at no extra cost"],
          cons: ["Starter is small", "Four engines per brand at a time"],
        }),
        tool("prominelle", {
          bestFor: "people who have the numbers and still do not know what to do",
          body: [
            "The price is the same, so the choice is clear. Otterly spends it on daily checks. Prominelle checks weekly and spends the rest on the work: a ranked list, a draft for each item, and a check of the same questions after you publish.",
            "Read the direct comparison: [Prominelle vs OtterlyAI](/compare/otterly).",
          ],
          pros: ["Ranked fixes with drafts at $29", "5 articles a month", "Growth ($99) fills the gap before $189"],
          cons: ["Weekly on Pro, not daily", "Three engines, no Perplexity or Claude", "One seat on Pro"],
        }),
        tool("hubspot", {
          bestFor: "simple tracking on six engines",
          body: [
            "Twenty-five prompts on six engines, Claude included, for $50. In Otterly, Claude would use up your Lite credits quickly. The recommendations are clear, and HubSpot users get even more from it.",
          ],
          pros: ["No credits to count", "Six engines", "Trial without a card"],
          cons: ["Three engines in public beta", "Writing tools need Marketing Hub"],
        }),
        tool("aiclicks", {
          bestFor: "adding content to tracking",
          body: [
            "A little more tracking than Lite (30 questions) plus five AI-written articles a month and source suggestions.",
          ],
          pros: ["Articles included", "Daily checks", "Clear next steps"],
          cons: ["Only a 3-day trial", "One country on Starter"],
        }),
        tool("peec", {
          bestFor: "marketing teams that want more depth",
          body: [
            "Peec and Otterly are the two tools AI apps name most in this category. Peec is the deeper one: it shows the claims AI makes, where they came from, and what to do by type of source.",
          ],
          pros: ["Claim checking", "MCP on every plan", "Unlimited users"],
          cons: ["Three times the price of Lite", "Three engines at a time"],
        }),
        tool("searchable", {
          bestFor: "teams that publish a lot",
          body: [
            "Not really a tracker with extras but a content studio with tracking: 20 articles, 200 audits and an AI agent. It still costs less than Otterly Standard.",
          ],
          pros: ["Writing and audits included", "100 questions", "API and MCP"],
          cons: ["AI Mode and Gemini cost extra", "Too much for a small site"],
        }),
      ],
    },
    {
      id: "between",
      title: "What to buy between $29 and $189",
      blocks: [
        { t: "p", text: "Say you need 50 daily questions on three engines. This is what it costs:" },
        { t: "table", head: ["Tool and plan", "A month", "What else you get"], rows: [
          ["ZipTie, 50 daily on 3 engines", "$42.75", "Page audit, action queue"],
          ["SE Visible Basic", "$89", "25 questions to spare, 5 engines, API"],
          ["Peec AI Starter", "$95", "Claim checking, unlimited users"],
          ["Prominelle Growth", "$99", "Drafted fixes, 15 articles, 3 brands"],
          ["Geoptie Professional", "$99", "50 questions to spare, 10 brands"],
          ["OtterlyAI Standard", "$189", "About 160 questions, API, MCP"],
        ] },
        { t: "p", text: "For numbers alone, ZipTie wins. If you know you will need 150 questions soon, Otterly Standard is good value. We suggest our own Growth plan only if the drafts are what you are missing." },
      ],
    },
    {
      id: "move",
      title: "How to move without losing your trend",
      blocks: [
        { t: "list", ordered: true, items: [
          "Export your questions and keep every word the same.",
          "Save your last report: coverage, position and top sources.",
          "Run both tools for two weeks on the same questions and engines.",
          "Write down the difference between them. That is your new starting line.",
          "Cancel after you have done one real fix with the new tool.",
        ] },
        { t: "callout", tone: "tip", title: "Compare for free", text: "[Run a Prominelle scan](/scan) on your own site and put it next to your Otterly report. No card needed." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "What is the best OtterlyAI alternative for a small SaaS?", a: "Prominelle if you want drafted fixes for the same $29. ZipTie if you want more tracking for little money. We make Prominelle, so try both free offers." },
          { q: "Is there a free OtterlyAI alternative?", a: "Not for ongoing tracking in this list. Prominelle gives you one full free scan, and ZipTie and HubSpot AEO have trials without a card." },
          { q: "How many questions does OtterlyAI Lite track?", a: "About 20 a day with three basic engines and one country, or 16 with four engines. Engines like Claude and Grok use more credits." },
          { q: "OtterlyAI or Peec AI?", a: "Otterly for a low price and a short list. Peec for a team that needs analysis. See the [three-way comparison with Profound](/blog/peec-vs-otterly-vs-profound)." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("otterly", "prominelle", "ziptie", "geoptie", "hubspot", "aiclicks", "sevisible", "peec", "searchable"),
    { label: "OtterlyAI: how many prompts your credits cover", href: "https://help.otterly.ai/amount-searchprompts", note: "dated December 22, 2026" },
    { label: "ZipTie homepage", href: "https://ziptie.ai/", note: `cost example, read ${CHECKED}` },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["peec-alternatives", "peec-vs-otterly-vs-profound", "ai-visibility-tool-pricing"],
};
