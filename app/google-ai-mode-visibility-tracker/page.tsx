import type { Metadata } from "next";
import Link from "next/link";
import EngineTracker from "@/components/site/pages/trackers/EngineTracker";
import { engineData } from "@/lib/engine-study";
import { PLAN_PRICING, getPlan } from "@/lib/plans";

const PATH = "/google-ai-mode-visibility-tracker";
const e = engineData("google_ai_mode");
const link = "text-accent underline underline-offset-4 hover:text-accent-hover";
const free = getPlan("free").questions;

export const metadata: Metadata = {
  title: "Google AI Mode Visibility Tracker: Are You Named?",
  description: `See if Google AI Mode names your brand, who it names instead and which sites it used. First check of up to ${free} questions free. Weekly from $${PLAN_PRICING.pro.monthly}.`,
  alternates: { canonical: PATH },
};

export default function AiModeTrackerPage() {
  return (
    <EngineTracker
      k="google_ai_mode"
      path={PATH}
      title="Google AI Mode visibility tracker"
      subtitle="Your Google ranking does not tell you if AI Mode names you. See your place in its answers, the brands it picks instead and the sites behind them. The first check is free."
      tracksTitle="What you see for every question."
      tracks={[
        ["Named or not", "Does the AI Mode answer include you?"],
        ["Your place", "Where you appear among the brands in the answer."],
        ["Who wins instead", "The competitors it names, and how often."],
        ["The sites behind it", "Each site it shows, with the title of the page."],
      ]}
      what={{
        title: "AI Mode is not the box above Google’s results.",
        sub: "That box is AI Overviews. AI Mode is its own tab, where the whole page is a conversation.",
        points: [
          ["It runs many searches", <>Google says AI Mode <a key="a" href="https://blog.google/products-and-platforms/products/search/google-search-ai-mode-update/" target="_blank" rel="noopener" className={link}>splits your question into smaller topics</a> and searches them all at once. So a page can be used for a question it was never written for.</>],
          ["It has its own sources", <>AI Mode and AI Overviews shared only 13.7% of their links in <a key="b" href="https://ahrefs.com/blog/ai-overviews-vs-ai-mode/" target="_blank" rel="noopener" className={link}>a study of 540,000 searches</a> by Ahrefs. Being in one does not put you in the other.</>],
          ["It likes lists", `${e.listShare}% of the links we saved were “best” or “top” pages. Zapier alone appeared in ${e.topSites[0].pct}%.`],
          ["It uses forums", `Reddit was linked in ${e.topSites[1].pct}% of the answers.`],
          ["You can be switched off", <>Search Console has a setting to <a key="c" href="https://support.google.com/webmasters/answer/16908024?hl=en" target="_blank" rel="noopener" className={link}>include or exclude your site</a> from Google’s AI features. “Include” is the default.</>],
        ],
      }}
      stepsTitle="How to be named more often."
      stepsSub="Google says normal SEO is still the base. The rest follows what AI Mode links to."
      steps={[
        ["Check the basics", "The page must be indexed by Google and allowed to show a snippet. Look at the Search Console setting above too."],
        ["Get on the lists it uses", <>See which “best” pages come back for your questions, and <Link key="a" href="/blog/get-on-the-pages-ai-cites" className={link}>ask to be added</Link>.</>],
        ["Write something only you can", "Google asks for first-hand knowledge. Your own test, your own numbers, a real customer’s case."],
        ["Look at Search Console", "It can show you the clicks and impressions you get from Google’s AI features. It does not show who was named instead of you."],
      ]}
      faq={[
        { q: "What is the difference between AI Mode and AI Overviews?", a: "AI Overviews is a short summary above the normal Google results. AI Mode is a separate tab where you chat with Google and the answer fills the page. Prominelle tracks AI Mode, not AI Overviews." },
        { q: "Can I track Google AI Mode for free?", a: `Your first Prominelle check is free, with no card, for up to ${free} questions. It covers AI Mode, ChatGPT and Gemini. For repeat checks, Pro is $${PLAN_PRICING.pro.monthly} a month.`, link: { href: "/pricing", label: "See pricing" } },
        { q: "Does Search Console show AI Mode data?", a: "Yes, it can show how your pages do in Google’s AI features. But it only knows your own site. It will not tell you which competitors were named, or that you were named without a link." },
        { q: "If I rank first on Google, will AI Mode name me?", a: "Not always. Good rankings help, because AI Mode uses Google’s own search. But it searches many related questions at once and often names brands from lists on other sites." },
        { q: "Do you show every source?", a: "We show each site and page title that Google gives us. AI Mode sometimes hides extra sources behind a “+1”, and we cannot always see those." },
      ]}
    />
  );
}
