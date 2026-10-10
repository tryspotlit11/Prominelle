import PinnedStory from "@/components/home/PinnedStory";
import { Heading, SCENES, STEPS } from "@/components/home/AnswerStoryParts";

/* How it works, told as the thing itself happening. On desktop the section
   pins and scrolling walks through the five moments of an AI answer being
   built — question, searches, pages read, answer, fix — while the stage on
   the right shows each one. It is the one scroll-driven moment on the page,
   because it is the one idea that is easier to watch than to read.

   Scroll picks the step; the scene change itself is a CSS transition, so a
   fast flick never leaves a half-drawn frame. Phones and tablets get the
   same five scenes stacked, no pinning.

   GSAP + ScrollTrigger (~70kB) are imported only on a desktop viewport, and
   only when the section is getting close — phones never download them.

   Only the pinned desktop version is a client component; the stacked one
   is server-rendered, so phones hydrate none of this section. */

export default function AnswerStory() {
  return (
    <section id="how-it-works" aria-labelledby="story-title">
      <PinnedStory />
      <StackedStory />
    </section>
  );
}

/* ── phones / tablets: stacked ─────────────────────────────────── */

function StackedStory() {
  return (
    <div className="cv-auto px-5 py-24 sm:px-6 lg:hidden">
      <div className="mx-auto max-w-2xl">
        <Heading />
        <ol className="mt-12 flex flex-col gap-12">
          {STEPS.map((s, i) => {
            const Scene = SCENES[i];
            return (
              <li key={s.title}>
                <div className="flex items-start gap-4">
                  <span className="numeric flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/60 text-body-13 font-[550] text-accent">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-title-20 text-ink">{s.title}</h3>
                    <p className="mt-1 text-body-15 text-ink-secondary">{s.desc}</p>
                  </div>
                </div>
                <div
                  className="surface-premium relative mt-5 min-h-[340px] overflow-hidden rounded-[20px]"
                  style={{ background: "linear-gradient(180deg,#141414,#0d0d0d)" }}
                >
                  <Scene active />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
