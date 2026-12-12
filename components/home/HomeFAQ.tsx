import Reveal from "@/components/motion/Reveal";
import { FAQ_DATA } from "@/lib/faq-data";

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_DATA.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

/* Native <details name="faq">: an exclusive accordion with no JS at all.
   Keyboard, screen readers and find-in-page (which opens the matching
   answer) come for free, and a closed answer is genuinely hidden rather than
   just squeezed to 0px. The open/close motion is CSS (.faq-item in
   globals.css); browsers without ::details-content simply snap. */
export default function HomeFAQ() {
  return (
    <section id="faq" className="px-5 py-24 sm:px-6 sm:py-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }}
      />
      <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[minmax(0,19rem)_1fr] lg:gap-20">
        <Reveal>
          <p className="eyebrow">Questions</p>
          <h2 className="head-fade mt-3 text-display-48">Questions, answered.</h2>
        </Reveal>

        <Reveal>
          <div className="flex flex-col gap-2">
            {FAQ_DATA.map((item, i) => (
              <details
                key={item.q}
                name="faq"
                open={i === 0}
                className="faq-item group rounded-2xl border border-white/[0.05] transition-colors duration-300 hover:border-white/[0.09] open:border-white/[0.1] open:bg-white/[0.03]"
              >
                <summary className="flex min-h-14 w-full cursor-pointer list-none items-center justify-between gap-6 rounded-2xl px-5 py-4 text-left sm:px-6">
                  <h3 className="text-body-17 font-[500] text-ink">{item.q}</h3>
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-ink-muted transition-transform duration-300 ease-signal group-open:rotate-45"
                    aria-hidden
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </summary>
                <p className="max-w-[62ch] px-5 pb-5 pr-14 text-body-15 text-ink-secondary sm:px-6">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
