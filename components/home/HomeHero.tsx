import SplitHeadline from "@/components/motion/SplitHeadline";
import Reveal from "@/components/motion/Reveal";
import ScanForm from "@/components/sections/ScanForm";
import HeroGlobe from "@/components/home/HeroGlobe";
import AppDemo from "@/components/home/AppDemo";
import Link from "next/link";
import Favicon from "@/components/home/Favicon";
import { CTA } from "@/lib/site-data";
import type { LedgerStats } from "@/lib/store";

/* Hero composition, top to bottom: one light from above, the promise, the
   single input, then the planet's horizon with the live product window
   rising out of it. The reader's eye never has more than one thing to do. */
export default function HomeHero({ stats }: { stats: LedgerStats | null }) {
  /* Only claim volume once there's volume worth claiming. Below the
     threshold the line is omitted entirely rather than padded. */
  const showProof = stats && stats.scanCount >= 500;

  return (
    <section id="checker" className="hero-fit relative overflow-hidden pb-16 sm:pb-20">
      {/* the light the page is lit by */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[760px]"
        style={{
          background:
            "radial-gradient(55% 60% at 50% 0%, rgb(214 227 255 / 0.065), transparent 72%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-px w-[min(900px,90vw)] -translate-x-1/2"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgb(214 227 255 / 0.383), transparent)",
        }}
      />

      {/* lg+: this block is at least as tall as the screen minus a 180px peek
          of the product window, so on every laptop height the globe horizon
          fills the gap and the dashboard's title bar shows at the fold (it
          read as "just a planet" on 13-15 inch screens). Its bottom padding
          (44px) is the least breathing room above the horizon, which replaces
          the old fixed gap from lg up. Capped for very tall screens. */}
      <div className="relative z-10 mx-auto max-w-4xl px-5 pt-[var(--hero-pt)] text-center sm:px-6 lg:min-h-[min(calc(100svh-180px),880px)] lg:pb-[var(--hero-pb)]">
        <Reveal load className="flex justify-center">
          <span className="mb-[var(--hero-s1)] inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.03] py-1 pl-1.5 pr-3.5 text-body-13 text-ink-secondary backdrop-blur-sm">
            <Favicon domain="chatgpt.com" size={18} className="rounded-full" />
            For SaaS, web apps &amp; online businesses
          </span>
        </Reveal>

        {/* Two-tone title (Peec, Profound): the promise in white, the
            contrast in grey. One read gives the whole idea. */}
        {/* The grey line carries the words buyers search for ("AI
            visibility for SaaS"), so the H1 says what Spotlit is, not only
            the promise (SEO v3, 16 Dec 2026). */}
        <SplitHeadline className="text-display-72 text-ink">
          Get on ChatGPT&apos;s shortlist.
          <span className="block text-ink-muted">AI visibility for SaaS.</span>
        </SplitHeadline>

        <Reveal load delay={140} className="mt-[var(--hero-s2)]">
          <p className="mx-auto max-w-[48ch] text-body-17 leading-[var(--hero-lh)] text-ink-secondary">
            See who ChatGPT recommends, get fixes ready to ship, and measure what changes on the same buyer questions.
          </p>
        </Reveal>

        <Reveal load delay={220} className="mx-auto mt-[var(--hero-s3)] max-w-[480px] text-left">
          <ScanForm />
          <p className="mt-4 text-center text-body-13 text-ink-muted">
            Want to look first?{" "}
            <Link href={CTA.secondaryHref} className="font-[500] text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">
              {CTA.secondary}
            </Link>
          </p>
        </Reveal>

        {showProof && (
          <Reveal load delay={300} className="mt-6">
            <p className="numeric text-body-13 text-ink-faint">
              {stats.scanCount.toLocaleString()} domains scanned
              {stats.categoryCount > 1 && (
                <> · {stats.categoryCount} categories mapped</>
              )}
            </p>
          </Reveal>
        )}
      </div>

      {/* horizon + product. The globe canvas starts above the window so its
          horizon (and the signal arcs) sit in the gap under the input. */}
      <div className="relative mt-[var(--hero-gap)] lg:mt-0">
        <div className="pointer-events-none absolute inset-x-0 -top-[420px] h-[1320px]">
          <HeroGlobe gl horizon={320} arcLift={6} className="fade-edges" />
        </div>
        <Reveal className="cv-auto relative z-10 mx-auto max-w-6xl px-3 sm:px-6">
          <AppDemo />
          <p className="mt-5 text-center text-body-13 text-ink-faint">
            The real Spotlit dashboard · sample data for a fictional brand.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
