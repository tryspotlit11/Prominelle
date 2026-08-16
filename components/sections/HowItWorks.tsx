import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";

const STEPS = [
  {
    n: "01",
    title: "Paste your domain",
    desc: "Nothing else. We derive your brand name, category and competitor set from the site itself.",
  },
  {
    n: "02",
    title: "We ask the buying questions",
    desc: "Six real questions a customer would ask, answered by AI using live web sources.",
  },
  {
    n: "03",
    title: "You get the source list",
    desc: "Every domain the answers were assembled from, which ones you're on, and which to fix first.",
  },
];

/* A horizontal ribbon with a hairline running through it, rather than three
   icon-in-a-circle cards. The card triptych is the most recognisable
   template layout on the web and reads as filler regardless of the copy. */
export default function HowItWorks() {
  return (
    <section id="how-it-works" className="px-6 py-28 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="label-mono mb-4 text-accent">
            <span className="mr-2 inline-block h-1 w-1 -translate-y-[3px] rounded-full bg-accent align-middle" />
            how it works
          </p>
          <h2 className="text-title-32 mb-14 max-w-[22ch] text-ink">
            One input. About a minute. No account.
          </h2>
        </Reveal>

        <div className="relative">
          {/* the ribbon */}
          <div
            aria-hidden
            className="rule-fade absolute inset-x-0 top-[9px] hidden sm:block"
          />

          <Stagger className="grid gap-10 sm:grid-cols-3 sm:gap-8">
            {STEPS.map((s) => (
              <StaggerItem key={s.n} className="relative">
                <div className="mb-5 flex items-center gap-3">
                  <span className="h-[5px] w-[5px] shrink-0 rounded-full bg-accent ring-4 ring-bg" />
                  <span className="label-mono numeric text-ink-faint">
                    {s.n}
                  </span>
                </div>
                <h3 className="text-title-20 text-ink">{s.title}</h3>
                <p className="mt-2.5 max-w-[36ch] text-body-15 text-ink-secondary">
                  {s.desc}
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
