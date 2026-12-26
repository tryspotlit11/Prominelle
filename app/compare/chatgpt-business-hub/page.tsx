import type { Metadata } from "next";
import HeadToHead from "@/components/compare/HeadToHead";
import { FACTS } from "@/lib/site-data";

const OPENAI_PAGE = "https://openai.com/business/businesses-in-chatgpt/";
const FOUNDATION = "https://foundationinc.co/lab/vol-318";

export const metadata: Metadata = {
  title: "ChatGPT Business Hub vs Prominelle: what Business Hub does not show",
  description:
    "Business Hub shows how often ChatGPT mentions you. Prominelle shows which buyer questions you lose, who is named instead and what to fix. Use both.",
  alternates: { canonical: "/compare/chatgpt-business-hub" },
};

export default function BusinessHubComparisonPage() {
  return (
    <HeadToHead
      path="/compare/chatgpt-business-hub"
      title="ChatGPT Business Hub vs Prominelle"
      them="Business Hub"
      updated="2026-12-16"
      intro="Claim your business in ChatGPT's Business Hub: it is OpenAI's own way to keep your details correct and see how often you are mentioned. Use Prominelle next to it to see which buyer questions you are missing from, who ChatGPT recommends instead, which pages it read, and what to fix first."
      checked={{
        note: "Checked December 16, 2026. Facts marked \"reported\" come from a third-party review, not from OpenAI.",
        links: [
          { href: OPENAI_PAGE, label: "OpenAI: Businesses in ChatGPT" },
          { href: FOUNDATION, label: "Foundation review of Business Hub" },
          { href: "/pricing", label: "Prominelle pricing" },
        ],
      }}
      rows={[
        ["Made by", "Prominelle, an independent tool.", "OpenAI, inside ChatGPT."],
        ["Cost", `${FACTS.price}. ${FACTS.priceDetail}.`, "OpenAI's page does not list a price. Reported as a free beta."],
        ["What you see", "Each buyer question, ChatGPT's full answer, which brands it named and in what order.", "How often your business is mentioned, and the discovery topics (conversation themes) where it appears."],
        ["The exact questions", "Yes. You choose and edit the questions you track.", "No. Reported: topics do not show the prompts people typed."],
        ["Competitors", "Yes. Who ChatGPT recommends instead of you, per question.", "Not shown, as reported."],
        ["Sources", "Every page ChatGPT read for each answer.", "Reported: a mention counts when ChatGPT references your own website. Mentions on G2 or Reddit are not shown."],
        ["Fix your details", "No. Prominelle can't edit what ChatGPT knows. It drafts pages and fixes for you to publish.", "Yes. Claim and verify your business, update its information, and add product feeds if you are a retailer."],
        ["What to do next", "A ranked list of what to do next, with a before-and-after check on the same questions.", "Not covered. OpenAI says claiming does not guarantee higher placement."],
      ]}
      theyLead={[
        { title: "It comes from ChatGPT itself.", text: "Mention counts come from OpenAI's own data, not from sample questions." },
        { title: "You can correct your business details.", text: "After you verify, you can update your information, and eligible businesses can create a Business Agent that answers with your product and policy information." },
        { title: "A blue check.", text: "Claimed profiles show a blue check in ChatGPT." },
      ]}
      theyLeadSources={[{ href: OPENAI_PAGE, label: "OpenAI: Businesses in ChatGPT" }]}
      weDiffer={[
        { title: "The questions you lose.", text: "Business Hub tells you how often you are mentioned. Prominelle shows the buyer questions where you are missing, so you know where the gap is." },
        { title: "Who wins instead, and why.", text: "For each question you see the competitors ChatGPT recommends and the pages it used to decide." },
        { title: "What to fix, and proof it worked.", text: "Each week you get up to three drafted fixes. Later scans of the same questions show whether the answer changed." },
      ]}
      choose={[
        "Claim your business in Business Hub first. It is from OpenAI and keeps your details right.",
        "Run a free Prominelle scan on 10 to 25 questions your buyers ask, to see where you are missing and who is named instead.",
        "Fix one gap a week and recheck the same questions. Watch Business Hub mentions over the same weeks.",
      ]}
      related={[
        { href: "/blog/check-if-chatgpt-recommends-your-saas", label: "How to check if ChatGPT recommends your SaaS" },
        { href: "/blog/mentions-vs-citations", label: "Mentions vs citations" },
        { href: "/compare/aiclicks", label: "Prominelle vs AIclicks" },
        { href: "/compare/llmrefs", label: "Prominelle vs LLMrefs" },
      ]}
    />
  );
}
