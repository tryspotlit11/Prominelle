import Reveal from "@/components/motion/Reveal";
import ScanForm from "@/components/sections/ScanForm";
import HeroGlobe from "@/components/home/HeroGlobe";

/* Bookend: the same planet the page opened on, and the same single input,
   so the last thing a reader sees is the one thing to do. */
export default function ClosingCTA() {
  return (
    <section className="relative overflow-hidden px-5 pb-40 pt-28 sm:px-6 sm:pb-56 sm:pt-36">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[420px] sm:h-[480px]">
        <HeroGlobe horizon={300} scale={0.7} arcLift={30} className="fade-edges" />
      </div>

      <Reveal className="relative mx-auto max-w-xl text-center">
        <h2 className="head-fade text-display-64">
          See which pages AI trusts in your category.
        </h2>
        <p className="mx-auto mt-5 max-w-[42ch] text-body-17 text-ink-secondary">
          One domain, about 2 minutes, free account. You get the full source
          list even if AI never names you.
        </p>
        <div className="mx-auto mt-9 max-w-[480px] text-left">
          <ScanForm inputId="domain-closing" />
        </div>
      </Reveal>
    </section>
  );
}
