import type { ReactNode } from "react";
import Wordmark from "@/components/chrome/Wordmark";
import Card from "@/components/ui/Card";

export default function AuthShell({
  variant = "split",
  eyebrow,
  title,
  description,
  points,
  children,
}: {
  variant?: "split" | "centered";
  eyebrow: string;
  title: string;
  description: string;
  points: { label: string; body: string }[];
  children: ReactNode;
}) {
  if (variant === "centered") {
    return (
      <main className="min-h-screen px-5 py-5 sm:px-6">
        <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-6xl flex-col gap-6 pt-2 sm:pt-5">
          <div className="flex items-center justify-between gap-3">
            <Wordmark />
            <a
              href="/"
              className="label-mono text-ink-faint transition-colors hover:text-ink"
            >
              back to home
            </a>
          </div>

          <div className="flex flex-1 items-center justify-center">
            <Card variant="plate" className="w-full max-w-[30rem] p-6 sm:p-8">
              {children}
            </Card>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-5 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 pt-2 sm:pt-5">
        <div className="flex items-center justify-between gap-3">
          <Wordmark />
          <a
            href="/"
            className="label-mono text-ink-faint transition-colors hover:text-ink"
          >
            back to home
          </a>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_26rem]">
          <Card variant="raised" className="ticks overflow-hidden p-6 sm:p-8">
            <p className="label-mono text-accent">{eyebrow}</p>
            <h1 className="mt-4 max-w-[12ch] text-display-48 text-ink">
              {title}
            </h1>
            <p className="mt-4 max-w-xl text-body-17 text-ink-secondary">
              {description}
            </p>

            <div className="mt-8 grid gap-3">
              {points.map((point) => (
                <div
                  key={point.label}
                  className="border border-hairline bg-surface-alt px-4 py-4"
                >
                  <p className="label-mono text-ink-faint">{point.label}</p>
                  <p className="mt-2 text-body-15 text-ink-secondary">
                    {point.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3 text-body-13 text-ink-faint">
              <span className="border border-hairline px-3 py-2">
                secure Supabase session
              </span>
              <span className="border border-hairline px-3 py-2">
                saved reports
              </span>
              <span className="border border-hairline px-3 py-2">
                ready for dashboard
              </span>
            </div>
          </Card>

          <Card variant="plate" className="p-6 sm:p-7">
            {children}
          </Card>
        </div>
      </div>
    </main>
  );
}
