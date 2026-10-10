"use client";

import * as m from "motion/react-m";
import Reveal from "@/components/motion/Reveal";
import SectionHead from "@/components/home/SectionHead";
import Favicon from "@/components/home/Favicon";
import { DEMO_SCAN } from "@/lib/demo-data";

const RANKED = [
  { name: DEMO_SCAN.brandName, score: DEMO_SCAN.score, you: true },
  ...Object.entries(DEMO_SCAN.competitorScores).map(([name, score]) => ({
    name,
    score,
    you: false,
  })),
].sort((a, b) => b.score - a.score);

/* What the report contains, as four small, real previews rather than four
   icons with captions. A bento, but each tile earns its space by showing
   the actual output. */
export default function Deliverables() {
  return (
    <section className="px-5 py-24 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          align="center"
          eyebrow="What you get"
          title="Everything in one report."
          sub="Where you stand, which pages the answers came from, where to get listed first, and the searches AI ran along the way."
        />

        <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-6">
          {/* score */}
          <Tile className="md:col-span-3" title="Visibility score" blurb="Where you rank against your competitors.">
            <div className="flex flex-col items-start gap-6 min-[420px]:flex-row min-[420px]:items-center">
              <Ring value={DEMO_SCAN.score} />
              <div className="w-full min-w-0 flex-1">
                <p className="text-body-15 text-ink">
                  #{DEMO_SCAN.rank} of {DEMO_SCAN.totalInCategory}
                  <span className="text-ink-muted"> in {DEMO_SCAN.category}</span>
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {RANKED.map((r, i) => (
                    <li key={r.name} className="grid grid-cols-[6.5rem_1fr_1.75rem] items-center gap-3 text-body-13">
                      <span className={`truncate ${r.you ? "font-[550] text-spot" : "text-ink-secondary"}`}>
                        {r.name}
                      </span>
                      <span className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                        <m.span
                          className={`block h-full rounded-full ${r.you ? "bg-spot" : "bg-white/35"}`}
                          style={{ transformOrigin: "left" }}
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: r.score / 100 }}
                          viewport={{ once: true, amount: 0.6 }}
                          transition={{ duration: 0.8, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </span>
                      <span className={`numeric text-right ${r.you ? "text-spot" : "text-ink-muted"}`}>
                        {r.score}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Tile>

          {/* sources */}
          <Tile className="md:col-span-3" title="Source list" blurb="Every page the answers cited, with links.">
            <ul className="flex flex-col">
              {DEMO_SCAN.sourceList.slice(0, 5).map((s) => (
                <li key={s.domain} className="flex items-center gap-3 border-b border-white/[0.05] py-2.5 last:border-0">
                  <Favicon domain={s.domain} size={18} />
                  <span className="min-w-0 flex-1 truncate text-body-15 text-ink">{s.domain}</span>
                  <span className="numeric text-body-13 text-ink-faint">{s.citationCount}×</span>
                  <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-ink-muted">
                    Missing
                  </span>
                </li>
              ))}
            </ul>
          </Tile>

          {/* worklist */}
          <Tile className="md:col-span-4" title="Your worklist" blurb="Pages to get listed on, ranked by how often AI cites them.">
            <ol className="grid gap-2 sm:grid-cols-2">
              {DEMO_SCAN.gaps.slice(0, 4).map((g, i) => (
                <li
                  key={g.domain}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3"
                >
                  <span className="numeric flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-[12px] font-[550] text-accent">
                    {i + 1}
                  </span>
                  <Favicon domain={g.domain} size={18} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-15 text-ink">{g.domain}</span>
                    <span className="block truncate text-[12px] text-ink-faint">{g.titles[0]}</span>
                  </span>
                  <span className="numeric shrink-0 text-body-13 text-ink-muted">{g.citationCount}×</span>
                </li>
              ))}
            </ol>
          </Tile>

          {/* fan-out */}
          <Tile className="md:col-span-2" title="Search map" blurb="The web searches AI ran behind each question.">
            <div className="relative pl-4">
              <span aria-hidden className="absolute bottom-3 left-[5px] top-3 w-px bg-gradient-to-b from-accent/60 to-white/10" />
              <ul className="flex flex-col gap-2">
                {DEMO_SCAN.questions.slice(0, 3).map((q) => (
                  <li key={q.searchQuery} className="relative">
                    <span aria-hidden className="absolute -left-[14px] top-[11px] h-[7px] w-[7px] rounded-full border border-accent/70 bg-bg" />
                    <span className="block truncate rounded-lg bg-white/[0.04] px-3 py-2 text-body-13 text-ink-secondary">
                      {q.searchQuery}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Tile>
        </div>

        <Reveal className="mt-10 flex justify-center">
          <a
            href="/#how-it-works"
            className="btn-ghost group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-body-15 font-[500]"
          >
            See how it works
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </Reveal>
      </div>
    </section>
  );
}

function Tile({
  title,
  blurb,
  className = "",
  children,
}: {
  title: string;
  blurb: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal className={`surface-premium flex flex-col rounded-[20px] p-6 sm:p-7 ${className}`}>
      <div className="mb-6">
        <h3 className="text-title-20 text-ink">{title}</h3>
        <p className="mt-1 text-body-15 text-ink-muted">{blurb}</p>
      </div>
      <div className="flex flex-1 flex-col justify-center">{children}</div>
    </Reveal>
  );
}

/* Score ring — the arc draws itself in once, then stays still. */
function Ring({ value }: { value: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-[108px] w-[108px] shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgb(255 255 255 / 0.07)" strokeWidth="7" />
        <m.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - value / 100) }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="numeric text-title-32 text-ink">{value}</span>
        <span className="text-[11px] text-ink-faint">of 100</span>
      </div>
    </div>
  );
}
