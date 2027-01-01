import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { AiLogoStack } from "@/components/app/AiLogo";
import SiteIcon from "@/components/site/SiteIcon";
import { FACTS } from "@/lib/site-data";

/* Trust without borrowed logos (Trakkr's "Numbers you can defend", made
   honest for our size): three things anyone can check, and the one limit
   said out loud. Replaces the longer Evidence block. */
const POINTS = [
  {
    mark: <AiLogoStack size={18} />,
    title: "From the real AI apps",
    body: "ChatGPT, Google AI Mode and Gemini, the way your buyers see them: asked as a new visitor.",
  },
  {
    mark: <SiteIcon name="sources" size={20} className="text-ink" />,
    title: "Sources you can open",
    body: "Open any page AI cited in its answer. Check it yourself.",
  },
  {
    mark: <SiteIcon name="changelog" size={20} className="text-ink" />,
    title: "Same questions, every check",
    body: "Your questions stay the same, so every check compares like with like.",
  },
];

export default function RealAnswers() {
  return (
    <section aria-labelledby="real-title" className="px-4 sm:px-6">
      <div className="rails border-t border-white/[0.06] px-5 py-24 sm:px-10 sm:py-28">
        <Reveal className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <p className="eyebrow">Why trust it</p>
            <h2 id="real-title" className="head-fade mt-3 text-display-64">
              Real answers.
              <br />
              Nothing guessed.
            </h2>
          </div>
          <p className="max-w-[42ch] text-body-17 text-ink-secondary lg:justify-self-end lg:pb-2">
            Every number in Prominelle comes from an answer you can open and read.{" "}
            <Link href="/method" className="text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">
              How we check
            </Link>
          </p>
        </Reveal>

        <Reveal className="mt-12">
          <ul className="grid gap-px overflow-hidden rounded-[18px] border border-white/[0.07] bg-white/[0.06] md:grid-cols-3">
            {POINTS.map((p) => (
              <li key={p.title} className="bg-bg p-6 sm:p-7">
                <span className="inline-flex h-10 min-w-10 items-center justify-center rounded-[11px] px-2.5 border border-white/[0.08] bg-white/[0.03]">
                  {p.mark}
                </span>
                <h3 className="mt-5 text-title-20 text-ink">{p.title}</h3>
                <p className="mt-1.5 text-body-15 text-ink-secondary">{p.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12px] text-ink-faint">{FACTS.notMeasured}</p>
        </Reveal>
      </div>
    </section>
  );
}
