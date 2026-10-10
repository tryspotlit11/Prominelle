import type { ReactNode } from "react";
import Link from "next/link";
import Wordmark from "@/components/chrome/Wordmark";

/* The frame every scan-flow screen shares (including the Account step on
   the auth pages): a full-width header — wordmark left, "Back to home" far
   right — over a two-half page. The left half holds one step at a time;
   the right half is a full-bleed stage that builds the product from the
   visitor's answers. Below lg the stage is dropped and the form is the
   page. */
export default function FlowShell({
  progress,
  stage,
  children,
}: {
  /** The step indicator, rendered above the step. */
  progress?: ReactNode;
  /** The right-half visual (desktop only). */
  stage: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-bg lg:grid lg:grid-cols-2">
      <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <Wordmark />
        <Link
          href="/"
          className="rounded-full border border-white/[0.1] bg-bg/60 px-3.5 py-1.5 text-body-13 font-[500] text-ink-secondary backdrop-blur transition-colors hover:border-white/[0.18] hover:text-ink"
        >
          Back to home
        </Link>
      </header>

      <main className="relative flex min-h-screen flex-col px-5 pb-12 pt-24 sm:px-8 lg:px-12 lg:pt-28 xl:px-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
          style={{ background: "radial-gradient(60% 70% at 30% 0%, rgb(214 227 255 / 0.04), transparent 70%)" }}
        />
        <div className="relative mx-auto flex w-full max-w-[34rem] flex-1 flex-col justify-center">
          {progress && <div className="mb-9">{progress}</div>}
          {children}
        </div>
      </main>

      <aside aria-hidden className="relative hidden lg:block">
        <div className="sticky top-0 h-screen">{stage}</div>
      </aside>
    </div>
  );
}

/* Compact step indicator: "Step 2 of 5 · Competitors" over a segmented
   bar. Fewer words than a labelled stepper, and it never wraps. */
export function StepBar({ index, total, label }: { index: number; total: number; label: string }) {
  return (
    <div>
      <p className="text-body-13 text-ink-muted">
        Step {index} of {total} <span aria-hidden>·</span>{" "}
        <span className="text-ink-secondary">{label}</span>
      </p>
      <div className="mt-2.5 flex gap-1.5" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
              i < index ? "bg-accent" : "bg-white/[0.08]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
