import Reveal from "@/components/motion/Reveal";
import Favicon from "@/components/home/Favicon";

/* Results first (founder, 12 Dec 2026: Spotlit is for B2B SaaS and app
   teams; the homepage must show benefits and results, not features).
   What a SaaS team has after 5 minutes, 1 week and 1 month, each with a
   small real-looking proof line. Claim boundary: every line here maps to
   something in the app (scan, This week moves, receipts, fix-what-AI-gets-
   wrong). No customer results are claimed: we have none to show yet. */

const STEPS: { when: string; title: string; body: string; proof: { label: string; value: string } }[] = [
  {
    when: "In 5 minutes",
    title: "Know where you stand",
    body: "The tools ChatGPT names for 25 real buying questions in your category, in order, and the pages it read.",
    proof: { label: "best email tool for startups", value: "You #4 of 6" },
  },
  {
    when: "Week 1",
    title: "3 fixes, ready to ship",
    body: "A pitch for a page ChatGPT cites, a fix prompt for Cursor or Claude Code, a page draft. You press send or merge.",
    proof: { label: "This week", value: "3 moves · ~45 min" },
  },
  {
    when: "Weeks 2–4",
    title: "Proof it worked",
    body: "We ask the same questions again in the real ChatGPT app. Every fix gets a receipt, before and after.",
    proof: { label: "Named in answers", value: "0 of 5 → 2 of 5" },
  },
  {
    when: "Every week",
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
            From missing to shortlisted.
          </h2>
          <p className="mx-auto mt-4 max-w-[46ch] text-body-17 text-ink-secondary">
            Built only for SaaS, web and mobile app teams. Here is what changes in your first month.
          </p>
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
          <span className="mr-1 text-[12px] text-ink-faint">The SaaS questions we track:</span>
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
          Sample numbers for illustration. 69% of software buyers say an AI chatbot steered them to a vendor they had
          not planned on (G2 buyer survey, 2026).
        </p>
      </div>
    </section>
  );
}
