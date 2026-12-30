import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import CountUp from "@/components/motion/CountUp";
import Section, { SectionHeader } from "@/components/site/Section";
import { getResearchAggregate, type ResearchAggregate } from "@/lib/research";
import VarianceCharts from "@/components/research/VarianceCharts";
import { FIRST_PICK_PATH, firstPick } from "@/lib/shortlists/first-pick";
import { STUDY_PATH, study } from "@/lib/shortlists/study";
import MethodFlow from "@/components/research/MethodFlow";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "ChatGPT visibility research and our own baseline — Prominelle",
  description:
    "See Prominelle's baseline on eight real ChatGPT buyer questions and our earlier study of how brand mentions vary across repeated answers.",
};

/* ── presentation helpers ──────────────────────────────────────────────
   lib/research.ts now returns mentionRate as a 0–1 fraction (it used to
   pass through the 0–100 value from lib/variants.ts). The guard below is
   kept so an old cached aggregate still renders on the right scale. */
const toFraction = (v: number) => (v > 1 ? v / 100 : v);

const MENTION_BUCKETS = [
  { bucket: "0%", min: 0, max: 0 },
  { bucket: "1–20%", min: 1, max: 20 },
  { bucket: "21–40%", min: 21, max: 40 },
  { bucket: "41–60%", min: 41, max: 60 },
  { bucket: "61–80%", min: 61, max: 80 },
  { bucket: "81–100%", min: 81, max: 100 },
];

function summarise(data: ResearchAggregate) {
  const pairs = data.dataPoints;
  const rates = pairs.map((p) => toFraction(p.mentionRate));
  const pct = rates.map((r) => Math.round(r * 100));

  const always = pct.filter((p) => p === 100).length;
  const never = pct.filter((p) => p === 0).length;
  const mixed = pairs.length - always - never;
  const avgMention = rates.reduce((s, r) => s + r, 0) / Math.max(rates.length, 1);

  const moved = pairs.filter(({ positionSpread: [lo, hi] }) => lo !== null && hi !== null && lo !== hi).length;

  const counts = pairs.map((p) => p.runCount);
  const minRuns = Math.min(...counts);
  const maxRuns = Math.max(...counts);

  return {
    always,
    never,
    mixed,
    moved,
    avgMention,
    runLabel: minRuns === maxRuns ? String(minRuns) : `${minRuns}–${maxRuns}`,
    mentionRateDistribution: MENTION_BUCKETS.map((b) => ({
      bucket: b.bucket,
      count: pct.filter((p) => p >= b.min && p <= b.max).length,
    })),
  };
}

const LIMITS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Sample size.",
    body: "This data comes from our scan database, not a controlled study. The domains are self-selected (they ran a Prominelle scan), not randomly sampled from the internet. The distribution may not represent all domains or all categories.",
  },
  {
    title: "Pipeline-specific.",
    body: (
      <>
        Our earlier pipeline used Tavily web search, then an AI model answered
        from those results (the model provider could differ between runs). A
        different search provider or LLM would produce different variance
        characteristics. We measured variance in that pipeline, not in ChatGPT
        or in &ldquo;AI&rdquo; generically.
      </>
    ),
  },
  {
    title: "Repeat count.",
    body: "We ran 3–5 repeats per question. Higher repeat counts would produce tighter confidence intervals. The variance we report is itself an estimate.",
  },
  {
    title: "Temporal.",
    body: "All data is from scans saved before 11 October 2026, when Prominelle moved to real ChatGPT answers. AI model behaviour changes over time, so this snapshot may not hold.",
  },
  {
    title: "No causal claims.",
    body: "We record what we measured. We do not claim that any specific factor causes the observed variance.",
  },
];

const TAKEAWAYS = [
  {
    title: "Report a rate, not a yes or no.",
    body: "“Named in 2 of 3 runs” tells a client far more than “named”. A single run can't show the difference.",
  },
  {
    title: "Confirm a move before you report it.",
    body: "A position change seen once may be noise. Re-run the same question before calling it a win or a loss.",
  },
  {
    title: "Keep the questions frozen.",
    body: "Compare the same wording over time. Change the question and you've changed the test.",
  },
];

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.03] px-3.5 py-1.5 text-body-13 text-ink-secondary backdrop-blur-sm">
      {children}
    </span>
  );
}

function Stat({ value, suffix = "", label }: { value: number; suffix?: string; label: string }) {
  return (
    <div className="flex flex-col-reverse bg-[#0e0e0e] px-5 py-5 sm:px-6 sm:py-6">
      <dt className="mt-1.5 text-body-13 text-ink-muted">{label}</dt>
      <dd className="text-title-32 text-ink">
        <CountUp target={value} suffix={suffix} />
      </dd>
    </div>
  );
}

