import type { ReactNode } from "react";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import Reveal from "@/components/motion/Reveal";
import HeroGlobe from "@/components/home/HeroGlobe";
import Spotlight from "@/components/home/Spotlight";
import ClosingBand from "@/components/site/ClosingBand";

/* Shared frame for every marketing, resource and legal page (website v2).
   Hero: the homepage's light and the top of its planet, an indexed eyebrow,
   the title, one line, actions — then, like every competitor's page, an
   optional product visual straight under the hero. Body sits inside the
   blueprint rails. Every page ends on the same closing scan band. */
export default async function PageShell({
  eyebrow,
  title,
  subtitle,
  actions,
  planet = true,
  visual,
  crumbs,
  closing = true,
  closingTitle,
  closingSub,
  closingId = "domain-closing",
  wide = false,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Buttons under the subtitle. */
  actions?: ReactNode;
  /** The horizon under the hero. Off for long reading pages (legal). */
  planet?: boolean;
  /** The product shown right under the hero: a real screen (Shot) or a fragment. */
  visual?: ReactNode;
  /** A breadcrumb trail shown in place of the eyebrow label. */
  crumbs?: ReactNode;
  /** The closing scan band. Off where the page already is the scan. */
  closing?: boolean;
  closingTitle?: ReactNode;
  closingSub?: ReactNode;
  closingId?: string;
  /** Body column width: false = 5xl reading column, true = full rails. */
  wide?: boolean;
  children: ReactNode;
}) {
  const label = eyebrow.charAt(0).toUpperCase() + eyebrow.slice(1);

  return (
    <>
      <Navbar />
      <Spotlight />
      <main id="main" className="min-h-screen">
        <section
          className={`relative overflow-hidden px-5 pt-36 text-center sm:px-6 sm:pt-44 ${
            visual ? "pb-10" : planet ? "pb-44 sm:pb-52" : "pb-16 sm:pb-20"
          }`}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[640px]"
            style={{ background: "radial-gradient(55% 60% at 50% 0%, rgb(214 227 255 / 0.06), transparent 72%)" }}
          />
          <div aria-hidden className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-50" />
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-px w-[min(900px,90vw)] -translate-x-1/2"
            style={{ background: "linear-gradient(90deg, transparent, rgb(214 227 255 / 0.34), transparent)" }}
          />
          {planet && !visual && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[340px]">
              <HeroGlobe horizon={230} scale={0.72} arcLift={30} className="fade-edges" />
            </div>
          )}

          <Reveal load className="relative z-10 mx-auto max-w-3xl">
            {crumbs ?? (
              <p className="index-label">
                <b>[{label}]</b>
              </p>
            )}
            <h1 className="head-fade mx-auto mt-5 max-w-[20ch] text-display-64">{title}</h1>
            {subtitle && <p className="mx-auto mt-6 max-w-[56ch] text-body-17 text-ink-secondary">{subtitle}</p>}
            {actions && <div className="mt-9 flex flex-wrap items-center justify-center gap-3">{actions}</div>}
          </Reveal>
        </section>

        {visual && (
          <div className="relative px-4 pb-20 sm:px-6 sm:pb-28">
            {planet && (
              <div className="pointer-events-none absolute inset-x-0 -top-24 h-[520px]">
                <HeroGlobe horizon={150} scale={0.7} arcLift={20} className="fade-edges" />
              </div>
            )}
            <Reveal load delay={250} className={`relative z-10 mx-auto ${wide ? "max-w-6xl" : "max-w-5xl"}`}>
              {visual}
            </Reveal>
          </div>
        )}

        <div className="relative">
          <div className={wide ? "" : "px-5 pb-16 sm:px-6 sm:pb-20"}>
            <div className={wide ? "" : "mx-auto max-w-5xl"}>{children}</div>
          </div>
        </div>

        {closing && <ClosingBand title={closingTitle} sub={closingSub} inputId={closingId} />}
      </main>
      <Footer />
    </>
  );
}
