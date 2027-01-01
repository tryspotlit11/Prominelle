import type { Metadata } from "next";
import Link from "next/link";
import EngineTracker from "@/components/site/pages/trackers/EngineTracker";
import { engineData } from "@/lib/engine-study";
import { PLAN_PRICING, getPlan } from "@/lib/plans";

const PATH = "/gemini-visibility-tracker";
const e = engineData("gemini");
const link = "text-accent underline underline-offset-4 hover:text-accent-hover";
const free = getPlan("free").questions;

export const metadata: Metadata = {
  title: "Gemini Visibility Tracker: See If Gemini Names You",
  description: `Check if Google Gemini recommends your brand, who it names instead and which pages it used. First check of up to ${free} questions free. Weekly from $${PLAN_PRICING.pro.monthly}.`,
  alternates: { canonical: PATH },
};

export default function GeminiTrackerPage() {
  return (
    <EngineTracker
      k="gemini"
      path={PATH}
      title="Gemini visibility tracker"
      subtitle="See if Google Gemini names your brand when buyers ask what to choose, who it names instead, and the exact pages it used. The first check is free."
      tracksTitle="What you see for every question."
      tracks={[
        ["Named or not", "Does Gemini’s answer include you?"],
        ["Your place", "Where you appear among the brands in the answer."],
        ["Who wins instead", "The competitors it names, and how often."],
        ["The exact pages", "Gemini gives full page addresses, so you can open the very article it used."],
      ]}
      what={{
        title: "Gemini picks new sources almost every time.",
        sub: `Ask it the same question twice and only ${e.sameSites}% of the websites stay the same. The tools it names are steadier, at ${e.sameTools}%.`,
        points: [
          ["It likes Reddit", <>Reddit was linked in {e.topSites[0].pct}% of the answers we saved. Across all topics, <a key="a" href="https://ahrefs.com/blog/most-cited-domains-gemini/" target="_blank" rel="noopener" className={link}>Ahrefs</a> also found Reddit to be its most cited site.</>],
          ["It reads lists", `${e.listShare}% of its links went to “best” or “top” pages.`],
          ["It sometimes shows no sources", <>Google says a Sources button appears <a key="b" href="https://support.google.com/gemini/answer/14143489" target="_blank" rel="noopener" className={link}>when sources are available</a>. <a key="c" href="https://seerinteractive.com/insights/gemini-citations-decreased-23pp-why-that-matters" target="_blank" rel="noopener" className={link}>Seer</a> saw the share of answers with sources fall from 99% to 76% in early 2026.</>],
          ["It is not Google AI Mode", "Both come from Google, but they gave different answers to the same questions. We check them separately."],
        ],
      }}
      stepsTitle="How to be named more often."
      stepsSub="Nobody can promise a place in Gemini. These steps follow what it links to."
      steps={[
        ["Write down the pages it used", "Look at ten answers, not one. Keep the pages that come back."],
        ["Ask to be on those pages", <>A short, honest email to the author works best. Here is <Link key="a" href="/blog/get-on-the-pages-ai-cites" className={link}>how to do it</Link>.</>],
        ["Be useful on Reddit", "Answer real questions in your field and say who you are. Do not post fake praise. Moderators and readers notice."],
        ["Write one honest guide", "Long guides on company blogs were used a lot. Put the answer first and compare yourself fairly."],
      ]}
      faq={[
        { q: "How do I know if Gemini recommends my brand?", a: "Ask Gemini the questions your buyers ask, without your brand name, in a new chat each time. Write down who is named. Or let Prominelle ask for you and save every answer." },
        { q: "Is there a free Gemini visibility tracker?", a: `Your first Prominelle check is free, with no card, for up to ${free} questions. It includes Gemini, ChatGPT and Google AI Mode. Checking again every week needs Pro at $${PLAN_PRICING.pro.monthly} a month.`, link: { href: "/pricing", label: "See pricing" } },
        { q: "Does Gemini rank websites like Google does?", a: "No. Google shows a list of links in order. Gemini writes an answer, and may add a few sources. There is no fixed position, so the share of answers that name you tells you more." },
        { q: "Can I see what real people ask Gemini?", a: "No. Only Google can see that. You choose the questions, and we ask them in the real Gemini app." },
        { q: "How often should I check?", a: "Once a week is enough for most small teams. One answer can be luck, so look at several weeks together.", link: { href: "/blog/how-often-to-check-ai-visibility", label: "How often to check" } },
      ]}
    />
  );
}
