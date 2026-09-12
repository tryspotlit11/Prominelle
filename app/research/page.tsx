import type { Metadata } from "next";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import { getResearchAggregate } from "@/lib/research";
import VarianceCharts from "@/components/research/VarianceCharts";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "We asked AI the same question N times. Here's how much the answer moved. — ReachRadar",
  description:
    "Run-to-run variance in AI answers across real domains. Every claim has a source. Every limitation is stated.",
};

function StatBlock({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-card border border-hairline px-5 py-4">
      <p className="text-title-32 font-[710] tabular-nums text-ink">{value}</p>
      <p className="mt-1 text-body-13 text-ink-muted">{label}</p>
    </div>
  );
}

function ClaimRow({
  claim,
  source,
}: {
  claim: string;
  source: string;
}) {
  return (
    <div className="border-b border-hairline py-4 last:border-b-0">
      <p className="text-body-15 text-ink">{claim}</p>
      <p className="mt-1 text-body-13 text-ink-faint">{source}</p>
    </div>
  );
}

export default async function ResearchPage() {
  const data = await getResearchAggregate();

  return (
    <>
      <Navbar />

      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
        {/* Eyebrow */}
        <p className="label-mono text-accent">research</p>

        {/* Title */}
        <h1 className="mt-4 text-title-40 font-[710] leading-[1.1] text-ink sm:text-[48px]">
          We asked AI the same question{" "}
          <span className="text-accent">N</span> times.
          <br />
          Here&apos;s how much the answer moved.
        </h1>

        {/* Lede */}
        <p className="mt-6 max-w-2xl text-body-17 leading-relaxed text-ink-secondary">
          Most AI visibility tools run one prompt, once, and call the result
          your &ldquo;score.&rdquo; We ran the same prompts multiple times per
          domain to measure what that score actually means — and how much of it
          is just noise.
        </p>

        {/* Method */}
        <section className="mt-16">
          <h2 className="text-title-24 font-[650] text-ink">Method</h2>
          <div className="mt-4 space-y-4 text-body-15 leading-relaxed text-ink-secondary">
            <p>
              For each domain, we generate a frozen prompt set — the same
              questions, worded identically, locked on first scan. We then run
              each prompt {data?.dataPoints[0]?.runCount ?? 3}–5 times through
              the same search + answer pipeline (Tavily search → Gemini answer
              generation), recording whether the brand was mentioned and at what
              position in the answer, on every run.
            </p>
            <p>
              From these repeated runs we compute <strong>mention rate</strong>{" "}
              (what fraction of runs mentioned the brand) and{" "}
              <strong>position spread</strong> (the min–max range of where the
              brand appeared). A brand mentioned 3 out of 5 times has a 60%
              mention rate. A brand that appeared at position 2 on one run and
              position 5 on another has a position spread of 3.
            </p>
            <p>
              The data below is aggregated across all domains in our scan
              database that have repeat-run data.
            </p>
          </div>
        </section>

        {/* Stats */}
        {data && (
          <section className="mt-12">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatBlock
                value={String(data.totalDomains)}
                label="Domains measured"
              />
              <StatBlock
                value={String(data.totalQuestions)}
                label="Question-slot pairs"
              />
              <StatBlock
                value={String(data.totalRuns)}
                label="Total runs"
              />
              <StatBlock
                value={`${Math.round(data.varianceRate * 100)}%`}
                label="Domains with position variance"
              />
            </div>
          </section>
        )}

        {/* Charts */}
        {data && (
          <section className="mt-12">
            <h2 className="text-title-24 font-[650] text-ink">
              Distribution
            </h2>
            <p className="mt-2 text-body-15 text-ink-secondary">
              How mention rates and position spreads are distributed across all
              measured question-domain pairs.
            </p>
            <div className="mt-6">
              <VarianceCharts
                mentionRateDistribution={data.mentionRateDistribution}
                positionSpreadDistribution={data.positionSpreadDistribution}
              />
            </div>
          </section>
        )}

        {/* Findings — claim-to-source ledger */}
        <section className="mt-16">
          <h2 className="text-title-24 font-[650] text-ink">
            Findings
          </h2>
          <p className="mt-2 mb-6 text-body-15 text-ink-secondary">
            Each claim below is tied to the data source that supports it.
          </p>

          <div className="rounded-card border border-hairline px-5">
            <ClaimRow
              claim="AI answers are not deterministic. The same question, asked multiple times through the same pipeline, produces different brand mentions."
              source={`Source: ReachRadar scan database — ${data?.totalRuns ?? "N"} runs across ${data?.totalDomains ?? "N"} domains, ${new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}.`}
            />
            <ClaimRow
              claim={`${data ? Math.round(data.varianceRate * 100) : "N"}% of domains showed position variance — the brand appeared at different positions across runs of the same question.`}
              source={`Source: position spread computed from min/max position across ${data?.dataPoints[0]?.runCount ?? "N"}-run repeat sets, same pipeline.`}
            />
            <ClaimRow
              claim="A single-run visibility score is a sample, not a measurement. Without repeat runs, you cannot distinguish signal from noise."
              source="Source: statistical inference — a sample of 1 has no variance estimate. This is not a finding; it is a mathematical fact."
            />
            <ClaimRow
              claim={`Average mention rate across all measured pairs: ${data ? Math.round(data.avgMentionRate * 100) : "N"}%. Most brands are not mentioned in most AI answers about their category.`}
              source={`Source: mean of mention_rate across ${data?.totalQuestions ?? "N"} question-domain pairs.`}
            />
            <ClaimRow
              claim="No competitor in the sub-$500/mo AI visibility market stores run-to-run variance. They run 1 prompt × 1 model × 1 day = 1 data point."
              source="Source: ReachRadar competitive analysis — Otterly, Peec AI, Profound, Trakkr product pages and documentation reviewed August–September 2026."
            />
          </div>
        </section>

        {/* Material limitations */}
        <section className="mt-16">
          <h2 className="text-title-24 font-[650] text-ink">
            Material limitations
          </h2>
          <div className="mt-4 space-y-3 text-body-15 leading-relaxed text-ink-secondary">
            <p>
              <strong className="text-ink">Sample size.</strong> This data
              comes from our scan database, not a controlled study. The domains
              are self-selected (they ran a ReachRadar scan), not randomly
              sampled from the internet. The distribution may not represent all
              domains or all categories.
            </p>
            <p>
              <strong className="text-ink">Pipeline-specific.</strong> Our
              pipeline uses Tavily search → Gemini answer generation. A
              different search provider or LLM would produce different variance
              characteristics. We are measuring variance in our pipeline, not
              in &ldquo;AI&rdquo; generically.
            </p>
            <p>
              <strong className="text-ink">Repeat count.</strong> We run 3–5
              repeats per question. Higher repeat counts would produce tighter
              confidence intervals. The variance we report is itself an
              estimate.
            </p>
            <p>
              <strong className="text-ink">Temporal.</strong> All data is from
              scans run through the current version of the pipeline. AI model
              behaviour changes over time; this snapshot may not hold in six
              months.
            </p>
            <p>
              <strong className="text-ink">No causal claims.</strong> We
              record what we measured. We do not claim that any specific factor
              causes the observed variance.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="mt-16 rounded-card border border-hairline p-6 text-center sm:p-8">
          <p className="text-body-15 font-[510] text-ink">
            Want to see your own variance data?
          </p>
          <p className="mt-2 text-body-13 text-ink-muted">
            Run a free scan. We&apos;ll show you how often AI mentions your
            brand — and how much that number moves run to run.
          </p>
          <a
            href="/#checker"
            className="mt-4 inline-block rounded-control bg-accent px-6 py-2.5 text-body-13 font-[590] text-white transition-opacity hover:opacity-90"
          >
            Run your scan
          </a>
        </section>

        {/* Footer attribution */}
        <p className="mt-12 text-center text-[11px] text-ink-faint">
          Data generated {data?.generatedAt
            ? new Date(data.generatedAt).toLocaleDateString("en-US", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })
            : "—"}{" "}
          · ReachRadar by ReachFlow
        </p>
      </article>

      <Footer />
    </>
  );
}
