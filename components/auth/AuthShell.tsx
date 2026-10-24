import type { ReactNode } from "react";
import Link from "next/link";
import Wordmark from "@/components/chrome/Wordmark";
import FlowShell, { StepBar } from "@/components/scan/FlowShell";
import RadarScope from "@/components/auth/RadarScope";
import ScanRecapLine from "@/components/auth/ScanRecapLine";
import ScanStage from "@/components/scan/ScanStage";

/* Auth pages share one calm frame. `split` (sign-in / sign-up) is built
   from four things only: a short title, the radar scope, the form, and
   three plain facts. Everything else was cut on purpose — the page has one
   job, and a wall of reassurance reads as the opposite of confident.

   `scanDomain` = the visitor came from the scan flow's Continue button, so
   this is that flow's Account step: same progress bar, their site at the
   centre of the scope, and the scan runs the moment they're in.

   `centered` is for the one-job screens: reset, verify, error. The form
   inside the card always owns the page's single h1. */
export default function AuthShell({
  variant = "split",
  title,
  subtitle,
  footnote,
  scanDomain = null,
  children,
}: {
  variant?: "split" | "centered";
  /** Short — one line on desktop. */
  title?: string;
  subtitle?: string;
  /** Small line under the card (centered variant). */
  footnote?: string;
  /** The domain whose scan is waiting on this sign-up/sign-in. */
  scanDomain?: string | null;
  children: ReactNode;
}) {
  const card = (
    <div className="surface-premium w-full rounded-[22px] p-6 sm:p-8">{children}</div>
  );

  /* Account step of the scan flow: the same split as /scan — the form on
     the left, the stage (their finding + what unlocks) on the right — so
     signing up reads as the next step, not a different site. */
  if (variant === "split" && scanDomain) {
    return (
      <FlowShell
        progress={<StepBar index={4} total={5} label="Account" />}
        stage={<ScanStage step="account" domain={scanDomain} />}
      >
        {title && <p className="text-title-32 text-ink">{title}</p>}
        {subtitle && <p className="mt-2 text-body-17 text-ink-secondary">{subtitle}</p>}
        <ScanRecapLine domain={scanDomain} />
        <div className="mt-7">{card}</div>
        <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-body-13 text-ink-muted">
          <li>First scan free, no card</li>
          <li>We never post as you</li>
          <li>Delete anytime</li>
        </ul>
      </FlowShell>
    );
  }

  return (
    <main className="relative min-h-screen overflow-x-clip px-5 pb-16 sm:px-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px]"
        style={{
          background:
            "radial-gradient(50% 60% at 30% 10%, rgb(214 227 255 / 0.06), transparent 70%)",
        }}
      />

      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 py-5 sm:py-6">
        <Wordmark />
        <Link
          href="/"
          className="rounded-md text-body-13 font-[500] text-ink-secondary transition-colors hover:text-ink"
        >
          Back to home
        </Link>
      </div>

      {variant === "centered" ? (
        <div className="relative mx-auto flex min-h-[calc(100vh-10rem)] max-w-[28rem] flex-col justify-center pt-4 pb-10">
          {card}
          {footnote && (
            <p className="mt-5 text-center text-body-13 text-ink-muted">{footnote}</p>
          )}
        </div>
      ) : (
        <>
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 pt-8 sm:pt-12 lg:min-h-[calc(100vh-14rem)] grid-cols-1 lg:grid-cols-[minmax(0,1fr)_27rem] lg:gap-20 lg:pt-6">
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="w-[min(15rem,62vw)] sm:w-[18rem] lg:w-[min(26rem,100%)]">
                <RadarScope />
              </div>
              {title && (
                <p className="mt-8 text-title-32 text-ink sm:text-display-48 lg:mt-10">
                  {title}
                </p>
              )}
              {subtitle && (
                <p className="mt-3 text-body-17 text-ink-secondary">{subtitle}</p>
              )}
            </div>

            <div>
              {card}
              <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-body-13 text-ink-muted">
                <li>Free, no card</li>
                <li>We never post as you</li>
                <li>Delete anytime</li>
              </ul>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
