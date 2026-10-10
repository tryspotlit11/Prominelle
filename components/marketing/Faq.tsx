"use client";

import { useId, useState } from "react";

export type FaqItem = {
  q: string;
  /** Plain text so the same string can feed the FAQPage schema. */
  a: string;
  /** Optional follow-up link shown after the answer. */
  link?: { href: string; label: string };
};

/* The homepage FAQ's accordion, taking its questions as props so pricing and
   contact can share it. Collapsed answers stay in the DOM (search engines and
   find-in-page still see them) but are inert, so a hidden link can't take
   keyboard focus. */
export default function Faq({
  items,
  schema = false,
  defaultOpen = 0,
}: {
  items: FaqItem[];
  /** Emit FAQPage JSON-LD for these questions. */
  schema?: boolean;
  defaultOpen?: number | null;
}) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const uid = useId();

  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: items.map(({ q, a }) => ({
                "@type": "Question",
                name: q,
                acceptedAnswer: { "@type": "Answer", text: a },
              })),
            }),
          }}
        />
      )}
      <dl className="flex flex-col gap-2">
        {items.map((item, i) => {
          const isOpen = open === i;
          const panel = `${uid}-a${i}`;
          return (
            <div
              key={item.q}
              className={`rounded-2xl border transition-colors duration-300 ${
                isOpen
                  ? "border-white/[0.1] bg-white/[0.03]"
                  : "border-white/[0.06] hover:border-white/[0.1]"
              }`}
            >
              <dt>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={panel}
                  className="flex w-full cursor-pointer items-center justify-between gap-6 rounded-2xl px-5 py-4 text-left sm:px-6"
                >
                  <span className="text-body-17 font-[500] text-ink">{item.q}</span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-ink-muted transition-transform duration-300 ease-signal ${
                      isOpen ? "rotate-45" : ""
                    }`}
                    aria-hidden
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </button>
              </dt>
              <dd
                id={panel}
                className="grid overflow-hidden transition-[grid-template-rows] duration-350 ease-signal"
                style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
              >
                <div className="min-h-0" inert={!isOpen}>
                  <div className="px-5 pb-5 pr-12 sm:px-6 sm:pr-14">
                    <p className="max-w-[62ch] text-body-15 text-ink-secondary">{item.a}</p>
                    {item.link && (
                      <a
                        href={item.link.href}
                        className="mt-3 inline-flex rounded text-body-15 font-[500] text-accent transition-colors hover:text-accent-hover"
                      >
                        {item.link.label}
                      </a>
                    )}
                  </div>
                </div>
              </dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}
