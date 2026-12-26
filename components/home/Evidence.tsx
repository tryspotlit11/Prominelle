import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/site/Section";
import SiteIcon from "@/components/site/SiteIcon";
import { FACTS } from "@/lib/site-data";

/* Evidence you can inspect instead of a score you must trust (Trakkr's
   strongest block). Every competitor we studied publishes numbers that
   contradict each other; this section is where Prominelle says plainly how
   answers are made, what we don't measure, and when this was last checked. */
const STEPS = [
  { n: "01", t: "We ask your buying questions", d: `${FACTS.questionsPerScan}, written for your market, frozen so re-scans compare like with like.` },
  { n: "02", t: "We record every answer", d: "Which brands are named, in what order, and every page each answer cited — with the URL." },
  { n: "03", t: "We ask again each week", d: "Answers vary run to run, so weekly re-checks ask the same questions. Trust the trend more than one scan." },
];

const MEASURE = ["Who AI names for your questions", "Every page each answer cited", "Your rank vs competitors, over time"];
const NOT = ["Perplexity, Gemini or Google AI, for now", "Traffic or revenue from AI answers", "Sentiment scores we can't explain"];

export default function Evidence() {
  return (
    <>
      <SectionHeader
        title="Evidence you can check."
        aside={
          <>
            Every answer comes from {FACTS.engine}. No hidden panel, no borrowed logos: open any cited page yourself.{" "}
            <Link href="/method" className="text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">
              Read the method
            </Link>
          </>
        }
      />

      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {STEPS.map((s, k) => (
          <Reveal key={s.n} className="surface-premium rounded-[20px] p-6" delay={k * 80}>
            <p className="index-label">
              <b>{s.n}</b>
            </p>
            <h3 className="mt-4 text-title-20 text-ink">{s.t}</h3>
            <p className="mt-2 text-body-15 text-ink-secondary">{s.d}</p>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.02] p-6">
          <p className="text-body-15 font-[550] text-ink">We measure</p>
          <ul className="mt-4 space-y-2.5">
            {MEASURE.map((m) => (
              <li key={m} className="flex gap-3 text-body-15 text-ink-secondary">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </span>
                {m}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[20px] border border-white/[0.07] p-6">
          <p className="text-body-15 font-[550] text-ink-secondary">We don&apos;t claim</p>
          <ul className="mt-4 space-y-2.5">
            {NOT.map((m) => (
              <li key={m} className="flex gap-3 text-body-15 text-ink-muted">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/[0.05]">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </span>
                {m}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      <Reveal className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { href: "/method", icon: "method" as const, t: "Method", d: "How each answer is made" },
          { href: "/research", icon: "research" as const, t: "Research", d: "What our data shows, with limits" },
          { href: "/compare", icon: "compare" as const, t: "Compare", d: "Honest side-by-side with rivals" },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="group flex items-center gap-3 rounded-2xl border border-white/[0.07] px-4 py-3.5 transition-colors hover:border-white/15 hover:bg-white/[0.03]">
            <SiteIcon name={c.icon} className="text-accent" />
            <span className="min-w-0 flex-1">
              <span className="block text-body-15 font-[500] text-ink">{c.t}</span>
              <span className="block text-body-13 text-ink-muted">{c.d}</span>
            </span>
            <span aria-hidden className="text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ink">→</span>
          </Link>
        ))}
      </Reveal>
      <p className="mt-6 text-body-13 text-ink-muted">Last reviewed {FACTS.lastReviewed}.</p>
    </>
  );
}
