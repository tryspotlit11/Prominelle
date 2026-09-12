import type { ReactNode } from "react";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";

/* Shared shell for every free tool. The CTA at the bottom is the whole
   strategy: we gave away the artefact, so what we ask for is the scan
   that tells them whether it worked. */

export default function ToolPage({
  eyebrow,
  title,
  lede,
  honesty,
  children,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  honesty: string;
  children: ReactNode;
}) {
  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-24">
        <a
          href="/tools"
          className="label-mono text-ink-faint transition-colors hover:text-ink"
        >
          ← all tools
        </a>

        <p className="label-mono mt-6 text-accent">{eyebrow}</p>
        <h1 className="mt-3 text-title-40 font-[710] leading-[1.1] text-ink">
          {title}
        </h1>
        <p className="mt-4 text-body-17 leading-relaxed text-ink-secondary">
          {lede}
        </p>

        <div className="mt-10">{children}</div>

        {/* What this does and does not prove — same register as the rest
            of the product. */}
        <div className="mt-10 rounded-card border border-dashed border-hairline-strong p-4">
          <p className="label-mono mb-1.5 text-ink-faint">
            what this does and doesn&apos;t tell you
          </p>
          <p className="text-body-13 leading-relaxed text-ink-muted">
            {honesty}
          </p>
        </div>

        <div className="mt-8 rounded-card border border-hairline p-6 text-center">
          <p className="text-body-15 font-[510] text-ink">
            You have the fix. Did it work?
          </p>
          <p className="mx-auto mt-2 max-w-[46ch] text-body-13 text-ink-muted">
            Run a scan to record where you stand today. We ask AI the same
            frozen questions every week, so next week you can see what actually
            moved — and how much of it was just noise.
          </p>
          <a
            href="/#checker"
            className="mt-4 inline-block rounded-control bg-accent px-6 py-2.5 text-body-13 font-[590] text-white transition-opacity hover:opacity-90"
          >
            Run a free scan
          </a>
        </div>
      </main>

      <Footer />
    </>
  );
}
