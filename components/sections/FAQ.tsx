"use client";

import { useState } from "react";
import Reveal from "@/components/motion/Reveal";

const FAQ_DATA = [
  {
    q: "Is this free?",
    a: "Yes. One scan is completely free — no credit card, no signup. Paste your domain and get the full source list in about a minute.",
  },
  {
    q: "How does this work?",
    a: "We search live web sources for the buyer questions in your category, then feed those results to AI to generate answers — just like ChatGPT, Perplexity and Google AI Overviews do. We show you which sources the answers were built from and whether you appear on them.",
  },
  {
    q: "How accurate is it?",
    a: "Every URL in your report came from a live web search, not a recollection from training data. What varies is the answer itself: AI responses aren't deterministic, so a rescan next week may surface a slightly different source mix.",
  },
  {
    q: "Why does the report lead with other people's websites?",
    a: "Because that's where the answer comes from. AI assembles category answers out of review aggregators, roundups and forums far more often than out of vendor sites. Your own domain is usually the least influential page in your own category.",
  },
  {
    q: "My brand is new — will I show up at all?",
    a: "Probably not, and that's the useful result. An empty row on every source is a concrete list of places to go, which beats a score you can't act on.",
  },
  {
    q: "What do I actually do with a low score?",
    a: "Work the worklist top-down. It's ranked by citation weight, so the first entry is where a single placement — a review profile, a roundup inclusion, a directory listing — moves your visibility most. Then rescan.",
  },
];

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_DATA.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="px-6 py-28 sm:py-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }}
      />
      <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[minmax(0,18rem)_1fr] lg:gap-20">
        <Reveal>
          <p className="label-mono mb-4 text-accent">
            <span className="mr-2 inline-block h-1 w-1 -translate-y-[3px] rounded-full bg-accent align-middle" />
            questions
          </p>
          <h2 className="text-title-32 text-ink">Before you scan</h2>
        </Reveal>

        <Reveal delay={80}>
          <dl>
            {FAQ_DATA.map((item, i) => {
              const isOpen = open === i;
              return (
                <div key={item.q} className="border-b border-hairline first:border-t">
                  <dt>
                    <button
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-start justify-between gap-6 py-5 text-left"
                    >
                      <span className="text-body-17 font-[510] text-ink">
                        {item.q}
                      </span>
                      <span
                        className={`relative mt-2 h-[9px] w-[9px] shrink-0 transition-transform duration-300 ease-signal ${isOpen ? "rotate-45" : ""}`}
                        aria-hidden
                      >
                        <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-ink-muted" />
                        <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-ink-muted" />
                      </span>
                    </button>
                  </dt>
                  {/* 0fr→1fr animates to the content's real height. The old
                      maxHeight:200px silently clipped the longest answers. */}
                  <dd
                    className="grid overflow-hidden transition-[grid-template-rows] duration-350 ease-signal"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                  >
                    <div className="min-h-0">
                      <p className="max-w-[62ch] pb-6 pr-10 text-body-15 text-ink-secondary">
                        {item.a}
                      </p>
                    </div>
                  </dd>
                </div>
              );
            })}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
