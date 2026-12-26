import type { Metadata } from "next";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import HomeHero from "@/components/home/HomeHero";
import SourceWall from "@/components/home/SourceWall";
import WhyNow from "@/components/home/WhyNow";
import BuiltFor from "@/components/home/BuiltFor";
import AnswerStory from "@/components/home/AnswerStory";
import Bento from "@/components/home/Bento";
import RealAnswers from "@/components/home/RealAnswers";
import HomePricing from "@/components/home/HomePricing";
import HomeFAQ from "@/components/home/HomeFAQ";
import ClosingCTA from "@/components/home/ClosingCTA";
import Spotlight from "@/components/home/Spotlight";
import { getLedgerStats } from "@/lib/store";

/* Ledger stats are read on the server so the Supabase client stays out of
   the browser bundle. Recomputed at most every 10 minutes. */
export const revalidate = 600;

/* Spelled out on purpose: the layout's "./" can resolve to "/index" when
   this page is rebuilt in the background (seen live on 26 Dec 2026). */
export const metadata: Metadata = { alternates: { canonical: "/" } };

/* Homepage v3 (30 Nov 2026), from a six-competitor design study (Profound,
   Peec, Trakkr, Otterly, RadarKit, Outrank; notes in
   marketing/competitors/2026-11-30-website-design-study/). One idea per
   screen, short titles, and real things only:

   hero (promise + the real app) → the sites ChatGPT cites (live data) →
   why it matters (scroll-lit sentence) → who it is for → how AI decides (pinned story) →
   See it. Fix it. Prove it. (product bento) → real answers (trust) →
   simple pricing → questions → closing scan with the report you get. */
export default async function Home() {
  const stats = await getLedgerStats();

  return (
    <div className="home">
      <Navbar />
      <Spotlight />

      <main id="main">
        <HomeHero stats={stats} />

        {/* real sources from our own scans (hidden until there's data).
            Not .cv-auto: the pinned story below measures everything above it. */}
        <SourceWall stats={stats} />

        {/* CSS sticky + scroll-driven words; no JS. Never .cv-auto: its
            sticky frame must lay out with the page. */}
        <WhyNow />

        {/* Who it is for, right after the problem. Not .cv-auto:
            it sits above the pinned story, which measures everything above it. */}
        <BuiltFor />

        {/* the one GSAP-pinned moment. Never .cv-auto: ScrollTrigger
            measures it and everything above it. */}
        <AnswerStory />

        {/* .cv-auto: skipped by layout/paint until near the viewport */}
        <div className="cv-auto">
          <Bento />
        </div>

        <div className="cv-auto">
          <RealAnswers />
        </div>

        <div className="cv-auto">
          <HomePricing />
        </div>

        <div className="cv-auto">
          <HomeFAQ />
          <ClosingCTA />
        </div>
      </main>
      <Footer />
    </div>
  );
}
