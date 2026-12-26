import type { CSSProperties } from "react";
import Favicon from "@/components/home/Favicon";
import AiLogo from "@/components/app/AiLogo";
import Marquee from "@/components/ui/Marquee";

/* The problem, told in one sentence that lights up word by word as you
   scroll (Profound's best moment), with the real sites AI reads floating
   behind it and the questions buyers ask running underneath (Peec, Trakkr).

   Pure CSS: the frame is sticky inside a tall section, and each word's
   opacity runs on the section's view timeline (animation-timeline), so no
   JS ships for it. Browsers without scroll-driven animations, and anyone
   with reduced motion, simply see the full sentence (globals.css §9). */

const LINES = [
  "Buyers ask AI what to choose.",
  "It gives them a shortlist.",
  "Is your business on it?",
];

/* real sites that show up in AI answers, placed around the sentence */
const FIELD: { d: string; x: number; y: number; s: number; m?: boolean }[] = [
  { d: "reddit.com", x: 9, y: 22, s: 30 },
  { d: "g2.com", x: 22, y: 9, s: 24 },
  { d: "youtube.com", x: 86, y: 16, s: 30 },
  { d: "wikipedia.org", x: 73, y: 7, s: 22, m: true },
  { d: "linkedin.com", x: 93, y: 44, s: 22 },
  { d: "capterra.com", x: 5, y: 52, s: 22, m: true },
  { d: "techradar.com", x: 14, y: 66, s: 26 },
  { d: "zapier.com", x: 85, y: 63, s: 26 },
  { d: "trustpilot.com", x: 68, y: 70, s: 20, m: true },
  { d: "forbes.com", x: 31, y: 69, s: 20, m: true },
  { d: "pcmag.com", x: 40, y: 12, s: 18, m: true },
  { d: "hubspot.com", x: 58, y: 14, s: 20 },
];

/* Example questions from buyers comparing products and services. */
const QUESTIONS = [
  "Best CRM for a 10-person sales team?",
  "Mailchimp alternatives that are cheaper",
  "Linear vs Jira for a startup",
  "Best product analytics tool for B2B SaaS",
  "Which help desk software integrates with Slack?",
  "Best invoicing app for freelancers",
  "Best online coding courses for career changers",
  "Cheapest SOC 2 compliance software",
  "Best standing desks for small home offices",
  "Which marketplace is best for buying refurbished laptops?",
];

export default function WhyNow() {
  const words = LINES.flatMap((line, l) => line.split(" ").map((w) => ({ w, l })));
  const n = words.length;

  return (
    <section aria-label="Why it matters" className="why-now relative">
      <div className="why-now-frame">
        {/* the sources AI reads, faint, coming into focus as you scroll */}
        <div aria-hidden className="pointer-events-none absolute inset-0 mx-auto max-w-6xl">
          {FIELD.map((f, k) => (
            <span
              key={f.d}
              className={`why-src absolute ${f.m ? "hidden md:block" : ""}`}
              style={{ left: `${f.x}%`, top: `${f.y}%`, "--k": k } as CSSProperties}
            >
              <Favicon domain={f.d} size={f.s} className="rounded-[7px]" />
            </span>
          ))}
        </div>

        <div className="relative z-10 w-full max-w-4xl px-6 pb-24 text-center">
          <p className="eyebrow mb-5">Why it matters</p>
          <h2 className="text-display-64 text-ink">
            {LINES.map((line, l) => (
              <span key={l} className="block">
                {line.split(" ").map((w, j) => {
                  const k = words.findIndex((x) => x.l === l) + j;
                  const a = 4 + (k / n) * 62;
                  return (
                    <span key={j}>
                      <span
                        className="why-word"
                        style={{ animationRange: `contain ${a.toFixed(1)}% contain ${(a + 7).toFixed(1)}%` } as CSSProperties}
                      >
                        {w}
                      </span>{" "}
                    </span>
                  );
                })}
              </span>
            ))}
          </h2>
        </div>

        {/* the questions buyers really type */}
        <div className="absolute inset-x-0 bottom-[7vh] z-10 space-y-2.5">
          <p className="mb-3 text-center text-[12px] text-ink-faint">Questions buyers ask AI</p>
          {[QUESTIONS.slice(0, 5), QUESTIONS.slice(5)].map((row, r) => (
            <Marquee key={r} className={r === 1 ? "marquee-reverse" : ""}>
              {row.map((q, k) => (
                <span
                  key={q}
                  className="mx-1.5 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/[0.08] bg-white/[0.03] py-1.5 pl-2 pr-3.5 text-body-13 text-ink-secondary"
                >
                  <AiLogo engine={["chatgpt", "google_ai_mode", "gemini"][k % 3]} size={16} />
                  {q}
                </span>
              ))}
            </Marquee>
          ))}
        </div>
      </div>
    </section>
  );
}
