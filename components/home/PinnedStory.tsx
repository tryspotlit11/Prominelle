"use client";

import { useEffect, useRef, useState } from "react";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { Heading, SCENES, STEPS } from "@/components/home/AnswerStoryParts";

/* ── desktop: pinned ───────────────────────────────────────────── */

export default function PinnedStory() {
  const section = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let revert = () => {};
    let cancelled = false;

    const boot = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      revert = () => mm.revert();
      mm.add("(min-width: 1024px)", () => {
        trigger.current = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * 3.2}`,
          pin: el.querySelector<HTMLElement>("[data-pin]"),
          onUpdate(self) {
            rail.current?.style.setProperty("--p", self.progress.toFixed(4));
            setStep(Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length)));
          },
        });
        /* webfont swap re-flows line boxes; remeasure once it lands */
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
        return () => {
          trigger.current?.kill();
          trigger.current = null;
        };
      });
    };

    /* boot once the section is within ~1.5 screens, on desktop only; a
       window resized up to desktop later still gets it */
    const desktop = window.matchMedia("(min-width: 1024px)");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || !desktop.matches) return;
        io.disconnect();
        boot();
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
    const onChange = () => {
      if (!desktop.matches) return;
      io.unobserve(el);
      io.observe(el);
    };
    desktop.addEventListener("change", onChange);

    return () => {
      cancelled = true;
      io.disconnect();
      desktop.removeEventListener("change", onChange);
      revert();
    };
  }, []);

  const goTo = (i: number) => {
    const st = trigger.current;
    if (!st) return;
    const y = st.start + ((st.end - st.start) * (i + 0.5)) / STEPS.length;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div ref={section} className="relative hidden lg:block">
      <div data-pin className="flex h-screen min-h-[760px] items-center px-6 pt-16">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,26rem)_1fr] items-center gap-16">
          <div>
            <Heading />
            <div ref={rail} className="relative mt-10" style={{ ["--p" as string]: 0 }}>
              {/* progress rail */}
              <span aria-hidden className="absolute bottom-5 left-[15px] top-5 w-px bg-white/[0.08]" />
              <span
                aria-hidden
                className="absolute left-[15px] top-5 w-px origin-top bg-accent"
                style={{ bottom: "1.25rem", transform: "scaleY(var(--p))" }}
              />
              <ol className="relative flex flex-col gap-1">
                {STEPS.map((s, i) => (
                  <li key={s.title}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={i === step ? "step" : undefined}
                      className="group flex w-full cursor-pointer items-start gap-4 rounded-xl py-2.5 pr-3 text-left"
                    >
                      <span
                        className={`numeric relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-body-13 font-[550] transition-colors duration-300 ${
                          i === step
                            ? "border-accent bg-accent text-accent-ink"
                            : i < step
                              ? "border-accent/60 bg-[#121212] text-accent"
                              : "border-white/12 bg-bg text-ink-muted group-hover:text-ink"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className="pt-1">
                        <span
                          className={`block text-body-17 font-[500] transition-colors duration-300 ${
                            i === step ? "text-ink" : "text-ink-muted group-hover:text-ink-secondary"
                          }`}
                        >
                          {s.title}
                        </span>
                        <span
                          className={`grid transition-[grid-template-rows,opacity] duration-500 ${
                            i === step ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <span className="min-h-0 overflow-hidden">
                            <span className="block pt-1 text-body-15 text-ink-secondary">{s.desc}</span>
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="relative">
            <div aria-hidden className="pointer-events-none absolute inset-[10%] rounded-full bg-[rgb(214_227_255/0.065)] blur-[100px]" />
            <div className="surface-premium relative h-[520px] overflow-hidden rounded-[22px]" style={{ background: "linear-gradient(180deg,#141414,#0d0d0d)" }}>
              <StageBar step={step} />
              <div className="absolute inset-x-0 bottom-0 top-[52px]">
                {SCENES.map((Scene, i) => (
                  <div
                    key={i}
                    aria-hidden={i !== step}
                    className={`absolute inset-0 transition-[opacity,transform,filter] duration-500 ease-out ${
                      i === step
                        ? "translate-y-0 opacity-100 blur-none"
                        : i < step
                          ? "pointer-events-none -translate-y-3 opacity-0 blur-[2px]"
                          : "pointer-events-none translate-y-3 opacity-0 blur-[2px]"
                    }`}
                  >
                    <Scene active={i === step} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StageBar({ step }: { step: number }) {
  const labels = ["Question", "Searching", "Reading", "Answer", "Your fix"];
  return (
    <div className="flex h-[52px] items-center justify-between border-b border-white/[0.06] px-5">
      <span className="flex items-center gap-2 text-body-13 text-ink-secondary">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden className="text-accent">
          <path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9z" />
        </svg>
        AI assistant
      </span>
      <span className="flex items-center gap-1.5" aria-hidden>
        {labels.map((l, i) => (
          <span
            key={l}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i === step ? "w-6 bg-accent" : i < step ? "w-1.5 bg-accent/50" : "w-1.5 bg-white/15"
            }`}
          />
        ))}
      </span>
    </div>
  );
}
