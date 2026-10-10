"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/marketing/icons";

/* mailto: does nothing for people without a mail app set up, which is most
   people on a work laptop. Copying the address is the fallback that always
   works. */
export default function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      /* clipboard blocked: select-and-copy by hand still works on the text */
    }
  };

  return (
    <>
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy email address, ${email}`}
      className="btn-ghost group inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[10px] px-4 text-body-15 font-[500]"
    >
      <span className="font-mono text-[0.875rem] tracking-[-0.01em]">{email}</span>
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors duration-200 ${
          copied ? "bg-accent/20 text-accent" : "bg-white/[0.06] text-ink-muted group-hover:text-ink"
        }`}
        aria-hidden
      >
        {copied ? <CheckIcon size={11} /> : <CopyIcon size={13} />}
      </span>
    </button>
    <span className="sr-only" role="status" aria-live="polite">
      {copied ? "Email address copied" : ""}
    </span>
    </>
  );
}
