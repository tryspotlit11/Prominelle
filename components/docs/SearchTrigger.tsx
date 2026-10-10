"use client";

/* A large search field on the docs home that opens the ⌘K dialog
   (DocsFrame listens for the "docs:search" event). */
export default function SearchTrigger() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("docs:search"))}
      className="scan-field flex h-11 w-full max-w-[480px] items-center gap-3 px-3.5 text-left text-[14px] text-ink-faint"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="shrink-0 text-ink-muted" aria-hidden>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      Search the docs, e.g. “visibility score”
      <kbd className="ml-auto hidden rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[11px] text-ink-faint sm:block">
        Ctrl K
      </kbd>
    </button>
  );
}
