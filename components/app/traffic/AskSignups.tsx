"use client";

import { useState } from "react";
import Card from "@/components/app/report/Card";
import { CheckIcon } from "@/components/app/features/icons";
import { BTN_SECONDARY, FOCUS } from "@/components/app/features/ui";

/* The visits analytics can't see: one question on the sign-up form
   (18 Dec; moved here from This week on 23 Dec). */
const SNIPPET = `<label for="heard-from">How did you hear about us?</label>
<select id="heard-from" name="heard_from">
  <option value="">Choose one</option>
  <option>ChatGPT</option>
  <option>Perplexity</option>
  <option>Claude</option>
  <option>Gemini or Google AI</option>
  <option>Google search</option>
  <option>A friend or colleague</option>
  <option>Other</option>
</select>`;

export default function AskSignups() {
  const [copied, setCopied] = useState(false);
  return (
    <Card id="ask" title="Count the ones analytics misses" description="Clicks from AI apps often show up as “direct”. One question on your sign-up form catches them." bodyClassName="px-5 pb-5 sm:px-6">
      <div className="flex flex-col items-start gap-3">
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(`Add this optional question to my sign-up form, save the answer with the new account, and show me the diff:\n\n${SNIPPET}`);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            } catch {
              setCopied(false);
            }
          }}
          className={`${BTN_SECONDARY} min-h-9`}
        >
          {copied && <CheckIcon size={12} />}
          {copied ? "Copied" : "Copy for Cursor or Claude Code"}
        </button>
        <details className="w-full text-body-13">
          <summary className={`cursor-pointer text-ink-secondary hover:text-ink ${FOCUS}`}>See the code</summary>
          <pre className="mt-2 max-h-52 overflow-auto rounded-[10px] border border-white/[0.07] bg-black/30 px-3 py-2 font-mono text-[12px] leading-5 whitespace-pre-wrap text-ink-secondary">{SNIPPET}</pre>
        </details>
      </div>
    </Card>
  );
}
