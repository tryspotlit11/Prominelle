"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/* The front door. It only takes the domain: the scan itself is the
   /scan flow (read → confirm → scan → report), so this form stays one
   field and one button wherever it appears. */

/* same normalisation as lib/derive cleanDomain, which can't be imported
   here: that module pulls server-only code into the browser bundle */
const toHost = (v: string) =>
  v.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/[/?#].*$/, "");

const TRUST = ["Free, no card", "A few minutes", "Every source linked"];

export default function ScanForm({
  autoFocus = false,
  inputId = "domain",
  align = "center",
}: {
  autoFocus?: boolean;
  /** Unique per page — the homepage renders this form twice. */
  inputId?: string;
  /** "start" left-aligns the trust line from lg up (split layouts) */
  align?: "center" | "start";
}) {
  const router = useRouter();
  const [domain, setDomain] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const host = toHost(domain);
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)) {
      setError("Enter a website like mailchimp.com");
      return;
    }
    setError("");
    router.push(`/scan?d=${encodeURIComponent(host)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <label htmlFor={inputId} className="sr-only">
        Your website domain
      </label>

      <div className="scan-field flex items-center gap-2 p-1 pl-3.5">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-ink-faint" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
        <input
          id={inputId}
          type="text"
          required
          autoFocus={autoFocus}
          autoComplete="url"
          spellCheck={false}
          placeholder="mailchimp.com"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="h-10 min-w-0 flex-1 bg-transparent text-[16px] text-ink placeholder:text-ink-faint focus:outline-none sm:text-[14px]"
        />
        <button
          type="submit"
          className="btn-primary group inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[9px] px-3.5 text-[14px] font-[500] disabled:cursor-not-allowed sm:text-[13px]"
        >
          Scan free
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-hover:translate-x-0.5 group-disabled:translate-x-0" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>

      {error ? (
        /* the only place a warm colour appears in the product */
        <p className="mt-3 px-1 text-left text-body-13 text-danger">{error}</p>
      ) : (
        <ul className={`mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-1 ${align === "start" ? "lg:justify-start" : ""}`}>
          {TRUST.map((t) => (
            <li key={t} className="flex items-center gap-1.5 text-[12px] text-ink-muted">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M20 6L9 17l-5-5" />
              </svg>
              {t}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
