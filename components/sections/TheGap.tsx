import Reveal from "@/components/motion/Reveal";
import RankBars from "@/components/ui/RankBars";
import { DEMO_SCAN } from "@/lib/demo-data";

/* Every competitor in this category leads with two big score numbers. The
   number that actually lands is the count of buying questions you weren't
   named in — and unlike the score, it's directly readable off the transcript. */
const categoryQs = DEMO_SCAN.questions.filter((q) => q.type === "category");
const brandNamed = categoryQs.filter((q) => q.mentioned).length;
const leaderName = Object.entries(DEMO_SCAN.competitorScores).sort(
  (a, b) => b[1] - a[1],
)[0][0];
const leaderNamed = categoryQs.filter((q) =>
  q.text.toLowerCase().includes(leaderName.toLowerCase()),
).length;

const rows = [
  { name: DEMO_SCAN.brandName, score: DEMO_SCAN.score, isYou: true },
  ...Object.entries(DEMO_SCAN.competitorScores).map(([name, score]) => ({
    name,
    score,
  })),
];

export default function TheGap() {
  return (
    <section className="plate-alt border-y border-hairline px-6 py-28 sm:py-32">
      <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
        <Reveal>
          <p className="label-mono mb-4 text-accent">
            <span className="mr-2 inline-block h-1 w-1 -translate-y-[3px] rounded-full bg-accent align-middle" />
            the gap
          </p>
          <h2 className="text-title-32 text-ink">
            AI has already picked a winner in your category.
          </h2>

          <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-hairline bg-white/[0.06]">
            <div className="bg-surface p-5">
              <p className="label-mono mb-2 text-ink-faint">{leaderName}</p>
              <p className="text-display-48 numeric text-ink">
                {leaderNamed}
                <span className="text-title-24 text-ink-faint">
                  /{categoryQs.length}
                </span>
              </p>
              <p className="mt-1.5 text-body-13 text-ink-muted">
                buying questions named in
              </p>
            </div>
            <div className="bg-surface p-5">
              <p className="label-mono mb-2 text-ink-faint">
                {DEMO_SCAN.brandName}
              </p>
              <p className="text-display-48 numeric text-signal-low">
                {brandNamed}
                <span className="text-title-24 text-ink-faint">
                  /{categoryQs.length}
                </span>
              </p>
              <p className="mt-1.5 text-body-13 text-ink-muted">
                buying questions named in
              </p>
            </div>
          </div>

          <p className="mt-6 max-w-[46ch] text-body-15 text-ink-secondary">
            Not a ranking penalty. A sourcing problem — the pages the answer
            was built from never mentioned them, so the answer couldn&apos;t
            either.
          </p>
        </Reveal>

        <Reveal delay={120}>
          <div className="rounded-card border border-hairline bg-surface px-5 py-3 sm:px-6">
            <p className="label-mono border-b border-hairline pb-3 text-ink-faint">
              visibility score · same questions
            </p>
            <RankBars rows={rows} className="pt-1" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
