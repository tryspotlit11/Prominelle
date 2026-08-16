"use client";

import { useEffect, useRef, useState } from "react";

/* Approximate seconds at which each stage typically lands. The API doesn't
   stream progress, so these are estimates — shown as a checklist with a live
   elapsed clock rather than a spinner claiming false precision. */
const STAGES = [
  { at: 0, label: "resolving domain" },
  { at: 6, label: "identifying brand + category" },
  { at: 14, label: "searching live web sources" },
  { at: 28, label: "generating ai answers" },
  { at: 42, label: "building source list + score" },
];

export default function ScanForm() {
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef(0);

  useEffect(() => {
    if (!loading) return;
    startedAt.current = Date.now();
    const t = setInterval(
      () => setElapsed(Math.floor((Date.now() - startedAt.current) / 1000)),
      250,
    );
    return () => clearInterval(t);
  }, [loading]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!domain.trim()) return;

    setLoading(true);
    setError("");
    setElapsed(0);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: domain.trim() }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Scan failed");
      }
      const data = await res.json();
      window.location.href = `/report/${data.id}`;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(
        msg === "Failed to fetch" || msg === "fetch failed"
          ? "Network error — check your connection and try again."
          : msg || "Something went wrong. Please try again.",
      );
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="w-full">
        <div className="mb-5 flex items-baseline justify-between">
          <p className="label-mono text-accent">
            <span className="dot-ping mr-2 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />
            scanning {domain.trim()}
          </p>
          <span className="label-mono numeric text-ink-faint">
            {String(elapsed).padStart(2, "0")}s
          </span>
        </div>

        <ol className="flex flex-col gap-0.5">
          {STAGES.map((s, i) => {
            const next = STAGES[i + 1];
            const done = next ? elapsed >= next.at : false;
            const active = elapsed >= s.at && !done;
            return (
              <li
                key={s.label}
                className={`flex items-center gap-3 rounded-field px-3 py-2 transition-colors duration-500 ${
                  active ? "bg-accent-soft" : ""
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                    done
                      ? "border-accent bg-accent"
                      : active
                        ? "border-accent"
                        : "border-hairline-strong"
                  }`}
                >
                  {done && (
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="var(--accent-ink)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  )}
                </span>
                <span
                  className={`label-mono transition-colors duration-300 ${
                    done ? "text-ink-muted" : active ? "text-ink" : "text-ink-faint"
                  }`}
                >
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>

        <p className="mt-5 text-body-13 text-ink-muted">
          Usually about a minute. Leaving this page cancels the scan.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <label htmlFor="domain" className="label-mono mb-2.5 block text-ink-muted">
        your domain
      </label>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          id="domain"
          type="text"
          required
          autoComplete="url"
          spellCheck={false}
          placeholder="mailchimp.com"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="min-w-0 flex-1 rounded-field border border-hairline-strong bg-bg px-4 py-3 font-mono text-body-15 text-ink transition-colors duration-200 placeholder:text-ink-faint hover:border-hairline-loud focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          disabled={!domain.trim()}
          className="btn-primary shrink-0 cursor-pointer rounded-field px-6 py-3 text-body-15 font-[590] disabled:cursor-not-allowed"
        >
          Run scan
        </button>
      </div>

      {error ? (
        /* the only place a warm colour appears in the product */
        <p className="mt-3 text-body-13 text-danger">{error}</p>
      ) : (
        <p className="mt-3 text-body-13 text-ink-muted">
          No signup. We detect your brand, category and competitors from the
          domain.
        </p>
      )}
    </form>
  );
}
