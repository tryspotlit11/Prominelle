import Navbar from "@/components/Navbar";
import ScanForm from "@/components/ScanForm";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import SpotlightCard from "@/components/SpotlightCard";

const steps = [
  {
    step: "1",
    title: "Enter your brand",
    desc: "Type your business name, what you do, and optionally your competitors.",
  },
  {
    step: "2",
    title: "We ask AI about you",
    desc: "We send real buyer questions to AI models and capture every response.",
  },
  {
    step: "3",
    title: "Get your visibility score",
    desc: "See where you rank, where you're invisible, and how competitors compare.",
  },
];

const aiModels = [
  "ChatGPT",
  "Perplexity",
  "Claude",
  "Gemini",
  "Microsoft Copilot",
  "Grok",
  "Meta AI",
];

export default function Home() {
  return (
    <>
      <Navbar />

      {/* Hero — radar sweep + blueprint grid */}
      <section className="relative pt-40 pb-20 px-6 overflow-hidden">
        <div aria-hidden className="bg-grid absolute inset-0" />

        {/* Radar */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[-260px] h-[720px] w-[720px] -translate-x-1/2"
        >
          <div className="radar-rings absolute inset-0" />
          <div className="radar-cross absolute inset-0" />
          <div className="radar-sweep absolute inset-0" />
          {/* Blips */}
          <span className="dot-ping absolute left-[31%] top-[38%] h-1.5 w-1.5 rounded-full bg-[var(--accent)] opacity-70" />
          <span className="dot-ping delay-1 absolute left-[63%] top-[55%] h-1.5 w-1.5 rounded-full bg-[var(--accent)] opacity-60" />
          <span className="dot-ping delay-2 absolute left-[46%] top-[68%] h-1 w-1 rounded-full bg-[var(--accent-2)] opacity-60" />
        </div>

        <div className="relative mx-auto max-w-3xl text-center">
          <Reveal>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-sm px-4 py-1.5 text-xs font-medium text-[var(--ink-secondary)] mb-8 shadow-[var(--shadow-sm)]">
              <span className="dot-ping inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              AI Visibility Checker
            </div>
          </Reveal>
          <Reveal delay={90}>
            <h1 className="text-4xl sm:text-5xl md:text-[64px] font-bold tracking-[-0.035em] leading-[1.05] text-[var(--ink)]">
              See what AI says
              <br />
              <span className="text-shimmer">about your brand</span>
            </h1>
          </Reveal>
          <Reveal delay={180}>
            <p className="mt-6 text-lg text-[var(--ink-secondary)] max-w-xl mx-auto leading-relaxed">
              When customers ask ChatGPT or Perplexity for recommendations, does
              your brand show up — or just your competitors?
            </p>
          </Reveal>
        </div>
      </section>

      {/* Checker — animated gradient border card */}
      <section id="checker" className="relative pb-20 px-6">
        <Reveal delay={120} className="mx-auto max-w-xl">
          <div className="glow-border rounded-[var(--radius)] bg-[var(--surface)] p-8 shadow-[var(--shadow-lg)]">
            <ScanForm />
          </div>
          <p className="mt-4 text-center text-xs text-[var(--ink-muted)]">
            Trusted by founders and marketers tracking the shift to AI search.
          </p>
        </Reveal>
      </section>

      {/* AI models marquee */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)] py-7">
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)] mb-5">
          Monitoring the AI models your customers actually ask
        </p>
        <div className="marquee">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} aria-hidden={copy === 1} className="flex items-center gap-12 pr-12">
                {aiModels.map((name) => (
                  <span
                    key={name}
                    className="flex items-center gap-12 text-[15px] font-semibold tracking-[-0.01em] text-[var(--ink-muted)]"
                  >
                    {name}
                    <span className="h-1 w-1 rounded-full bg-[var(--accent)] opacity-40" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works — spotlight cards */}
      <section id="how-it-works" className="py-24 px-6 bg-[var(--surface-alt)]">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <p className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)] mb-3">
              How it works
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-center text-[var(--ink)] mb-14">
              Three steps to your AI visibility score
            </h2>
          </Reveal>
          <div className="grid sm:grid-cols-3 gap-6">
            {steps.map((item, i) => (
              <Reveal key={item.step} delay={i * 110}>
                <SpotlightCard className="card-lift h-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-7 text-center shadow-[var(--shadow-sm)]">
                  <div className="mx-auto mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-semibold text-base">
                    {item.step}
                  </div>
                  <h3 className="font-semibold tracking-[-0.01em] text-[var(--ink)] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {item.desc}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="py-24 px-6">
        <Reveal className="mx-auto max-w-3xl">
          <SpotlightCard className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-8 py-14 text-center shadow-[var(--shadow-md)]">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[var(--ink)] mb-4">
              AI is the new search. Are you visible?
            </h2>
            <p className="text-[var(--ink-secondary)] max-w-xl mx-auto leading-relaxed">
              31% of US users now search with AI instead of Google. When a buyer
              asks &ldquo;best tools for my business,&rdquo; AI either names you —
              or your competitor. ReachRadar shows you which one it is.
            </p>
            <a
              href="#checker"
              className="btn-gradient mt-9 inline-flex rounded-full px-8 py-3 text-white font-semibold hover:-translate-y-0.5 active:scale-[0.98]"
            >
              Check now — it&apos;s free
            </a>
          </SpotlightCard>
        </Reveal>
      </section>

      <Footer />
    </>
  );
}
