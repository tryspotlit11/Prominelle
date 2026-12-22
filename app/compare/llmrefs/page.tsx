import type { Metadata } from "next";
import HeadToHead from "@/components/compare/HeadToHead";
import { FACTS } from "@/lib/site-data";

const TITLE = "Spotlit vs LLMrefs";
const LLMREFS_PRICING = "https://llmrefs.com/pricing";
const LLMREFS_HOME = "https://llmrefs.com";
const LLMREFS_FEATURES = "https://llmrefs.com/ai-search-visibility";

export const metadata: Metadata = {
  title: "Spotlit vs LLMrefs: price, AI engines and fixes compared",
  description:
    "Compare Spotlit and LLMrefs for SaaS teams: price, free access, keywords vs buyer questions, AI engines covered and help with fixes. Checked December 2026.",
  alternates: { canonical: "/compare/llmrefs" },
};

export default function LLMrefsComparisonPage() {
  return (
    <HeadToHead
      title={TITLE}
      them="LLMrefs"
      updated="2026-12-16"
      intro="Pick Spotlit if you want to see the exact buyer questions ChatGPT answers about your category, then get a short weekly list of fixes and check whether they worked. Pick LLMrefs if you want keyword-based tracking across many AI engines, unlimited projects and API access in one plan."
      checked={{
        note: "Prices and plan details checked December 16, 2026.",
        links: [
          { href: "/pricing", label: "Spotlit pricing" },
          { href: LLMREFS_PRICING, label: "LLMrefs pricing" },
          { href: LLMREFS_FEATURES, label: "LLMrefs features" },
        ],
      }}
      rows={[
        ["Price", `${FACTS.price}.`, "One \"All in One\" plan at $79/month, marked \"Limited time only\" on its pricing page."],
        ["Free first look", `${FACTS.priceDetail}.`, "7-day free trial. The site also offers a free account with no credit card."],
        ["How you set it up", "You pick the buyer questions. Spotlit suggests them from your website, and you can edit them.", "You add keywords. LLMrefs turns them into prompts and fan-out queries for you."],
        ["AI engines", "ChatGPT, read from the real ChatGPT app.", "ChatGPT, Google AI Overviews, AI Mode, Gemini, Perplexity, Claude, Grok, Copilot, Meta AI and DeepSeek, with no extra fee."],
        ["Volume", `${FACTS.questionsPerScan} per scan.`, "500 tracked prompts on the plan, unlimited projects and team members."],
        ["How often", "Weekly on Pro.", "Its pricing page lists weekly reports. Its features page says prompt sets run daily."],
        ["Help with fixes", "Up to three priorities a week, drafted for you, with a before-and-after check on the same questions.", "Citation and source data, content gap insights and free AI SEO tools. CSV export and API."],
      ]}
      theyLead={[
        { title: "Many AI engines in one price.", text: "LLMrefs covers ten AI engines with no add-on fees. Spotlit reads three: ChatGPT, Google AI Mode and Gemini." },
        { title: "Scale for agencies and bigger teams.", text: "Unlimited projects and seats, 500 prompts, CSV export and API access in one plan." },
        { title: "Less setup.", text: "You add keywords and it generates the prompts. That suits SEO teams who already think in keywords." },
      ]}
      theyLeadSources={[
        { href: LLMREFS_PRICING, label: "LLMrefs plan" },
        { href: LLMREFS_HOME, label: "Engines and method (FAQ)" },
      ]}
      weDiffer={[
        { title: "Real buyer questions, not keywords.", text: "You see the exact question, ChatGPT's full answer, who it recommended and every page it read." },
        { title: "A lower monthly price.", text: "Pro is $29/month, with a $19 founding price for the first 100 customers. LLMrefs lists $79/month." },
        { title: "Fixes with a receipt.", text: "Each weekly priority keeps the question, the cited page and the date you shipped, so later scans show whether the answer changed." },
      ]}
      choose={[
        "Decide if you think in keywords (SEO team) or in buyer questions (founder or product marketer).",
        "List the AI engines your buyers use. If it is more than ChatGPT, a multi-engine tracker fits better.",
        "Decide if you need a large dataset or one clear fix a week, then compare the price for that setup.",
      ]}
      related={[
        { href: "/compare/aiclicks", label: "Spotlit vs AIclicks" },
        { href: "/compare/profound", label: "Spotlit vs Profound" },
        { href: "/blog/peec-alternatives", label: "Peec AI alternatives" },
        { href: "/blog/check-if-chatgpt-recommends-your-saas", label: "How to check if ChatGPT recommends your SaaS" },
      ]}
    />
  );
}
