import type { Metadata } from "next";
import type { CSSProperties } from "react";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import InView from "@/components/site/InView";
import Section, { SectionHeader } from "@/components/site/Section";
import { FixFragment, SourcesFragment } from "@/components/site/fragments";
import AnswerAnatomy from "@/components/marketing/about/AnswerAnatomy";
import FounderNote from "@/components/marketing/about/FounderNote";
import {
  ClockIcon,
  EyeIcon,
  IconTile,
  LayersIcon,
  LinkIcon,
  RocketIcon,
  ShieldIcon,
  TargetIcon,
  UsersIcon,
} from "@/components/marketing/icons";
import { CheckMark, HeroActions, PlannedMark, TextLink } from "@/components/site/pages/existing/kit";
import Link from "next/link";
import { CTA, FACTS } from "@/lib/site-data";
import { getLedgerStats } from "@/lib/store";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "About Prominelle, the AI visibility tool at prominelle.com",
  description:
    "Prominelle is made for SaaS, online businesses and online brands that want AI to recommend them. See who it names, what it cites, and what to fix.",
};

/* Claim boundary (PRODUCT_CONTEXT §6): since 11 Oct every scan answer comes
   from the real apps (logged out, collected live): ChatGPT, and since 21 Dec
   Google AI Mode and Gemini. Never claim Perplexity or Claude until built. */

const STEPS = [
  {
    title: "We work out your market",
    body: "We start with your domain to identify what you sell, your category, and the competitors buyers compare you with.",
  },
  {
    title: "We ask what buyers ask",
    body: "We ask the real ChatGPT, Google AI Mode and Gemini apps your category's buying questions. We save every answer and every page they cite.",
  },
  {
    title: "We turn it into fixes",
    body: "Get drafts for gaps like missing citations and outdated facts. After you ship a fix, a receipt shows what changed in AI's answers.",
  },
];

/* Each principle is something a reader can check against a report in about
   a minute — the only reason a line about honesty is worth printing. */
const PRINCIPLES = [
  { icon: <LinkIcon />, title: "Every finding links to a page", body: "Each source in a report is saved with its URL. Open it and check it yourself." },
  { icon: <ClockIcon />, title: "Live, not remembered", body: "Every answer is collected from the AI apps at scan time, then saved in full. Nothing is written by us." },
  { icon: <EyeIcon />, title: "Clear about what we measure", body: "Today we track ChatGPT, Google AI Mode and Gemini. We never claim engines we don't track." },
  { icon: <LayersIcon />, title: "Snapshots, labelled as snapshots", body: "Every report records its questions and date. We don't draw trend lines we don't have." },
  { icon: <TargetIcon />, title: "A mention is not a customer", body: "Mentions, citations, visits, leads and customers are different things. We say which one we saw." },
  { icon: <ShieldIcon />, title: "No borrowed proof", body: "No invented logos, testimonials or numbers. Any count on this site comes from real scans." },
];

const AUDIENCES = [
  {
    icon: <RocketIcon />,
    title: "SaaS",
    body: "Track what comes up when buyers ask for the best software in your category or compare you with a rival.",
    lead: true,
  },
  {
    icon: <UsersIcon />,
    title: "Online businesses and brands",
    body: "See who AI recommends when customers compare stores, courses, marketplaces or online services.",
  },
  {
    icon: <TargetIcon />,
    title: "Founders, marketers and marketing teams",
    body: "Work from one ranked list of pages to write, sites to get on, and facts to fix. Then show what each fix changed.",
  },
];

/* Live = in the code today (docs/PRODUCT_CONTEXT.md §5). Planned = not built. */
const LIVE = [
  "AI visibility scan from your domain",
  "Every cited source, linked",
  "Recommendations: ranked fixes and a draft for each",
  "A before-and-after receipt for every fix",
  "ChatGPT, Google AI Mode and Gemini, in any of 34 countries",
  "Re-checks every week on Pro, every day on Growth",
  "AI-written pages, sent to your site as drafts",
  "Ask AI, and a connection for Claude, ChatGPT and Cursor",
  "Every scan saved in your dashboard",
];

