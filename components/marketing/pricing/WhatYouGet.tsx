import type { ReactNode } from "react";
import AiLogo from "@/components/app/AiLogo";
import { SampleTag } from "@/components/site/Section";

/* What the money buys, as the week a customer has: see the gap, ship the
   fix, check the answer again. Each step is a small piece of the product
   with example data, marked as an example. */

export default function WhatYouGet() {
  return (
    <div>
      <ol className="grid overflow-hidden rounded-[20px] border border-white/[0.08] md:grid-cols-3">
        <Step n={1} title="See where AI skips you" text="Your buyers' questions, asked in the real apps.">
          <p className="text-body-13 text-ink">&ldquo;Best invoicing tool for freelancers&rdquo;</p>
          <ul className="mt-3 flex flex-col gap-2">
            {[
              ["chatgpt", "ChatGPT", false],
              ["google_ai_mode", "Google AI Mode", false],
              ["gemini", "Gemini", true],
            ].map(([id, name, named]) => (
              <li key={String(id)} className="flex items-center justify-between gap-3 text-body-13">
                <span className="flex items-center gap-2 text-ink-secondary">
                  <AiLogo engine={String(id)} size={16} />
                  {name}
                </span>
                <span className={named ? "text-[#4fd1a5]" : "text-ink-muted"}>{named ? "Names you" : "Skips you"}</span>
              </li>
            ))}
          </ul>
        </Step>
        <Step n={2} title="Do the next thing on the list" text="Best first, from your own gaps. AI writes the draft.">
          <ul className="flex flex-col gap-2.5">
            {["Write the page AI is missing", "Get added to a list AI cites", "Correct a wrong price"].map((t) => (
              <li key={t} className="flex items-center justify-between gap-3 text-body-13">
                <span className="text-ink-secondary">{t}</span>
                <span className="shrink-0 rounded-full border border-white/[0.1] px-2 py-px text-[11px] text-ink">Draft ready</span>
              </li>
            ))}
          </ul>
        </Step>
        <Step n={3} title="See if it worked" text="We ask the same questions again and show you what changed.">
          <dl className="flex flex-col gap-2.5 text-body-13">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-muted">Before the fix</dt>
              <dd className="numeric text-ink-secondary">Named by 1 of 3 AIs</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-muted">After the fix</dt>
              <dd className="numeric font-[550] text-ink">Named by 2 of 3 AIs</dd>
            </div>
          </dl>
          <p className="mt-3 text-body-13 text-ink-muted">No change? We tell you that too, and pick the next fix.</p>
        </Step>
      </ol>
      <p className="mt-4 text-right">
        <SampleTag example />
      </p>
    </div>
  );
}

function Step({ n, title, text, children }: { n: number; title: string; text: string; children: ReactNode }) {
  return (
    <li className={`flex flex-col p-6 sm:p-7 ${n > 1 ? "border-t border-white/[0.07] md:border-l md:border-t-0" : ""}`}>
      <h3 className="text-title-20 text-ink">{title}</h3>
      <p className="mt-1.5 text-body-15 text-ink-muted">{text}</p>
      <div className="mt-6 flex-1 rounded-[14px] border border-white/[0.07] bg-white/[0.025] p-4">{children}</div>
    </li>
  );
}
