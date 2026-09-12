import SplitHeadline from "@/components/motion/SplitHeadline";
import Reveal from "@/components/motion/Reveal";
import ScanForm from "@/components/sections/ScanForm";
import type { LedgerStats } from "@/lib/store";

export default function Hero({ stats }: { stats: LedgerStats | null }) {
  /* Only claim volume once there's volume worth claiming. Below the
     threshold the line is omitted entirely rather than padded. */
  const showProof = stats && stats.scanCount >= 25;

  return (
    /* No local background — AmbientField renders behind the whole page, so
       the hero simply lets it through instead of stacking a second field. */
    <section id="checker" className="relative px-6 pt-36 pb-24">
      <div className="relative mx-auto max-w-3xl">
        <Reveal className="flex justify-center">
          <div className="mb-9 inline-flex items-center gap-2.5 border border-hairline bg-surface/60 px-3.5 py-1.5 backdrop-blur-sm">
            <span className="dot-ping inline-block h-1.5 w-1.5 rounded-full bg-accent" />
            <span className="label-mono text-ink-secondary">
              ai visibility checker · live sources
            </span>
          </div>
        </Reveal>

        <SplitHeadline
          className="text-display-72 text-center text-ink"
          delay={0.15}
        >
          AI has already eaten your traffic. Find out how much.
        </SplitHeadline>

        <Reveal delay={520} className="mt-7">
          <p className="mx-auto max-w-[52ch] text-center text-body-17 text-ink-secondary">
            When someone asks ChatGPT about your category, it reads twelve
            other sites — not yours. Every answer without your name is a
            customer you already lost. ReachRadar shows you exactly which
            pages to get on.
          </p>
        </Reveal>

        <Reveal delay={640} className="mt-11">
          {/* corner ticks: the hero panel is the one thing on the page that
              earns them — see .ticks in globals.css */}
          <div className="glow-border ticks bg-surface/85 p-6 shadow-float sm:p-7">
            <ScanForm />
          </div>
        </Reveal>

        {showProof && (
          <Reveal delay={760} className="mt-7">
            <p className="label-mono numeric text-center text-ink-faint">
              {stats.scanCount.toLocaleString()} domains scanned
              {stats.categoryCount > 1 && (
                <> · {stats.categoryCount} categories mapped</>
              )}
            </p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
