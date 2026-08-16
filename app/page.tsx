import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import Hero from "@/components/sections/Hero";
import Ledger from "@/components/sections/Ledger";
import Gatekeepers from "@/components/sections/Gatekeepers";
import TheArtifact from "@/components/sections/TheArtifact";
import TheGap from "@/components/sections/TheGap";
import HowItWorks from "@/components/sections/HowItWorks";
import Method from "@/components/sections/Method";
import FAQ from "@/components/sections/FAQ";
import FinalCTA from "@/components/sections/FinalCTA";
import { getLedgerStats } from "@/lib/store";

/* Ledger stats are read on the server so the Supabase client stays out of
   the browser bundle. Recomputed at most every 10 minutes. */
export const revalidate = 600;

export default async function Home() {
  const stats = await getLedgerStats();

  return (
    <>
      <Navbar />

      {/* 1 · the console */}
      <Hero stats={stats} />

      {/* 2 · real gatekeeper domains, scrolling */}
      <Ledger stats={stats} />

      {/* 3 · the thesis — signature scroll moment #1 */}
      <Gatekeepers />

      {/* 4 · the deliverable — signature scroll moment #2, the only pin */}
      <TheArtifact />

      {/* 5 · the stakes */}
      <TheGap />

      {/* 6–8 · deliberately still, so 3 and 4 land */}
      <HowItWorks />
      <Method />
      <FAQ />

      <FinalCTA />
      <Footer />
    </>
  );
}
