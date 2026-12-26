import type { CSSProperties } from "react";
import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import InView from "@/components/site/InView";
import { SectionHeader, SampleTag } from "@/components/site/Section";
import { IconTile } from "@/components/site/SiteIcon";
import Favicon from "@/components/home/Favicon";
import { CTA } from "@/lib/site-data";

/* Both buyers, side by side (Peec splits every proof point Brands |
   Agencies). Each card has its own small product view. */
const CLIENTS = [
  { name: "Northwind Coffee", domain: "northwind.coffee", score: 41, d: 5 },
  { name: "Brightline Dental", domain: "brightline.dental", score: 28, d: 9 },
  { name: "Acme Email", domain: "acmeemail.com", score: 48, d: 6 },
];

export default function Audiences() {
  return (
    <>
      <SectionHeader title="Built for marketers. Ready for agencies." align="center" />
      <div className="mt-14 grid gap-4 lg:grid-cols-2">
        <Reveal className="surface-premium flex flex-col rounded-[22px] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <IconTile name="radar" />
            <p className="text-body-15 font-[550] text-ink">For brands</p>
          </div>
          <h3 className="mt-5 text-title-24 text-ink">Know why AI recommends someone else, and fix it.</h3>
          <ul className="mt-5 space-y-2.5 text-body-15 text-ink-secondary">
            {["Your buying questions, answered and scored", "The pages AI trusts in your category", "One ranked fix list, then proof"].map((t) => (
              <li key={t} className="flex gap-2.5">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <Link href={CTA.primaryHref} className="btn-primary inline-flex min-h-11 items-center rounded-[10px] px-5 text-body-15 font-[500]">
              {CTA.primary}
            </Link>
          </div>
        </Reveal>

        <Reveal className="surface-premium flex flex-col rounded-[22px] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <IconTile name="agency" />
            <p className="text-body-15 font-[550] text-ink">For agencies</p>
          </div>
          <h3 className="mt-5 text-title-24 text-ink">Scan a prospect, report to clients, prove the work.</h3>
          <InView className="mt-5 rounded-xl border border-white/[0.07] bg-black/25 p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[12px] text-ink-muted">Your brands</span>
              <SampleTag />
            </div>
            <ul className="space-y-1">
              {CLIENTS.map((c, k) => (
                <li key={c.name} className="fx-rise flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/[0.03]" style={{ "--i": k } as CSSProperties}>
                  <Favicon domain={c.domain} letter size={22} />
                  <span className="min-w-0 flex-1 truncate text-body-13 text-ink">{c.name}</span>
                  <span className="numeric text-body-13 text-ink">{c.score}</span>
                  <span className="numeric w-10 text-right text-[11px] text-[#7fd1a6]">
                    <span aria-hidden>▲</span>
                    {c.d}
                    <span className="sr-only"> up since last scan</span>
                  </span>
                </li>
              ))}
            </ul>
          </InView>
          <div className="mt-auto pt-8">
            <Link href="/agencies" className="btn-ghost inline-flex min-h-11 items-center gap-2 rounded-[10px] px-5 text-body-15 font-[500]">
              See Prominelle for agencies <span aria-hidden>→</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </>
  );
}
