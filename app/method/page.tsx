import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Section, { SectionHeader } from "@/components/site/Section";
import Reveal from "@/components/motion/Reveal";
import { AnswerFragment, SourcesFragment } from "@/components/site/fragments";
import { FACTS } from "@/lib/site-data";
import { MetricCard, PointsTable, ScanLog, StepList } from "@/components/site/pages/trust/method";
import { Arrow, DateStamp, HeroActions, TickList } from "@/components/site/pages/trust/ui";

export const metadata: Metadata = {
  title: "Method — how Spotlit makes every AI answer and score",
  description:
    "The scan pipeline step by step, how the visibility score and every metric are counted, what we measure and what we don't, and the known limits. Dated.",
};

/* The evidence page (Trakkr's [04] Evidence block is the model:
   trakkr.md §5 row 4, §9). Every definition here is read from the code:
   lib/scan-engine.ts (pipeline), lib/scoring.ts (points + square root,
   brand-name variants), lib/citations.ts (cited pages, gaps),
   lib/report-metrics.ts (visibility rate, share of voice, average
   position, gap score, "Found in answers" ranking), lib/variants.ts
   (repeat runs), lib/markets.ts (country = search boost). If one of
   those changes, this page and FACTS.lastReviewed change with it. */

const MEASURED = [
  "Whether the answer to each buying question names you, and in what place",
  "Every page each answer cites, and whether that page mentions you",
  "Which competitors are named on the same questions, and how often",
  "How stable that is when the same question is asked again",
  "What the model says about your brand from memory alone, with no search",
  "What changed since your last scan",
  "Whether AI crawlers can reach your site",
];

const NOT_MEASURED = [
  "What ChatGPT, Perplexity, Claude, Gemini or Google AI Overviews show inside their own apps",
  "Real people's chats, or how often people ask a question",
  "Traffic, leads or revenue that came from AI",
  "Sentiment: whether AI speaks well or badly of you",
  "Results per country inside the AI apps",
];

const LIMITS: { title: string; body: string; means: string }[] = [
  {
    title: "Answers change from run to run",
    body: "Ask the same question twice and the list can change. Places move more than names do.",
    means: "Read one scan as a snapshot. Trust the trend over several weekly scans more than any single number.",
  },
  {
    title: "The engine is simulated",
    body: `Answers come from ${FACTS.engine}. Real AI apps use their own models, searches and memory, so they can name different brands.`,
    means: "Use Spotlit to see which pages shape answers in your category and what to fix, not as a copy of what ChatGPT shows.",
  },
  {
    title: "Country is a search lean, not a local app",
    body: "Choosing a country makes the web search favour that country's pages, and the answer comes back in your language.",
    means: "It is not a reading of ChatGPT as seen from that country.",
  },
  {
    title: "Small question sets move in big steps",
    body: `A scan asks ${FACTS.questionsPerScan}. One answer changing can move the score by several points.`,
    means: "Add the questions your buyers really ask, and compare like with like: same questions, same market.",
  },
  {
    title: "Names are matched as text",
    body: "We look for your brand name and its common spellings. A rare misspelling can be missed, and a brand named after a common word can be over-counted.",
    means: "Open the answer behind any number. Every one is saved in full, with its pages.",
  },
  {
    title: "Fan-outs are predicted",
    body: "The searches shown behind a prompt on the Fan-outs page are predicted by our model, not captured from an AI app.",
    means: "They are labelled “Predicted” everywhere in the app.",
  },
];

