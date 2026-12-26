import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import { BreadcrumbSchema } from "@/components/site/Breadcrumbs";
import Section, { SectionHeader } from "@/components/site/Section";
import Faq, { type FaqItem } from "@/components/marketing/Faq";
import { GhostButton, HeroActions } from "@/components/site/pages/existing/kit";
import { HeroStage } from "@/components/site/pages/product/ProductTemplate";
import { VisibilityBoard } from "@/components/site/pages/product/minis";
import { RankFragment } from "@/components/site/fragments";
import { PLAN_PRICING, getPlan } from "@/lib/plans";
import { study } from "@/lib/shortlists/study";

const PRO = getPlan("pro");
const GROWTH = getPlan("growth");
const s = study();
const PATH = "/chatgpt-rank-tracker";

export const metadata: Metadata = {
  title: "ChatGPT rank tracker for SaaS: weekly checks, first scan free",
  description: `Track whether ChatGPT names your product, where in the answer, and who it names instead. Weekly checks from $${PLAN_PRICING.pro.monthly} a month. First scan free, no card.`,
  alternates: { canonical: PATH },
};

/* One page for people who search for a "ChatGPT rank tracker". Every plan
   fact comes from lib/plans.ts; the overlap numbers from our own study. */

const TRACKS = [
  ["Named or not", "Does the answer to a buyer question include you?"],
  ["Your place in the list", "Where you appear, next to the tools named before you."],
  ["Who wins instead", "The competitors named on the same questions, and how often."],
  ["The pages behind it", "Every page the answer cites, and whether it mentions you."],
];

const FAQ: FaqItem[] = [
  {
    q: "Is there a free ChatGPT rank tracker?",
    a: `Your first Prominelle scan is free, with no card. It shows today's answers. Repeat checks need Pro ($${PLAN_PRICING.pro.monthly} a month) or Growth ($${PLAN_PRICING.growth.monthly} a month).`,
    link: { href: "/pricing", label: "See pricing" },
  },
  {
    q: "Can I get a weekly report by email?",
    a: "Yes, on Pro. When a weekly check finishes and there is an earlier one to compare with, we can email you a short summary of what changed. You can turn it on or off.",
    link: { href: "/docs/tracking", label: "How tracking works" },
  },
  {
    q: "Is a ChatGPT rank the same as a Google rank?",
    a: "No. Google shows a page of links in an order. ChatGPT writes a new answer each time, so your place can move between two checks on the same day. Look at how often you are named, and use the position as a second signal.",
  },
  {
    q: "Which other AI apps are checked?",
    a: "Google AI Mode and Gemini, on both plans. We do not track Perplexity, Claude or Copilot yet.",
    link: { href: "/method", label: "How we collect answers" },
  },
  {
    q: "Do you see what real people ask ChatGPT?",
    a: "No. We ask the questions you choose and save the answers. Nobody outside OpenAI can show you other people's chats.",
  },
];

export default function RankTrackerPage() {
  return (
    <PageShell
      eyebrow="ChatGPT rank tracker"
      title="Track your rank in ChatGPT"
      subtitle={`Pick the questions your buyers ask. Prominelle asks them in the real ChatGPT app, shows if you are named and where, and on Pro checks again every week. The first scan is free.`}
      actions={<HeroActions />}
      visual={<HeroStage main={<VisibilityBoard />} side={<RankFragment />} />}
      wide
      closingTitle="See where ChatGPT ranks you."
      closingId="domain-rank-tracker"
    >
      <BreadcrumbSchema trail={[{ label: "ChatGPT rank tracker", href: PATH }]} />
      <Section index="01" label="What it tracks">
        <SectionHeader title="Four things for every buyer question." />
        <ul className="mt-10 grid gap-px overflow-hidden rounded-[20px] border border-white/[0.07] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-4">
          {TRACKS.map(([t, b]) => (
            <li key={t} className="bg-bg p-6 sm:p-7">
              <h3 className="text-title-20 text-ink">{t}</h3>
              <p className="mt-2 text-body-15 text-ink-secondary">{b}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section index="02" label="Why repeat checks matter" note="our own data">
        <SectionHeader
          title="One answer is not your rank."
          sub={`We asked ${s.topics.length} software questions again and again and saved ${s.answers} answers. Two answers to the same question shared about ${s.toolOverlap}% of the tools, but only ${s.pageOverlap}% of the source pages. The best-known tools stay. Smaller ones come and go, so you need several checks to know where you stand.`}
        />
        <div className="mt-8"><GhostButton href="/research/chatgpt-software-picks">Read the study</GhostButton></div>
      </Section>

      <Section index="03" label="Plans">
        <SectionHeader title="Weekly or daily." />
        <div className="mt-10 overflow-x-auto rounded-2xl border border-white/[0.08]">
          <table className="w-full text-left text-[13px] sm:text-body-15">
            <thead className="bg-white/[0.04] text-ink">
              <tr>
                <th scope="col" className="px-3 py-3 font-[550] sm:px-5"><span className="sr-only">Detail</span></th>
                <th scope="col" className="px-3 py-3 font-[550] sm:px-5">Pro</th>
                <th scope="col" className="px-3 py-3 font-[550] sm:px-5">Growth</th>
              </tr>
            </thead>
            <tbody className="text-ink-secondary">
              {[
                ["Price", `$${PLAN_PRICING.pro.monthly} a month`, `$${PLAN_PRICING.growth.monthly} a month`],
                ["Checks", "Every week", "Every day"],
                ["Buyer questions", String(PRO.questions), String(GROWTH.questions)],
                ["Brands", "1", `Up to ${GROWTH.brands}`],
                ["AI apps", "ChatGPT, Google AI Mode, Gemini", "ChatGPT, Google AI Mode, Gemini"],
              ].map(([k, a, b]) => (
                <tr key={k} className="border-t border-white/[0.07]">
                  <th scope="row" className="px-3 py-3 font-[500] text-ink sm:px-5">{k}</th>
                  <td className="px-3 py-3 sm:px-5">{a}</td>
                  <td className="px-3 py-3 sm:px-5">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-5 max-w-[64ch] text-body-15 text-ink-secondary">
          Want to check by hand first? Read{" "}
          <Link href="/blog/check-if-chatgpt-recommends-your-saas" className="text-accent underline underline-offset-4 hover:text-accent-hover">
            how to check if ChatGPT recommends your SaaS
          </Link>
          . Comparing tools? See the{" "}
          <Link href="/blog/peec-alternatives" className="text-accent underline underline-offset-4 hover:text-accent-hover">
            cheaper AI visibility trackers
          </Link>
          .
        </p>
      </Section>

      <Section index="04" label="Questions">
        <SectionHeader title="Before you start." />
        <div className="mt-10 max-w-3xl"><Faq items={FAQ} schema /></div>
      </Section>
    </PageShell>
  );
}
