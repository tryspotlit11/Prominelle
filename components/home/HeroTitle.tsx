import type { CSSProperties } from "react";

/* The promise, with the buyer in it (founder, 25 Dec: the title must say at
   a glance that Prominelle is made for SaaS, web apps and online businesses).

   Line two walks through who it is for and settles on the last one. It is
   CSS only (globals.css .hero-who), runs once and stops, and the words are
   drawn from data-t, so search engines and screen readers get one clean
   sentence instead of four copies. The first line is real text and paints
   at once: it stays the page's LCP. */
const WHO = ["your SaaS.", "your web app.", "your B2B product.", "your online business."];

export default function HeroTitle() {
  return (
    <h1 className="rise-lcp hero-title text-ink">
      Get AI to recommend{" "}
      <span className="sr-only">your SaaS, web app or online business.</span>
      <span aria-hidden className="hero-who">
        {WHO.map((t, i) => (
          <span key={t} data-t={t} style={{ "--i": i } as CSSProperties} />
        ))}
      </span>
    </h1>
  );
}
