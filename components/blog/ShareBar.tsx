"use client";

import { useState } from "react";

/* Copy link + share to X and LinkedIn. Uses the live URL, so it works on
   any domain the site is deployed to. */
export default function ShareBar({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => (typeof window === "undefined" ? "" : window.location.href.split("#")[0]);

  const open = (to: "x" | "li") => {
    const u = encodeURIComponent(url());
    const href =
      to === "x"
        ? `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${u}`
        : `https://www.linkedin.com/sharing/share-offsite/?url=${u}`;
    window.open(href, "_blank", "noopener,noreferrer");
  };

  const btn =
    "inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.09] px-3 text-body-13 font-[500] text-ink-secondary transition-colors hover:border-white/[0.2] hover:text-ink";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        className={btn}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url());
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            /* clipboard blocked: nothing to do */
          }
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
          <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
        </svg>
        <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
      </button>
      <button type="button" className={btn} onClick={() => open("x")} aria-label="Share on X (opens a new tab)">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />
        </svg>
        Post
      </button>
      <button type="button" className={btn} onClick={() => open("li")} aria-label="Share on LinkedIn (opens a new tab)">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3V9.5zm7 0h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.79-1.7-2.79-1.7 0-1.96 1.33-1.96 2.7V21h-4V9.5z" />
        </svg>
        Share
      </button>
    </div>
  );
}
