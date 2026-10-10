import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import HomeHero from "@/components/home/HomeHero";
import SourceStrip from "@/components/home/SourceStrip";
import AnswerStory from "@/components/home/AnswerStory";
import Pillars from "@/components/home/Pillars";
import Audiences from "@/components/home/Audiences";
import Evidence from "@/components/home/Evidence";
import ToolsStrip from "@/components/home/ToolsStrip";
import HomeFAQ from "@/components/home/HomeFAQ";
import ClosingCTA from "@/components/home/ClosingCTA";
import Spotlight from "@/components/home/Spotlight";
import Section from "@/components/site/Section";
import { getLedgerStats } from "@/lib/store";

/* Ledger stats are read on the server so the Supabase client stays out of
   the browser bundle. Recomputed at most every 10 minutes. */
export const revalidate = 600;

/* Homepage v2 (1 Oct 2026), built from the five-competitor website
   teardown: hero + live product → how it works (pinned) → the platform in
   four product rows → brands | agencies → evidence → free tools → FAQ →
   closing scan. Every section shows real product UI, labelled as sample. */
export default async function Home() {
  const stats = await getLedgerStats();

  return (
    <div className="home">
      <Navbar />
      <Spotlight />

      <main id="main">
        <HomeHero stats={stats} />

        {/* real sources from our own scans (hidden until there's data) */}
        <SourceStrip stats={stats} />

        {/* the one pinned, scroll-driven moment. Never .cv-auto:
            ScrollTrigger measures it and everything above it. */}
        <AnswerStory />

        {/* .cv-auto: skipped by layout/paint until near the viewport */}
        <div className="cv-auto">
          <Section index="02" label="Platform" note="track · understand · fix · prove">
            <Pillars />
          </Section>
        </div>

        <div className="cv-auto">
          <Section index="03" label="Who it's for" note="brands and agencies">
            <Audiences />
          </Section>
        </div>

        <div className="cv-auto">
          <Section index="04" label="Evidence" note="method and limits, dated">
            <Evidence />
          </Section>
        </div>

        <div className="cv-auto">
          <Section index="05" label="Free tools" note="no account needed">
            <ToolsStrip />
          </Section>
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
