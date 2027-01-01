import type { Metadata } from "next";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import HomeHero from "@/components/home/HomeHero";
import SourceWall from "@/components/home/SourceWall";
import WhyNow from "@/components/home/WhyNow";
import BuiltFor from "@/components/home/BuiltFor";
import ProductTour from "@/components/home/ProductTour";
import EasySetup from "@/components/home/EasySetup";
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

/* Homepage v4 (2 Jan 2027), from the Profound, Peec and Otterly study
   (marketing/competitors/2027-01-02-ui-ux-study/). Real things only: every
   screen is our own app with a real scan in it.

   hero (promise + the live dashboard) → the sites AI cites (live data) → why
   it matters → the product in four steps, one real screen each → how easy it
   is to start → who it is for → why trust it → pricing → questions →
   closing scan with the report you get. */
export default async function Home() {
  const stats = await getLedgerStats();

  return (
    <div className="home">
      <Navbar />
      <Spotlight />

      <main id="main">
        <HomeHero stats={stats} />

        {/* real sources from our own scans (hidden until there's data) */}
        <SourceWall stats={stats} />

        {/* CSS sticky + scroll-driven words; no JS. Never .cv-auto: its
            sticky frame must lay out with the page. */}
        <WhyNow />

        {/* not .cv-auto: "See how it works" jumps here, and jumping needs real heights */}
        <ProductTour />

        <div className="cv-auto">
          <EasySetup />
        </div>

        <div className="cv-auto">
          <BuiltFor />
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
