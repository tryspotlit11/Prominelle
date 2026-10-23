import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import ScanForm from "@/components/sections/ScanForm";
import { CTA, FACTS } from "@/lib/site-data";

/* The same last block on every page (all five competitors end every page
   with one repeated CTA band; Trakkr puts its domain box in it): one input,
   what you get, a way to look first. */
export default function ClosingBand({
  title = "See which pages AI trusts in your category.",
  sub = `One website, ${FACTS.scanTime}. You get the full source list even if AI never names you.`,
  inputId = "domain-closing",
}: {
  title?: React.ReactNode;
  sub?: React.ReactNode;
  /** unique per page so the label/input pair stays valid */
  inputId?: string;
}) {
  return (
    <section aria-label="Run a free scan" className="relative px-4 pb-24 sm:px-6 sm:pb-32">
      <div className="rails px-1 sm:px-6">
        <Reveal className="surface-premium relative overflow-hidden rounded-[28px] px-5 py-14 sm:px-12 sm:py-20">
          <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(60% 70% at 50% 0%, rgb(214 227 255 / 0.08), transparent 70%)" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2"
            style={{ background: "linear-gradient(90deg, transparent, rgb(214 227 255 / 0.51), transparent)" }}
          />
          <div className="relative grid items-center gap-10 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="text-center lg:text-left">
              <p className="index-label">
                <b>[→]</b> Free scan
              </p>
              <h2 className="head-fade mx-auto mt-4 max-w-[18ch] text-display-48 lg:mx-0">{title}</h2>
              <p className="mx-auto mt-5 max-w-[44ch] text-body-17 text-ink-secondary lg:mx-0">{sub}</p>
              <ul className="mx-auto mt-6 grid max-w-md gap-2 text-left text-body-15 text-ink-secondary lg:mx-0">
                {["Who AI names for your buying questions", "Every page each answer cited", "The pages to get listed on first"].map((t) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="mx-auto max-w-[480px] text-left lg:mx-0">
                <ScanForm inputId={inputId} />
              </div>
              <p className="mt-4 text-center text-body-13 text-ink-muted">
                Want to look first?{" "}
                <Link href={CTA.secondaryHref} className="font-[500] text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">
                  {CTA.secondary}
                </Link>
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