export default function MethodPage() {
  return (
    <PageShell
      eyebrow="method"
      title="How every answer is made."
      subtitle="Every number in Spotlit comes from the same seven steps. Here they are, with how each metric is counted, what we don't measure, and the limits."
      actions={<HeroActions />}
      visual={<ScanLog />}
      wide
      closingTitle="Run the seven steps on your own site."
    >
      {/* 01 · pipeline */}
      <Section id="pipeline" index="01" label="The pipeline" note="seven steps, every scan" flush>
        <div className="grid gap-14 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <SectionHeader title="From your homepage to a score." sub="The same steps run on every scan and every weekly re-check." />
            <div className="mt-12">
              <StepList />
            </div>
          </div>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              <span className="text-accent">Steps 03–05</span> · one question
            </p>
            <AnswerFragment q={2} />
            <SourcesFragment limit={4} className="mt-12" />
            <p className="mt-4 text-body-13 text-ink-muted">
              The answer is written only from the pages the search found. Each page is saved, and checked for your name.
            </p>
          </div>
        </div>
      </Section>

      {/* 02 · metrics */}
      <Section id="metrics" index="02" label="The numbers" note="how each one is counted">
        <SectionHeader
          title="What each number means."
          aside="Four numbers carry the report. Each is counted the same way for you and for every competitor, from the same answers."
        />
        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <Reveal className="lg:row-span-2">
            <MetricCard
              index="01"
              name="Visibility score"
              def="How strongly AI names you across your buying questions, from 0 to 100."
              how={
                <>
                  <p>
                    Each question earns points for your place in the answer. We add them up, divide by the most you could get (10 per
                    question) and take the square root, so early progress shows. The question with your brand name in it is left out.
                  </p>
                  <PointsTable />
                </>
              }
              example={<>Named 4th in one of three questions: 6 of 30 points is 20%. The square root of 0.20 is about 0.45, so the score is 45.</>}
            />
          </Reveal>
          <Reveal>
            <MetricCard
              index="02"
              name="Named in"
              def="How many answers name you, out of the answers checked."
              how={
                <p>
                  We look for your brand name and its common spellings (for example “Peec AI”, “Peec” and “PeecAI”). Over a date range it
                  is the answers that named you, divided by all answers in that range.
                </p>
              }
              example={<>Named in 3 of 8 answers: a visibility rate of 38%.</>}
            />
          </Reveal>
          <Reveal>
            <MetricCard
              index="03"
              name="Cited pages"
              def="Every page the answers were built from, grouped by site."
              how={
                <p>
                  We save each page&apos;s link, count how often each site is cited, and check whether the page mentions you (its title
                  and the text the search returned). A cited site that doesn&apos;t mention you, and isn&apos;t your own, is a gap.
                </p>
              }
            />
          </Reveal>
          <Reveal className="lg:col-span-2">
            <MetricCard
              index="04"
              name="Competitors ahead"
              def="How many brands scored higher than you on the same questions."
              how={
                <p>
                  Every competitor gets the same visibility score from the same answers. That covers the up to 5 rivals you choose and, in
                  the dashboard, any brand the answers ranked in at least 2 answers, so a rival you didn&apos;t add can&apos;t hide.
                </p>
              }
              example={<>You score 48. Your rivals score 63, 61 and 37: two competitors ahead.</>}
            />
          </Reveal>
        </div>

        <Reveal className="mt-4">
          <dl className="grid overflow-hidden rounded-[20px] border border-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Share of voice", "Your mentions as a share of all brand mentions in the answers."],
              ["Average position", "Your mean place when an answer ranks you. Places move often; read it as a tendency."],
              ["Gap score", "0–100 for a site you're missing from: mostly how often AI cites it, partly how many questions use it."],
              ["Repeat rate", "How often you're named when the same key question is asked again."],
            ].map(([k, v], n) => (
              <div
                key={k}
                className={`p-5 ${n ? "border-t border-white/[0.06] sm:border-t-0" : ""} ${n % 2 ? "sm:border-l sm:border-white/[0.06]" : ""} ${
                  n >= 2 ? "sm:border-t sm:border-white/[0.06] lg:border-t-0" : ""
                } ${n === 2 ? "lg:border-l lg:border-white/[0.06]" : ""}`}
              >
                <dt className="text-body-15 font-[550] text-ink">{k}</dt>
                <dd className="mt-1.5 text-body-13 text-ink-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Section>

      {/* 03 · scope */}
      <Section id="scope" index="03" label="Scope" note="what we measure, what we don't">
        <SectionHeader title="What we measure. What we don't." sub="A mention, a citation, a visit and a customer are different things. We say which one we saw." />
        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <Reveal className="rounded-[20px] border border-accent/20 bg-gradient-to-b from-accent/[0.06] to-transparent p-6 sm:p-8">
            <h3 className="mb-6 font-mono text-[11px] uppercase tracking-[0.08em] text-accent">We measure</h3>
            <TickList items={MEASURED} />
          </Reveal>
          <Reveal className="rounded-[20px] border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8">
            <h3 className="mb-6 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">We don&apos;t measure</h3>
            <TickList items={NOT_MEASURED} tone="no" />
          </Reveal>
        </div>
      </Section>

      {/* 04 · limits */}
      <Section id="limits" index="04" label="Known limits" note="read before you rely on a number">
        <SectionHeader title="The limits, said plainly." aside="Every tool in this category has them. These are ours, and what each one means for how you read a report." />
        <ol className="mt-12 grid gap-px overflow-hidden rounded-[20px] border border-white/[0.08] bg-white/[0.06] md:grid-cols-2 lg:grid-cols-3">
          {LIMITS.map((l, n) => (
            <li key={l.title} className="flex flex-col bg-bg p-6">
              <span className="font-mono text-[11px] text-ink-faint">{String(n + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-title-20 text-ink">{l.title}</h3>
              <p className="mt-2 text-body-15 text-ink-secondary">{l.body}</p>
              <p className="mt-auto pt-5 text-body-13 text-ink-muted">
                <span className="font-[550] text-ink-secondary">What it means: </span>
                {l.means}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 05 · review */}
      <Section id="review" index="05" label="Review" note="dated">
        <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <DateStamp label="Last reviewed" date={FACTS.lastReviewed} />
            <h2 className="head-fade mt-6 max-w-[22ch] text-display-48">When the method changes, the changelog says so.</h2>
            <p className="mt-5 max-w-[56ch] text-body-17 text-ink-secondary">
              This page is checked against the scan code. If a step, a formula or a limit changes, we update it here and add a dated
              entry to the changelog.
            </p>
          </div>
          <ul className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
            {[
              { href: "/changelog", label: "Changelog" },
              { href: "/compare", label: "Compare tools" },
              { href: "/ai-facts", label: "Spotlit facts" },
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="group flex min-w-[12rem] items-center justify-between gap-6 rounded-xl border border-white/[0.08] px-4 py-3 text-body-15 font-[500] text-ink transition-colors hover:border-white/20 hover:bg-white/[0.03]"
                >
                  {l.label}
                  <Arrow />
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </Section>
    </PageShell>
  );
}
