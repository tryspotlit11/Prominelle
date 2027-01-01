import type { Metadata } from "next";
import FeaturePage from "@/components/site/pages/product/FeaturePage";
import { getPlan } from "@/lib/plans";

export const metadata: Metadata = {
  title: "AI Content Writer for ChatGPT, AI Mode and Gemini Answers",
  description:
    "Write pages for the questions where AI skips you. Real facts with sources, a score against the pages AI cites, and one click to send the draft to your site.",
  alternates: { canonical: "/product/content" },
};

const PRO = getPlan("pro").contentPerMonth;
const GROWTH = getPlan("growth").contentPerMonth;

/* Content: plan, write, check, send to the site.
   Layout: components/site/pages/product/FeaturePage.tsx. */
export default function ContentPage() {
  return (
    <FeaturePage
      path="/product/content"
      name="Content"
      title="Write pages AI can use"
      subtitle="Prominelle finds the questions where AI skips you, writes the page that answers them, and sends the draft to your site."
      hero="editor"
      closingTitle="Find the page you are missing."
      what={{
        title: "What is GEO content?",
        text: [
          "GEO means generative engine optimization: making pages that AI can find, understand and quote. A good page answers one buyer question early, uses real facts, and is fair about rivals.",
          "Prominelle writes to that pattern. It reads the pages AI cites for your question first, so the draft starts from real sources, not from guesses.",
        ],
        facts: [
          ["Page types", "Comparisons, alternatives, guides and answers"],
          ["Articles", `${PRO} a month on Pro, ${GROWTH} on Growth`],
          ["Sent to", "WordPress, Webflow, Shopify and seven more"],
          ["Published by", "You. It arrives as a draft"],
        ],
      }}
      featuresTitle="From a lost question to a page on your site"
      features={[
        {
          id: "plan",
          nav: "Content plan",
          size: "full",
          shot: "card-plan",
          title: "A plan made from lost questions",
          text: "Questions where AI does not name you, grouped by topic. Do them from top to bottom.",
          points: ["No keyword research needed", "See how many answers each group could win", "Or write about anything you like"],
        },
        {
          id: "facts",
          nav: "Real facts",
          size: "half",
          shot: "card-facts",
          title: "Facts with a source",
          text: "We pull facts from the pages AI cites and show where each one came from. Add the ones you want.",
        },
        {
          id: "score",
          nav: "Content score",
          size: "half",
          shot: "card-score",
          title: "A score you can beat",
          text: "See how your page compares with the pages AI already uses for the same question.",
        },
        {
          id: "editor",
          nav: "Editor",
          size: "full",
          shot: "editor",
          title: "Edit it like a document",
          text: "Change any line, add your own pictures, or ask AI to rewrite a part. The facts and the score stay beside you.",
          points: ["Tables, links and images", "Select any sentence and let AI improve it", "Your words always win"],
        },
        {
          id: "improve",
          nav: "Improve a page",
          size: "half",
          title: "Improve a page you have",
          text: "Already have a page on the topic? Get a list of exact edits instead of a new article.",
          points: ["The old text next to the new text", "Why each change helps", "Accept one, or all"],
        },
        {
          id: "channels",
          nav: "More formats",
          size: "half",
          title: "One question, more places",
          text: "AI reads more than websites. Turn the same question into content for the places it looks.",
          points: ["YouTube video and Shorts scripts", "LinkedIn article and post, X thread", "A Reddit reply to rewrite in your words"],
        },
        {
          id: "publish",
          nav: "Publish",
          size: "full",
          shot: "card-connect",
          title: "Send it to your site in one click",
          text: "Connect your site once. Every finished page arrives there as a draft, ready for your last look.",
          points: ["Most sites take about a minute to connect", "Zapier, Make and n8n through a webhook", "WordPress can publish directly, if you turn it on"],
        },
      ]}
      also={[
        ["Starts tracking", "When the page is live, we watch if AI starts to name you on that question."],
        ["Your facts first", "It uses the facts you confirmed, so prices and plans are right."],
        ["Copy and export", "No connection? Copy the page and paste it anywhere."],
      ]}
      faq={[
        {
          q: "Will a page written by AI rank or get cited?",
          a: "No one can promise it. Pages that answer a real question with real facts have a better chance. Read the draft, add what only you know, and publish it when you are happy with it.",
        },
        {
          q: "Does Prominelle publish on its own?",
          a: "No. Pages arrive on your site as drafts. On WordPress you can turn on publishing from Prominelle, and you still approve each page.",
        },
        {
          q: "Where can I send a page?",
          a: "WordPress, WordPress.com, Webflow, Framer, Wix, Ghost, Shopify, Next.js, GitHub and Notion. A webhook covers Zapier, Make and n8n.",
        },
        {
          q: "Can it work with my own facts?",
          a: "Yes. Confirm your price, plans and features once, and every draft uses them.",
        },
      ]}
    />
  );
}
