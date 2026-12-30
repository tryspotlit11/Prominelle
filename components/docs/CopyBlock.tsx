"use client";

import { useState } from "react";

/* Ready-to-use text: an email, a prompt, a robots.txt rule. */
export default function CopyBlock({ title, text }: { title: string; text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
      <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-2.5">
        <p className="text-body-13 font-[550] text-ink">{title}</p>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setDone(true);
              setTimeout(() => setDone(false), 1800);
            } catch {
              /* clipboard blocked: the text below can still be selected */
            }
          }}
          className="min-h-9 rounded-lg px-3 text-body-13 text-ink-secondary transition-colors hover:bg-white/[0.06] hover:text-ink"
        >
          <span aria-live="polite">{done ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="whitespace-pre-wrap break-words px-5 py-4 font-mono text-[13px] leading-[1.7] text-ink-secondary">{text}</pre>
    </div>
  );
}
