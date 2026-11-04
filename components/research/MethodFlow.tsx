import type { CSSProperties } from "react";
import InView from "@/components/site/InView";

/* The method as four steps on a rail. Everything here restates the
   pipeline that produced the data — nothing is added to it. The rail draws
   down and the steps rise once, on view (site kit .fx-* classes). */
export default function MethodFlow({ runs }: { runs: string }) {
  const steps = [
    {
      title: "Freeze the questions",
      body: "Each domain had a fixed prompt set: the same questions, worded identically, locked on first scan.",
    },
    {
      title: "Repeat each one",
      body: `Each question ran ${runs} times through our earlier pipeline: Tavily search, then a Gemini answer.`,
    },
    {
      title: "Record every run",
      body: "Whether the brand was mentioned, and at what position in the answer.",
    },
    {
      title: "Measure the spread",
      body: "Mention rate and position spread, for every question.",
    },
  ];

  return (
    <InView as="ol" className="relative grid grid-cols-1 gap-6 pl-11">
      <span
        aria-hidden
        className="fx-grow-y absolute bottom-5 left-[13px] top-3 w-px bg-gradient-to-b from-accent/80 via-accent/40 to-accent/10"
        style={{ transformOrigin: "top" }}
      />
      {steps.map((s, i) => (
        <li key={s.title} className="fx-rise relative" style={{ "--i": i + 1 } as CSSProperties}>
          <span className="numeric absolute -left-11 top-0 flex h-7 w-7 items-center justify-center rounded-full bg-bg text-body-13 font-[550] text-accent shadow-[inset_0_0_0_1px_rgb(255_255_255/0.45)]">
            {i + 1}
          </span>
          <h3 className="text-body-17 font-[500] text-ink">{s.title}</h3>
          <p className="mt-1 max-w-[56ch] text-body-15 text-ink-secondary">{s.body}</p>
        </li>
      ))}
    </InView>
  );
}