const PLANNED = ["More AI apps: Perplexity, Claude and Copilot", "GitHub pull requests for fixes", "Team seats"];

const i = (n: number) => ({ "--i": n }) as CSSProperties;

export default async function AboutPage() {
  const stats = await getLedgerStats();
  /* same threshold as the homepage proof line: very small counts read as
     "nobody uses this" rather than as honesty, so they wait until 500+ */
  const showStats = Boolean(stats && stats.scanCount >= 500);

  return (
    <PageShell
      eyebrow="about"
      title="We help SaaS and online brands get recommended by AI."
      subtitle="Prominelle (prominelle.com) shows who ChatGPT, Google AI Mode and Gemini name when buyers ask what to choose, which pages shape the answer, and what you can fix."
      actions={<HeroActions />}
      visual={<FounderNote />}
      closingId="domain-about"
      wide
    >
      <Section index="01" label="Why we exist" note="how an answer is made">
        <SectionHeader
          title="AI names the brands its sources name."
          aside="An AI answer isn't a verdict on your product. It's a summary of the few pages the AI read. If those pages skip you, the answer usually does too."
        />
        <Reveal delay={120} className="mt-14">
          <AnswerAnatomy />
        </Reveal>
      </Section>

      <Section index="02" label="What it does" note="today, free">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
          <div>
            <SectionHeader
              title="One domain in. The pages behind the answer out."
              sub={`Free account, no card. Paste a domain, and ${FACTS.scanTime} later you have a report.`}
            />
            <InView as="ol" className="relative mt-10 flex flex-col gap-7 pl-12">
              <span
                aria-hidden
                className="fx-grow-y absolute bottom-6 left-[17px] top-4 w-px bg-gradient-to-b from-accent/70 via-accent/30 to-accent/10"
                style={{ transformOrigin: "top" }}
              />
              {STEPS.map((s, k) => (
                <li key={s.title} className="fx-rise relative" style={i(k + 1)}>
                  <span className="numeric absolute -left-12 top-0 flex h-9 w-9 items-center justify-center rounded-full bg-[#1a1a1a] text-body-15 font-[550] text-accent shadow-[inset_0_0_0_1px_rgb(255_255_255/0.35)]">
                    {k + 1}
                  </span>
                  <h3 className="pt-1 text-title-20 text-ink">{s.title}</h3>
                  <p className="mt-1.5 max-w-[46ch] text-body-15 text-ink-secondary">{s.body}</p>
                </li>
              ))}
            </InView>
            <Reveal className="mt-9">
              <TextLink href={CTA.secondaryHref}>{CTA.secondary}</TextLink>
            </Reveal>
          </div>
          <div className="relative mx-auto w-full max-w-[32rem] pb-16">
            <div className="lean-3d-r">
              <SourcesFragment limit={5} />
            </div>
            <div className="lean-3d relative -mt-16 ml-auto w-[88%] sm:-mt-20">
              <FixFragment />
            </div>
          </div>
        </div>
      </Section>

      <Section index="03" label="How we work" note="evidence first">
        <SectionHeader
          title="Evidence first. Limits stated."
          aside="This category is full of big claims. Here are ours, and each one can be checked against a report in a few minutes."
        />
        <Reveal delay={80} className="mt-14">
          <ul className="grid gap-px overflow-hidden rounded-[20px] border border-white/[0.07] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <li key={p.title} className="bg-bg p-6 transition-colors duration-300 hover:bg-[#101010] sm:p-7">
                <IconTile>{p.icon}</IconTile>
                <h3 className="mt-5 text-body-17 font-[500] text-ink">{p.title}</h3>
                <p className="mt-2 text-body-15 text-ink-secondary">{p.body}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </Section>

      <Section index="04" label="Who it's for" note="in-house teams">
        <SectionHeader
          title="Made for people growing their own brand."
          aside={<>Start with the questions your customers ask when deciding what to buy. <Link href="/for" className="text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">See who it fits, and who it doesn&apos;t</Link>.</>}
        />
        <Reveal delay={80} className="mt-14 grid gap-4 lg:grid-cols-3">
          {AUDIENCES.map((a) => (
            <div
              key={a.title}
              className={
                a.lead
                  ? "surface-premium relative overflow-hidden rounded-[20px] p-6 sm:p-7"
                  : "rounded-[20px] border border-white/[0.07] bg-white/[0.02] p-6 sm:p-7"
              }
            >
              {a.lead && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{ background: "radial-gradient(80% 60% at 0% 0%, rgb(214 227 255 / 0.06), transparent 70%)" }}
                />
              )}
              <div className="relative">
                <IconTile accent={a.lead}>{a.icon}</IconTile>
                <h3 className="mt-5 text-title-20 text-ink">{a.title}</h3>
                <p className="mt-2 text-body-15 text-ink-secondary">{a.body}</p>
              </div>
            </div>
          ))}
        </Reveal>
      </Section>

      <Section index="05" label="What's next" note="live vs planned">
        <SectionHeader
          title="Live today. Planned next."
          aside="Here is what works now and what we're building. Planned features are labelled as planned, never sold as live."
        />

        <Reveal delay={100} className="mt-14 grid gap-4 md:grid-cols-2">
          <div className="surface-premium rounded-[20px] p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-body-17 font-[550] text-ink">Live today</h3>
              <span className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-body-13 font-[550] text-accent">
                <span className="dot-ping relative inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                First scan free
              </span>
            </div>
            <ul className="mt-5 flex flex-col gap-3.5">
              {LIVE.map((item) => (
                <li key={item} className="flex gap-3 text-body-15 text-ink-secondary">
                  <CheckMark className="mt-[3px]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[20px] border border-dashed border-white/[0.14] p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-body-17 font-[550] text-ink">Planned</h3>
              <span className="inline-flex items-center rounded-full border border-white/[0.12] px-3 py-1 text-body-13 font-[500] text-ink-secondary">
                Not live yet
              </span>
            </div>
            <ul className="mt-5 flex flex-col gap-3.5">
              {PLANNED.map((item) => (
                <li key={item} className="flex gap-3 text-body-15 text-ink-secondary">
                  <PlannedMark className="mt-[3px]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {showStats && stats && (
          <Reveal delay={140} className="mt-4">
            <div className="flex flex-col gap-5 rounded-[20px] border border-white/[0.07] bg-white/[0.015] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <p className="max-w-[40ch] text-body-15 text-ink-secondary">
                <span className="font-[500] text-ink">Where we are.</span> Read live from our database. If the numbers
                look small, it&apos;s because they&apos;re real.
              </p>
              <dl className="flex gap-8 sm:gap-10">
                <Stat k="Scans run" v={stats.scanCount.toLocaleString()} />
                <Stat k="Categories" v={String(stats.categoryCount)} />
                <Stat k="Price" v="Free" />
              </dl>
            </div>
          </Reveal>
        )}

        <Reveal delay={150} className="mt-12 border-t border-white/[0.06] pt-10">
          <h3 className="text-title-24 text-ink">Check our work</h3>
          <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">
            {[
              ["/method", "How every answer is collected and counted"],
              ["/research/chatgpt-software-picks", "Which sites ChatGPT uses to recommend software"],
              ["/compare", "How we compare with other AI visibility tools"],
              ["/ai-facts", "Plain facts, and the names we are not related to"],
            ].map(([href, label]) => (
              <li key={href} className="border-b border-white/[0.07]">
                <Link href={href} className="flex min-h-14 items-center text-body-15 text-ink-secondary transition-colors hover:text-ink">{label}</Link>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={160} className="mt-12 border-t border-white/[0.06] pt-10">
          <p className="max-w-[64ch] text-body-17 text-ink-secondary">
            <span className="font-[500] text-ink">Part of ReachFlow.</span> Prominelle is the first product in
            ReachFlow, a family of tools we&apos;re building around one idea: when buyers ask AI, being cited by the
            right sources matters more than publishing more on your own site.
          </p>
        </Reveal>
      </Section>
    </PageShell>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="mt-1 text-body-13 text-ink-muted">{k}</dt>
      <dd className="numeric text-title-32 text-ink">{v}</dd>
    </div>
  );
}
