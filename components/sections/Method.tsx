import Reveal from "@/components/motion/Reveal";

const MEASURED = [
  "AI answers built from live web sources, not training data",
  "The exact domains cited in each answer, and how often",
  "Whether your brand is named, and where in the answer",
  "The buyer questions your category is judged on",
];

const NOT_MEASURED = [
  "ChatGPT, Claude, Perplexity, Copilot or Grok",
  "Sentiment, or how favourably you're described",
  "Historical trend — every scan is a point in time",
  "Paid placements or ads inside AI surfaces",
];

const CITED = [
  {
    stat: "84–93%",
    claim: "of AI citations point to third-party pages, not brand-owned domains",
    source: "Independent GEO citation studies, 2024–2025",
  },
  {
    stat: "~63%",
    claim: "of those citations are listicles and roundups",
    source: "Same corpus",
  },
];

/* Deliberately un-animated and deliberately narrow in its claims. Most tools
   in this category imply multi-engine coverage with a logo row; stating
   exactly one engine — and what we don't do — is the differentiator. */
export default function Method() {
  return (
    <section
      id="method"
      className="plate border-y border-hairline px-6 py-28 sm:py-32"
    >
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <p className="label-mono mb-4 text-accent">
            <span className="mr-2 inline-block h-1 w-1 -translate-y-[3px] rounded-full bg-accent align-middle" />
            method
          </p>
          <h2 className="text-title-32 max-w-[24ch] text-ink">
            What we measure — and what we don&apos;t.
          </h2>
          <p className="mt-5 max-w-[56ch] text-body-17 text-ink-secondary">
            We show you real sources from real searches — not a score pulled
            from training data. Every URL in your report came from a live web
            query, not a guess.
          </p>
        </Reveal>

        <Reveal delay={100} className="mt-12">
          <div className="grid gap-px overflow-hidden rounded-card border border-hairline bg-white/[0.06] sm:grid-cols-2">
            <div className="bg-bg p-6 sm:p-7">
              <p className="label-mono mb-5 text-accent">we measure</p>
              <ul className="flex flex-col gap-3.5">
                {MEASURED.map((m) => (
                  <li key={m} className="flex gap-3 text-body-15 text-ink-secondary">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mt-1 shrink-0" aria-hidden>
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-bg p-6 sm:p-7">
              <p className="label-mono mb-5 text-ink-faint">we don&apos;t</p>
              <ul className="flex flex-col gap-3.5">
                {NOT_MEASURED.map((m) => (
                  <li key={m} className="flex gap-3 text-body-15 text-ink-muted">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="mt-1 shrink-0 opacity-60" aria-hidden>
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>

        <Reveal delay={160} className="mt-8">
          <div className="rule-fade mb-7" />
          <p className="label-mono mb-5 text-ink-faint">why the source list</p>
          <dl className="grid gap-7 sm:grid-cols-2">
            {CITED.map((c) => (
              <div key={c.stat} className="flex gap-4">
                <dt className="text-title-32 numeric shrink-0 text-accent">
                  {c.stat}
                </dt>
                <dd>
                  <p className="text-body-15 text-ink-secondary">{c.claim}</p>
                  <p className="label-mono mt-1.5 text-ink-faint">{c.source}</p>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
