import Reveal from "@/components/motion/Reveal";
import Favicon from "@/components/home/Favicon";

/* What a customer sees after 5 minutes, 1 week and 1 month, each with a
   small real-looking proof line. Claim boundary: every line here maps to
   something in the app (scan, This week moves, receipts, fix-what-AI-gets-
   wrong). No customer results are claimed: we have none to show yet. */

const STEPS: { when: string; title: string; body: string; proof: { label: string; value: string } }[] = [
  {
    when: "First scan",
    title: "See who gets recommended",
    body: "Read the real ChatGPT answers, the competitors named, and every cited page in your report.",
    proof: { label: "Best email tool for startups", value: "Named in 2 of 8 answers" },
  },
  {
    when: "Each week on Pro",
    title: "Ship the fixes that matter",
    body: "Get up to three priorities, such as correcting pricing, improving a page, or pitching a site ChatGPT cites.",
    proof: { label: "This week", value: "3 moves · ~45 min" },
  },
  {
    when: "After you ship",
    title: "See what changed",
    body: "A dated receipt compares answers to the same questions. See whether mentions rose, fell, or stayed flat.",
    proof: { label: "Named in answers", value: "0 of 5 → 2 of 5" },
  },
  {
    when: "Facts check",
    title: "Wrong facts, caught",
    body: "When answers repeat something wrong about you, see the claim, the page behind it, and the correction to send.",
    proof: { label: "Old price quoted", value: "Fix ready" },
  },
];

const QUESTIONS = ["Best [category] for [use case]", "[Rival] alternatives", "[You] vs [rival]", "Cheapest [category] with [feature]"];

export default function Outcomes() {
  return (
    <section id="results" aria-labelledby="outcomes-title" className="px-4 sm:px-6">
      <div className="rails px-5 py-24 sm:px-10 sm:py-32">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">What you get</p>
          <h2 id="outcomes-title" className="head-fade mt-3 text-display-64">
            From buyer questions to measurable fixes.
          </h2>
        </Reveal>

        <ol className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, k) => (
            <li key={s.title} className="h-full">
              <Reveal className="h-full">
              <div className="surface-premium flex h-full flex-col rounded-[22px] p-6">
                <p className="index-label">
                  <b>0{k + 1}</b> {s.when}
                </p>
                <h3 className="mt-3 text-title-20 text-ink">{s.title}</h3>
                <p className="mt-1.5 flex-1 text-body-15 text-ink-secondary">{s.body}</p>
                <div className="mt-6 rounded-[12px] border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
                  <span className="flex items-center gap-2 text-[12px] text-ink-muted">
                    <Favicon domain="chatgpt.com" size={14} className="shrink-0 rounded-full" />
                    {s.proof.label}
                  </span>
                  <span className="numeric mt-1 block text-body-15 font-[550] text-ink">{s.proof.value}</span>
                </div>
              </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <span className="mr-1 text-[12px] text-ink-faint">Example buyer questions</span>
          {QUESTIONS.map((q) => (
            <span
              key={q}
              className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-body-13 text-ink-secondary"
            >
              {q}
            </span>
          ))}
        </Reveal>
        <p className="mt-6 text-center text-[12px] text-ink-faint">
          Example results. Actual answers and changes vary by scan.
        </p>
      </div>
    </section>
  );
}
