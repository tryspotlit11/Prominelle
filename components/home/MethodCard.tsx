import Reveal from "@/components/motion/Reveal";
import SectionHead from "@/components/home/SectionHead";

const MEASURED = [
  "Answers from an AI model with live web search",
  "Every page each answer cited, and how often",
  "Whether your brand is named, and where in the answer",
  "The buying questions your category is judged on",
];

const NOT_MEASURED = [
  "Direct readings from ChatGPT, Claude, Perplexity, Copilot or Grok",
  "Sentiment — how favourably you're described",
  "Traffic or revenue that comes from AI answers",
  "Paid placements or ads inside AI tools",
];

/* Facts about our own method — the only numbers this section can back. */
const FACTS = [
  { k: "Live", v: "Every answer is generated with a live web search at scan time, not from a model's memory." },
  { k: "Linked", v: "Every cited page is saved with its URL, so you can open and check it yourself." },
  { k: "Dated", v: "Each report records the questions and the date, so a re-scan compares like with like." },
];

/* Trust comes from saying plainly what we don't do. Deliberately still. */
export default function MethodCard() {
  return (
    <section id="method" className="px-5 py-24 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <SectionHead
          eyebrow="Method"
          title="What we measure — and what we don't."
          sub="Spotlit runs its own AI model with live web search. It shows how web-grounded AI answers are put together — it doesn't read your ChatGPT history or claim to see inside every AI app."
        />

        <Reveal delay={100} className="mt-14 grid gap-4 md:grid-cols-2">
          <div className="surface-premium rounded-[20px] p-6 sm:p-7">
            <p className="text-body-15 font-[550] text-ink">We measure</p>
            <ul className="mt-5 flex flex-col gap-3.5">
              {MEASURED.map((item) => (
                <li key={item} className="flex gap-3 text-body-15 text-ink-secondary">
                  <span className="mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-accent/15">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[20px] border border-white/[0.06] p-6 sm:p-7">
            <p className="text-body-15 font-[550] text-ink-secondary">We don&apos;t</p>
            <ul className="mt-5 flex flex-col gap-3.5">
              {NOT_MEASURED.map((item) => (
                <li key={item} className="flex gap-3 text-body-15 text-ink-muted">
                  <span className="mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-white/[0.05]">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={160} className="mt-12 grid gap-8 border-t border-white/[0.06] pt-10 sm:grid-cols-3">
          {FACTS.map((f) => (
            <div key={f.k}>
              <p className="text-title-24 text-ink">{f.k}</p>
              <p className="mt-2 max-w-[34ch] text-body-15 text-ink-secondary">{f.v}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