function Finding({
  n,
  title,
  detail,
  source,
}: {
  n: number;
  title: string;
  detail: React.ReactNode;
  source: React.ReactNode;
}) {
  return (
    <li className="window p-6 sm:p-7">
      <div className="flex gap-4">
        <span className="numeric mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/[0.12] text-body-13 font-[550] text-accent">
          {n}
        </span>
        <div className="min-w-0">
          <h3 className="text-title-20 text-ink">{title}</h3>
          <p className="mt-2 text-body-15 text-ink-secondary">{detail}</p>
          <p className="mt-4 flex flex-col gap-1 border-t border-white/[0.06] pt-4 text-body-13 text-ink-muted sm:flex-row sm:gap-2">
            <span className="shrink-0 font-[500] text-ink-secondary">Evidence</span>
            <span>{source}</span>
          </p>
        </div>
      </div>
    </li>
  );
}

export default async function ResearchPage() {
  const picks = study();
  const first = firstPick();
  const data = await getResearchAggregate();
  const s = data ? summarise(data) : null;

  const monthYear = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const refreshed = data?.generatedAt
    ? new Date(data.generatedAt).toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;
  const variancePct = data ? Math.round(data.varianceRate * 100) : 0;
  const avgPct = s ? Math.round(s.avgMention * 100) : 0;

  /* Finding 2's headline has to follow the data, not a hoped-for story. */
  const mentionTitle = !s
    ? ""
    : s.mixed === 0
      ? s.moved > 0
        ? "Being named was steadier than placement."
        : "Being named held steady too."
      : "Being named varied between runs too.";

  /* section numbers follow what is actually on the page */
  const n = (k: number) => String(data ? k + 1 : k - 1).padStart(2, "0");
  const contents = [
    { href: "#prominelle-baseline", label: "Prominelle baseline" },
    ...(data && s
      ? [
          { href: "#findings", label: "What we found" },
          { href: "#charts", label: "How the answers moved" },
        ]
      : []),
    { href: "#takeaways", label: "What to do with this" },
    { href: "#method", label: "How we measured" },
    { href: "#limits", label: "Material limitations" },
  ];

  return (
    <PageShell
      eyebrow="Original research"
      title="What changes across AI answers?"
      subtitle="See our own ChatGPT baseline and our earlier research on how often brand mentions change across repeated answers."
      actions={
        <>
          {refreshed && (
            <Pill>
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              Older scans, refreshed {refreshed}
            </Pill>
          )}
          {data && (
            <Pill>
              <span>
                <span className="numeric">{data.totalRuns}</span> runs ·{" "}
                <span className="numeric">{data.totalDomains}</span> domains
              </span>
            </Pill>
          )}
          <Pill>Method and limits included</Pill>
        </>
      }
      visual={
        /* the numbers, then the caveat that belongs next to them (Otterly's
           AI Search Index: sample and dates up front, then contents) */
        <div className="window">
          {data ? (
            <dl className="grid grid-cols-2 gap-px bg-white/[0.06] lg:grid-cols-4">
              <Stat value={data.totalDomains} label="Domains measured" />
              <Stat value={data.totalQuestions} label="Question–domain pairs" />
              <Stat value={data.totalRuns} label="Answer runs" />
              <Stat value={variancePct} suffix="%" label="Domains where position moved" />
            </dl>
          ) : (
            <div className="p-8 text-center">
              <p className="text-body-17 font-[500] text-ink">The live dataset isn&apos;t available right now.</p>
              <p className="mx-auto mt-2 max-w-[52ch] text-body-15 text-ink-secondary">
                The findings below need repeat-run data from our scan database. The method and its limits still
                apply — check back shortly.
              </p>
            </div>
          )}
          <div className="flex flex-col gap-4 border-t border-white/[0.06] p-5 sm:p-6">
            {data ? (
              <p className="flex items-start gap-2.5 text-body-15 text-ink-secondary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="mt-[3px] shrink-0 text-ink-muted" aria-hidden>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5M12 7.5v.5" />
                </svg>
                <span>An early, small sample from Prominelle scans saved before 11 October, from our earlier pipeline. It is not ChatGPT data. Read it as a direction, not a benchmark.</span>
              </p>
            ) : null}
            <nav aria-label="On this page">
              <ol className="flex flex-wrap gap-2">
                {contents.map((c, k) => (
                  <li key={c.href}>
                    <a
                      href={c.href}
                      className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 text-body-13 text-ink-secondary transition-colors hover:border-white/[0.16] hover:text-ink"
                    >
                      <span className="numeric text-[11px] text-accent">{String(k + 1).padStart(2, "0")}</span>
                      {c.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>
      }
      closingTitle="See what ChatGPT says about your brand."
      closingSub="Your first scan asks the real ChatGPT app your buyer questions and shows every answer, next to the pages it cites. One domain, a few minutes, free account."
      closingId="domain-research"
      wide
    >
      <Section id="chatgpt-first-pick" label="New study" note="31 December 2026" className="scroll-mt-16">
        <SectionHeader
          title="ChatGPT’s first pick changes when you ask again."
          sub={`We asked the same questions more than once. The tool named first changed in ${first.changed} of ${first.topics.length} categories.`}
        />
        <Link href={FIRST_PICK_PATH} className="btn-primary mt-8 inline-flex min-h-11 items-center rounded-[10px] px-5 text-body-15 font-[500]">
          See every category
        </Link>
      </Section>
      <Section id="chatgpt-software-picks" label="Study" note="26 December 2026" className="scroll-mt-16">
        <SectionHeader
          title="Which sites does ChatGPT use to recommend software?"
          sub={`We saved ${picks.answers} answers in ${picks.topics.length} categories. ${picks.fresh} of the ${picks.dated} source sites we could date were registered in 2026.`}
        />
        <Link href={STUDY_PATH} className="btn-primary mt-8 inline-flex min-h-11 items-center rounded-[10px] px-5 text-body-15 font-[500]">
          Read the study and get the data
        </Link>
      </Section>
      <Section id="prominelle-baseline" index="01" label="Our own check" note="12 December 2026">
        <SectionHeader
          title="ChatGPT named us in 0 of 8 answers."
          sub="We were called Spotlit when we ran this. We asked eight AI visibility buyer questions in the real ChatGPT app from the US, in natural search mode. The set included ‘Best AI visibility tool for B2B SaaS’ and ‘Best Profound alternative for a SaaS’."
        />
        <p className="mt-5 max-w-prose text-body-15 text-ink-secondary">
          This is one baseline for one market and question set. To measure progress, we can repeat those questions after each change and record how often ChatGPT names us.
        </p>
        <p className="mt-3 max-w-prose text-body-15 text-ink-secondary">
          Want the same check for your brand?{" "}
          <Link href="/tools/chatgpt-visibility-checker" className="text-accent underline underline-offset-4 hover:text-accent-hover">
            Check your ChatGPT visibility free
          </Link>{" "}
          or read{" "}
          <Link href="/blog/check-if-chatgpt-recommends-your-saas" className="text-accent underline underline-offset-4 hover:text-accent-hover">
            how to check if ChatGPT recommends your SaaS
          </Link>
          . For other SaaS categories, see our{" "}
          <Link href="/shortlists" className="text-accent underline underline-offset-4 hover:text-accent-hover">
            ChatGPT Shortlists
          </Link>
          .
        </p>
      </Section>
      {data && s && (
        <Section id="findings" index={n(1)} label="Findings" note="tied to the data" className="scroll-mt-16">
          <SectionHeader title="What we found" sub="Three findings, each tied to the data behind it." />
          <Reveal className="mt-12">
            <ol className="flex flex-col gap-4">
              <Finding
                n={1}
                title={
                  s.moved > 0
                    ? "Same question, same pipeline, different placement."
                    : "Positions held steady in this sample."
                }
                detail={
                  s.moved > 0 ? (
                    <>
                      The brand&apos;s position moved between runs for{" "}
                      <span className="numeric text-ink">{s.moved} of {data.totalQuestions}</span>{" "}
                      question–domain pairs, and at{" "}
                      <span className="numeric text-ink">{variancePct}%</span> of
                      the domains measured.
                    </>
                  ) : (
                    <>No question–domain pair showed a position change across runs.</>
                  )
                }
                source={
                  <>
                    Prominelle scan database — {data.totalRuns} runs across{" "}
                    {data.totalDomains} domains, {monthYear}. Position spread
                    computed from min/max position across {s.runLabel}-run
                    repeat sets, same pipeline.
                  </>
                }
              />
              <Finding
                n={2}
                title={mentionTitle}
                detail={
                  <>
                    {s.mixed === 0 ? (
                      <>
                        Every pair was all-or-nothing: named on every run (
                        <span className="numeric text-ink">{s.always}</span>) or on
                        none (<span className="numeric text-ink">{s.never}</span>).
                      </>
                    ) : (
                      <>
                        <span className="numeric text-ink">{s.mixed} of {data.totalQuestions}</span>{" "}
                        pairs named the brand on some runs but not others.
                      </>
                    )}{" "}
                    Average mention rate across all measured pairs:{" "}
                    <span className="numeric text-ink">{avgPct}%</span>.
                  </>
                }
                source={
                  <>
                    Mean of mention_rate across {data.totalQuestions}{" "}
                    question–domain pairs.
                  </>
                }
              />
              <Finding
                n={3}
                title="One run is a sample, not a measurement."
                detail="Without repeat runs, you cannot distinguish signal from noise."
                source="Statistical inference — a sample of 1 has no variance estimate. This is not a finding; it is a mathematical fact."
              />
            </ol>
          </Reveal>
        </Section>
      )}

      {data && s && (
        <Section id="charts" index={n(2)} label="Data" note="distributions" className="scroll-mt-16">
          <SectionHeader
            title="How the answers moved"
            sub="How mention rates and position spreads fall across every measured question–domain pair."
          />
          <div className="mt-12">
            <VarianceCharts
              mentionRateDistribution={s.mentionRateDistribution}
              positionSpreadDistribution={data.positionSpreadDistribution}
            />
          </div>
        </Section>
      )}

      <Section id="takeaways" index={n(3)} label="Takeaways" note="recommendations, not findings" className="scroll-mt-16">
        <SectionHeader
          title="What to do with this"
          sub="If you report AI visibility to clients, this is how we would use it. These are our recommendations, not findings."
        />
        <Reveal className="mt-12">
          <ul className="grid gap-px overflow-hidden rounded-[20px] border border-white/[0.07] bg-white/[0.06] md:grid-cols-3">
            {TAKEAWAYS.map((t) => (
              <li key={t.title} className="flex flex-col gap-4 bg-bg p-6 sm:p-7">
                <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-accent/15">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </span>
                <div>
                  <h3 className="text-body-17 font-[500] text-ink">{t.title}</h3>
                  <p className="mt-1.5 text-body-15 text-ink-secondary">{t.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </Section>

      <Section id="method" index={n(4)} label="Method" note="same questions, repeated" className="scroll-mt-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <SectionHeader
              title="How we measured"
              sub="Same questions, repeated through our earlier pipeline, recorded on every run."
            />
            <div className="mt-10">
              <MethodFlow runs="3–5" />
            </div>
          </div>
          <div className="flex flex-col gap-4 lg:pt-4">
            <Reveal>
              <dl className="grid gap-4">
                <div className="window p-5 sm:p-6">
                  <dt className="text-body-15 font-[550] text-ink">Mention rate</dt>
                  <dd className="mt-2 text-body-15 text-ink-secondary">
                    What fraction of runs mentioned the brand. Mentioned 3 out of
                    5 times ={" "}
                    <span className="numeric text-ink">60%</span>.
                  </dd>
                </div>
                <div className="window p-5 sm:p-6">
                  <dt className="text-body-15 font-[550] text-ink">Position spread</dt>
                  <dd className="mt-2 text-body-15 text-ink-secondary">
                    The min–max range of where the brand appeared. Position 2 on
                    one run and 5 on another = a spread of{" "}
                    <span className="numeric text-ink">3</span>.
                  </dd>
                </div>
              </dl>
            </Reveal>
            <p className="text-body-15 text-ink-secondary">
              The data on this page is aggregated across all domains in our
              scan database that have repeat-run data.
            </p>
          </div>
        </div>
      </Section>

      <Section id="limits" index={n(5)} label="Limits" note="read before quoting" className="scroll-mt-16">
        <SectionHeader
          title="Material limitations"
          sub="What this data can and can't support. Read these before quoting any number above."
        />
        <Reveal className="mt-12">
          <ul className="overflow-hidden rounded-[18px] border border-white/[0.07] bg-white/[0.02]">
            {LIMITS.map((l) => (
              <li key={l.title} className="border-b border-white/[0.06] px-5 py-5 last:border-0 sm:px-6">
                <p className="text-body-15 text-ink-secondary">
                  <strong className="font-[550] text-ink">{l.title}</strong>{" "}
                  {l.body}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-body-13 text-ink-muted">
            {refreshed ? <>Data generated {refreshed}</> : "Data generation date unavailable"}{" "}
            · Prominelle by ReachFlow
          </p>
        </Reveal>
      </Section>
    </PageShell>
  );
}
