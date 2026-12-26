import type { Metadata } from "next";
import HeadToHead from "@/components/compare/HeadToHead";
import { FACTS } from "@/lib/site-data";

const TITLE = "Prominelle vs LLMrefs";
const LLMREFS_PRICING = "https://llmrefs.com/pricing";
const LLMREFS_HOME = "https://llmrefs.com";
const LLMREFS_FEATURES = "https://llmrefs.com/ai-search-visibility";

export const metadata: Metadata = {
  title: "Prominelle vs LLMrefs: price, AI engines and fixes compared",
  description:
    "Compare Prominelle and LLMrefs for SaaS teams: price, free access, keywords vs buyer questions, AI engines covered and help with fixes. Checked December 2026.",
  alternates: { canonical: "/compare/llmrefs" },
};

export default function LLMrefsComparisonPage() {
  return (
    <HeadToHead
      path="/compare/llmrefs"
      title={TITLE}
      them="LLMrefs"
      updated="2026-12-26"
      intro="Pick Prominelle if you want to see the exact buyer questions AI answers about your category, then get a short list of fixes and check whether they worked. Pick LLMrefs if you want keyword-based tracking across many AI engines, unlimited projects and API access in one plan."
      checked={{
        note: "Prices and plan details checked December 26, 2026.",
        links: [
          { href: "/pricing", label: "Prominelle pricing" },
          { href: LLMREFS_PRICING, label: "LLMrefs pricing" },
          { href: LLMREFS_FEATURES, label: "LLMrefs features" },
        ],
      }}
      rows={[
        ["Price", `${FACTS.price}.`, "One \"All in One\" plan at $79/month, marked \"Limited time only\" on its pricing page."],
        ["Free first look", `${FACTS.priceDetail}.`, "7-day free trial. The site also offers a free account with no credit card."],
        ["How you set it up", "You pick the buyer questions. Prominelle suggests them from your website, and you can edit them.", "You add keywords. LLMrefs turns them into prompts and fan-out queries for you."],
        ["AI engines", "ChatGPT, Google AI Mode and Gemini, read from the real apps.", "ChatGPT, Google AI Overviews, AI Mode, Gemini, Perplexity, Claude, Grok, Copilot, Meta AI and DeepSeek, with no extra fee."],
        ["Volume", `25 buyer questions on Pro, 50 on Growth.`, "500 tracked prompts on the plan, unlimited projects and team members."],
        ["How often", "Every week on Pro, every day on Growth ($99 a month).", "Its pricing page lists weekly reports. Its features page says prompt sets run daily."],
        ["Help with fixes", "A ranked list of what to do next, drafted for you, with a before-and-after check on the same questions.", "Citation and source data, content gap insights and free AI SEO tools. CSV export and API."],
      ]}
      theyLead={[
        { title: "Many AI engines in one price.", text: "LLMrefs covers ten AI engines with no add-on fees. Prominelle reads three: ChatGPT, Google AI Mode and Gemini." },
        { title: "Scale for agencies and bigger teams.", text: "Unlimited projects and seats, 500 prompts, CSV export and API access in one plan." },
        { title: "Less setup.", text: "You add keywords and it generates the prompts. That suits SEO teams who already think in keywords." },
      ]}
      theyLeadSources={[
        { href: LLMREFS_PRICING, label: "LLMrefs plan" },
        { href: LLMREFS_HOME, label: "Engines and method (FAQ)" },
      ]}
      weDiffer={[
        { title: "Real buyer questions, not keywords.", text: "You see the exact question, the full answer, who it recommended and every page it read." },
        { title: "A lower monthly price.", text: "Pro is $29/month. LLMrefs lists $79/month." },
        { title: "Fixes with a receipt.", text: "Each weekly priority keeps the question, the cited page and the date you shipped, so later scans show whether the answer changed." },
      ]}
      choose={[
        "Decide if you think in keywords (SEO team) or in buyer questions (founder or product marketer).",
        "List the AI engines your buyers use. If you need Perplexity, Claude, Grok or Copilot, LLMrefs fits better.",
        "Decide if you need a large dataset or one clear list of fixes, then compare the price for that setup.",
      ]}
      related={[
        { href: "/compare/aiclicks", label: "Prominelle vs AIclicks" },
        { href: "/compare/profound", label: "Prominelle vs Profound" },
        { href: "/blog/peec-alternatives", label: "Peec AI alternatives" },
        { href: "/blog/check-if-chatgpt-recommends-your-saas", label: "How to check if ChatGPT recommends your SaaS" },
      ]}
    />
  );
}
