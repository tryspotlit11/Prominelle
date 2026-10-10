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
  BadgeIcon,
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
import { CTA, FACTS } from "@/lib/site-data";
import { getLedgerStats } from "@/lib/store";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "About — Spotlit",
  description:
    "AI answers are built from other people's pages. Spotlit shows which pages shape the answers in your category, and where to get listed first.",
};

/* Claim boundary (docs/MARKETING_CONTEXT.md §2): the scan is our own AI
   model answering from a live web search. The model behind it can change,
   so this page describes the method, not a vendor. Nothing here says we
   read ChatGPT, Claude, Perplexity or any other AI app. */

const STEPS = [
  {
    title: "We work out your market",
    body: "From your domain alone, we find your brand, your category and the competitors buyers compare you with.",
  },
  {
    title: "We ask what buyers ask",
    body: "An AI model answers your category's buying questions from a live web search. We save every page it cites.",
  },
  {
    title: "We rank where to get listed",
    body: "Pages AI cites that don't mention you, ranked by how often they're used. That's your worklist.",
  },
];

/* Each principle is something a reader can check against a report in about
   a minute — the only reason a line about honesty is worth printing. */
const PRINCIPLES = [
  { icon: <LinkIcon />, title: "Every finding links to a page", body: "Each source in a report is saved with its URL. Open it and check it yourself." },
  { icon: <ClockIcon />, title: "Live, not remembered", body: "Answers come from a web search run at scan time, not from what a model memorised in training." },
  { icon: <EyeIcon />, title: "Clear about what we measure", body: "We run our own AI model with live web search. We don't read ChatGPT, Claude, Perplexity or any other app." },
  { icon: <LayersIcon />, title: "Snapshots, labelled as snapshots", body: "Every report records its questions and date. We don't draw trend lines we don't have." },
  { icon: <TargetIcon />, title: "A mention is not a customer", body: "Mentions, citations, visits, leads and customers are different things. We say which one we saw." },
  { icon: <ShieldIcon />, title: "No borrowed proof", body: "No invented logos, testimonials or numbers. Any count on this site comes from real scans." },
];

const AUDIENCES = [
  {
    icon: <UsersIcon />,
    title: "SEO and content agencies",
    body: "Clients are asking why AI recommends a competitor. Show them the pages behind the answer and a ranked list of where to get listed, in one report you can share.",
    lead: true,
  },
  {
    icon: <RocketIcon />,
    title: "Marketing teams",
    body: "Find the review sites, roundups and forums that shape your category's AI answers, and decide where to earn a place first.",
  },
  {
    icon: <BadgeIcon />,
    title: "Founders and brands",
    body: "See whether AI names you when buyers ask, and which pages to get onto first. Free account, no card.",
  },
];

/* Live = in the code today (docs/PRODUCT_CONTEXT.md §5). Planned = not built. */
const LIVE = [
  "AI visibility scan from your domain",
  "Every cited source, linked",
  "A ranked worklist of pages to get listed on",
  "Fix playbooks and a before-and-after record",
  "A weekly re-check of your tracked brand",
  "Every scan saved in your dashboard",
];

const PLANNED = ["Paid plans with more volume", "Team seats", "White-label client reports", "API access"];

const i = (n: number) => ({ "--i": n }) as CSSProperties;

export default async function AboutPage() {
  const stats = await getLedgerStats();
  /* same threshold as the homepage proof line: very small counts read as
     "nobody uses this" rather than as honesty, so they wait until 500+ */
  const showStats = Boolean(stats && stats.scanCount >= 500);

  return (
    <PageShell
      eyebrow="about"
      title="We show where AI answers come from."
      subtitle="When a buyer asks AI what to use, the answer is built from review sites, roundups and forums. Spotlit shows you which pages, so you know where to be listed."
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
          aside="This category is full of big claims. Here are ours, and each one can be checked against a report in about 2 minutes."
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

      <Section index="04" label="Who it's for" note="agencies first">
        <SectionHeader
          title="Built for the people clients ask."
          aside="Agencies first, because their clients are already asking about AI. Useful to anyone who needs to know why a competitor keeps getting recommended."
        />
        <Reveal delay={80} className="mt-14 grid gap-4 lg:grid-cols-[1.3fr_1fr_1fr]">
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
                {a.lead && (
                  <div className="mt-5">
                    <TextLink href="/agencies">Spotlit for agencies</TextLink>
                  </div>
                )}
              </div>
            </div>
          ))}
        </Reveal>
      </Section>

      <Section index="05" label="What's next" note="live vs planned">
        <SectionHeader
          title="Live today. Planned next."
          aside="Spotlit is in beta. Here is what works now and what we're building. Planned features are labelled as planned, never sold as live."
        />

        <Reveal delay={100} className="mt-14 grid gap-4 md:grid-cols-2">
          <div className="surface-premium rounded-[20px] p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-body-17 font-[550] text-ink">Live today</h3>
              <span className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-body-13 font-[550] text-accent">
                <span className="dot-ping relative inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                Free in beta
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

        <Reveal delay={160} className="mt-12 border-t border-white/[0.06] pt-10">
          <p className="max-w-[64ch] text-body-17 text-ink-secondary">
            <span className="font-[500] text-ink">Part of ReachFlow.</span> Spotlit is the first product in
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
