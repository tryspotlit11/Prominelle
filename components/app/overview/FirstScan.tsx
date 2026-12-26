import Link from "next/link";
import { Icon } from "@/components/app/shell/icons";
import { btnPrimary, textLink } from "@/components/app/shell/styles";

const STEPS = [
  "Enter the brand's website. Prominelle finds its category and competitors.",
  "We ask ChatGPT your buyers' real questions and save its answers.",
  "See whether the answers name the brand, which sites they cite, and what to fix first.",
];

/* Empty state: one friendly first step, not an empty dashboard. */
export default function FirstScan() {
  return (
    <section
      aria-labelledby="overview-first-scan"
      className="rounded-[16px] border border-white/[0.07] bg-white/[0.02] p-6 sm:p-8"
    >
      <span
        aria-hidden
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/12 text-accent"
      >
        <Icon name="scan" size={20} />
      </span>
      <h2 id="overview-first-scan" className="mt-4 text-title-24 text-ink">
        Run your first scan
      </h2>
      <p className="mt-2 max-w-[56ch] text-body-15 text-ink-secondary">
        Once a scan is done, this page shows where the brand stands in AI
        answers, how it ranks against competitors, and the one fix to do next.
      </p>

      <ol role="list" className="mt-6 flex max-w-[56ch] flex-col gap-3">
        {STEPS.map((step, i) => (
          <li key={step} className="flex items-start gap-3 text-body-15 text-ink-secondary">
            <span
              aria-hidden
              className="numeric mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/[0.12] text-[12px] font-[550] text-ink"
            >
              {i + 1}
            </span>
            <span>
              <span className="sr-only">Step {i + 1}: </span>
              {step}
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link href="/scan" className={btnPrimary}>
          Run your first scan
          <Icon name="arrowRight" size={16} />
        </Link>
        <Link href="/#how-it-works" className={textLink}>
          See how it works
        </Link>
      </div>
    </section>
  );
}
