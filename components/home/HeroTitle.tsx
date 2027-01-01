import type { CSSProperties } from "react";

/* The promise, with the buyer in it (founder, 25 Dec: the title must say at
   a glance who Prominelle is made for; 31 Dec: SaaS, online brands and
   online businesses. Marketers are named in the label above and the line
   below, not here: founder, 2 Jan 2027).

   Line two walks through who it is for and settles on the last one. It is
   CSS only (globals.css .hero-who), runs once and stops, and the words are
   drawn from data-t, so search engines and screen readers get one clean
   sentence instead of three copies. The first line is real text and paints
   at once: it stays the page's LCP. */
const WHO = ["your SaaS.", "your online brand.", "your online business."];

export default function HeroTitle() {
  return (
    <h1 className="rise-lcp hero-title text-ink">
      Get AI to recommend{" "}
      <span className="sr-only">your SaaS, online brand or online business.</span>
      <span aria-hidden className="hero-who">
        {WHO.map((t, i) => (
          <span key={t} data-t={t} style={{ "--i": i } as CSSProperties} />
        ))}
      </span>
    </h1>
  );
}
