import type { Metadata } from "next";
import HeadToHead from "@/components/compare/HeadToHead";
import { FACTS } from "@/lib/site-data";

const TITLE = "Prominelle vs AIclicks";
const AICLICKS_PRICING = "https://aiclicks.io/pricing";
const AICLICKS_HOME = "https://aiclicks.io";

export const metadata: Metadata = {
  title: "Prominelle vs AIclicks: price, AI engines and fixes compared",
  description:
    "Compare Prominelle and AIclicks for SaaS teams: price, free first look, AI engines covered, prompts per plan and help with fixes. Checked December 2026.",
  alternates: { canonical: "/compare/aiclicks" },
};

export default function AIclicksComparisonPage() {
  return (
    <HeadToHead
      path="/compare/aiclicks"
      title={TITLE}
      them="AIclicks"
      updated="2026-12-26"
      intro="Pick Prominelle if your buyers ask ChatGPT, Google AI Mode or Gemini and you want a free first scan, then a short list of fixes with before-and-after checks. Pick AIclicks if you need daily tracking across many AI engines, more prompts and built-in content writing."
      checked={{
        note: "Prices and plan details checked December 26, 2026.",
        links: [
          { href: "/pricing", label: "Prominelle pricing" },
          { href: AICLICKS_PRICING, label: "AIclicks pricing" },
          { href: AICLICKS_HOME, label: "AIclicks FAQ" },
        ],
      }}
      rows={[
        ["Starting price", `${FACTS.price}.`, "Starter $59/month. Pro $189/month, Business $499/month, Enterprise custom. Yearly billing lists up to 29% off."],
        ["Free first look", `${FACTS.priceDetail}.`, "3-day free trial on every plan. A card is needed to start it."],
        ["AI engines", "ChatGPT, Google AI Mode and Gemini, read from the real apps.", "10+ platforms listed, including ChatGPT, Perplexity, Gemini, Google AI Overviews and AI Mode. Starter tracks 3 you choose, Pro 4, Business 6."],
        ["Questions tracked", `25 buyer questions on Pro, 50 on Growth.`, "Starter 30 tracked prompts, Pro 150, Business 300. Starter covers one website and one country per project."],
        ["How often", "Every week on Pro, every day on Growth ($99 a month).", "Daily."],
        ["Help with fixes", "A ranked list of what to do next, drafted for you, with a before-and-after check on the same questions once a change is live.", "Recommendations for content, sources and Reddit threads, plus 5 AI-optimized articles a month on Starter (15 on Pro)."],
        ["Integrations", "Export drafts to your own website or CMS.", "CMS on all plans. GA4, API and MCP from Pro."],
      ]}
      theyLead={[
        { title: "More AI engines.", text: "AIclicks lists 10+ platforms in one dashboard. Prominelle reads ChatGPT, Google AI Mode and Gemini, so choose AIclicks if your buyers also use Perplexity, Claude or Copilot." },
        { title: "Daily data and more prompts.", text: "Even Starter tracks 30 prompts daily. Pro and Business scale to 150 and 300 prompts with unlimited countries." },
        { title: "Content and integrations built in.", text: "Monthly AI-optimized articles, an agent, and GA4, API and MCP connections on higher plans." },
      ]}
      theyLeadSources={[
        { href: AICLICKS_PRICING, label: "AIclicks plans" },
        { href: AICLICKS_HOME, label: "Engines and daily updates (FAQ)" },
      ]}
      weDiffer={[
        { title: "Free scan without a card.", text: "See which competitors AI recommends for your buyer questions, and which pages it read, before you pay anything." },
        { title: "A lower monthly price.", text: "Pro is $29/month. AIclicks Starter is $59/month." },
        { title: "Fixes with a receipt.", text: "Each weekly priority keeps the question, the cited page and the date you shipped. Later scans show whether the answer changed." },
      ]}
      choose={[
        "Write down 10 to 25 questions your buyers ask AI, for example \"best CRM for small SaaS teams\".",
        "Decide which AI engines and countries your buyers really use. If you need Perplexity, Claude or Copilot, AIclicks fits better.",
        "Decide whether you need daily numbers or one clear list of fixes. Compare prices for that exact setup.",
      ]}
      related={[
        { href: "/compare/llmrefs", label: "Prominelle vs LLMrefs" },
        { href: "/compare/profound", label: "Prominelle vs Profound" },
        { href: "/blog/peec-alternatives", label: "Peec AI alternatives" },
        { href: "/blog/otterly-ai-alternatives", label: "OtterlyAI alternatives" },
      ]}
    />
  );
}
