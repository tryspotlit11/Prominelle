import type { ReactNode } from "react";
import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { RankFragment, SourcesFragment, FixFragment, ProveFragment } from "@/components/site/fragments";

/* The product in four cards (Peec's feature bento, Trakkr's "See your share
   of AI search" pair): a three-word title, one line, and the real product
   view underneath, bleeding off the bottom of the card. Replaces the old
   four long alternating rows with spec tables (Pillars), which read as a
   wall of text next to the competitors. */
const CARDS: { title: string; line: string; href: string; cta: string; visual: ReactNode }[] = [
  {
    title: "See who ChatGPT names.",
    line: "Your place on the shortlist against every rival tool, for every buying question.",
    href: "/product/visibility",
    cta: "Visibility",
    visual: <RankFragment verdict />,
  },
  {
    title: "Find the pages it trusts.",
    line: "The roundups, G2 pages, Reddit threads and docs behind every answer.",
    href: "/product/sources",
    cta: "Sources",
    visual: <SourcesFragment limit={4} verdict />,
  },
  {
    title: "Ship 3 fixes a week.",
    line: "Ranked by impact, drafted for you: emails, pages and prompts for Cursor.",
    href: "/product/fix",
    cta: "Fix",
    visual: <FixFragment />,
  },
  {
    title: "Prove it worked.",
    line: "A receipt for every fix: named before, named after, in the real ChatGPT app.",
    href: "/product/fix",
    cta: "Proof",
    visual: <ProveFragment />,
  },
];

export default function Bento() {
  return (
    <section id="product" aria-labelledby="bento-title" className="px-4 sm:px-6">
      <div className="rails px-5 py-24 sm:px-10 sm:py-32">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">The product</p>
          <h2 id="bento-title" className="head-fade mt-3 text-display-64">
            See it. Fix it. Prove it.
          </h2>
          <p className="mx-auto mt-4 max-w-[44ch] text-body-17 text-ink-secondary">
            Where ChatGPT puts your product today, and exactly what moves it up.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-4 md:grid-cols-2">
          {CARDS.map((c, k) => (
            <Reveal key={c.title} className="h-full">
              <Link
                href={c.href}
                className="surface-premium group flex h-full flex-col overflow-hidden rounded-[22px] focus-visible:outline-offset-4"
              >
                <div className="flex items-start justify-between gap-4 p-6 pb-0 sm:p-8 sm:pb-0">
                  <div>
                    <p className="index-label">
                      <b>0{k + 1}</b> {c.cta}
                    </p>
                    <h3 className="mt-3 text-title-24 text-ink">{c.title}</h3>
                    <p className="mt-1.5 max-w-[38ch] text-body-15 text-ink-secondary">{c.line}</p>
                  </div>
                  <span
                    aria-hidden
                    className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.09] text-ink-muted transition-[color,border-color,transform] duration-300 group-hover:translate-x-0.5 group-hover:border-white/25 group-hover:text-ink"
                  >
                    →
                  </span>
                </div>
                {/* the product view rises out of the card's floor */}
                <div className="bento-visual relative mt-7 flex-1 px-4 sm:px-8">{c.visual}</div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
