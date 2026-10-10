import Reveal from "@/components/motion/Reveal";
import SectionHead from "@/components/home/SectionHead";
import { DEMO_SCAN } from "@/lib/demo-data";

/* The number that lands isn't a score — it's how many buying questions a
   rival was named in versus you, readable straight off the transcript. */
const categoryQs = DEMO_SCAN.questions.filter((q) => q.type === "category");
const brandNamed = categoryQs.filter((q) => q.mentioned).length;
const leaderName = Object.entries(DEMO_SCAN.competitorScores).sort(
  (a, b) => b[1] - a[1],
)[0][0];
const leaderNamed = categoryQs.filter((q) =>
  q.text.toLowerCase().includes(leaderName.toLowerCase()),
).length;

export default function Stakes() {
  return (
    <section className="px-5 py-24 sm:px-6 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-2 lg:items-center lg:gap-20">
        <SectionHead
          eyebrow="The gap"
          title="Why AI names your competitors instead of you."
          sub={
            <>
              It&apos;s rarely a penalty. The pages AI read mention your
              competitors and skip you — so the answer does too. In this sample
              report, the leader was named in every buying question.
            </>
          }
        />

        <Reveal delay={120}>
          <div className="grid grid-cols-2 gap-4">
            <Versus name={leaderName} named={leaderNamed} of={categoryQs.length} lead />
            <Versus name={DEMO_SCAN.brandName} named={brandNamed} of={categoryQs.length} />
          </div>
          <div className="surface-premium mt-4 rounded-[20px] p-5">
            <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 text-[11px] text-ink-faint">
              <span className="text-body-13 text-ink-muted">Each buying question</span>
              <span className="w-20 truncate text-center">{leaderName}</span>
              <span className="w-20 text-center text-spot">You</span>
            </div>
            <ul className="mt-3 flex flex-col gap-2.5">
              {categoryQs.map((q) => {
                const leader = q.text.toLowerCase().includes(leaderName.toLowerCase());
                return (
                  <li key={q.question} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 text-body-13">
                    <span className="truncate text-ink-secondary">{q.question}</span>
                    <Dot on={leader} label={leaderName} />
                    <Dot on={q.mentioned} label={DEMO_SCAN.brandName} accent />
                  </li>
                );
              })}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Versus({
  name,
  named,
  of,
  lead = false,
}: {
  name: string;
  named: number;
  of: number;
  lead?: boolean;
}) {
  return (
    <div className="surface-premium rounded-[20px] p-5 sm:p-6">
      <p className="truncate text-body-13 text-ink-muted">{name}</p>
      <p className="mt-3 flex items-baseline">
        <span className={`numeric text-display-64 ${lead ? "text-ink" : "text-spot"}`}>{named}</span>
        <span className="numeric text-title-24 text-ink-faint">/{of}</span>
      </p>
      <p className="mt-1 text-body-13 text-ink-muted">buying questions named in</p>
    </div>
  );
}

function Dot({ on, label, accent = false }: { on: boolean; label: string; accent?: boolean }) {
  return (
    <span className="flex w-20 justify-center">
    <span
      title={`${label}: ${on ? "named" : "not named"}`}
      className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-[550] ${
        on
          ? accent
            ? "bg-spot/20 text-spot"
            : "bg-white/15 text-ink"
          : "border border-white/10 text-ink-faint"
      }`}
    >
      {on ? (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M20 6L9 17l-5-5" />
        </svg>
      ) : (
        <span aria-hidden className="h-px w-2 bg-current" />
      )}
      <span className="sr-only">{`${label}: ${on ? "named" : "not named"}`}</span>
    </span>
    </span>
  );
}
