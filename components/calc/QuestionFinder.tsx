"use client";

import Link from "next/link";
import { useState } from "react";
import type { QuestionResult } from "@/lib/question-finder";

export default function QuestionFinder() {
  const [site, setSite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<QuestionResult | null>(null);
  const [copied, setCopied] = useState(false);

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!site.includes(".")) return setError("Enter a website, like yourproduct.com.");
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/tools/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: site.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText([...result.questions.map((q) => q.text), ...result.searches].join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("Copy did not work. Select the list and copy it by hand.");
    }
  };

  return (
    <div className="text-left">
      <form onSubmit={run} className="mx-auto max-w-xl">
        <label htmlFor="finder-site" className="sr-only">Your website</label>
        <div className="scan-field flex flex-col gap-2 rounded-[14px] p-1.5 sm:flex-row">
          <input
            id="finder-site"
            value={site}
            onChange={(e) => setSite(e.target.value)}
            placeholder="yourproduct.com"
            inputMode="url"
            autoCapitalize="none"
            autoComplete="url"
            spellCheck={false}
            aria-describedby={error ? "finder-error" : undefined}
            className="h-12 min-w-0 flex-1 bg-transparent px-4 text-[16px] text-ink outline-none placeholder:text-ink-faint focus-visible:shadow-none"
          />
          <button type="submit" disabled={busy} className="btn-primary h-12 cursor-pointer rounded-[10px] px-6 text-body-15 font-[500] disabled:opacity-60">
            {busy ? "Reading your site…" : "Find questions"}
          </button>
        </div>
        {error && <p id="finder-error" role="alert" className="mt-3 text-body-15 text-danger">{error}</p>}
      </form>

      <div aria-live="polite">
        {result && (
          <div className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-title-24 text-ink">{result.brandName}</h2>
                <p className="mt-1 text-body-15 text-ink-secondary">
                  {result.fromSite ? `We read your site as: ${result.sells}` : `We could not read your homepage, so this is a guess from the name: ${result.sells}`}
                </p>
              </div>
              <button type="button" onClick={copy} className="min-h-11 cursor-pointer rounded-[10px] border border-white/15 px-5 text-body-15 font-[500] text-ink hover:border-white/30">
                {copied ? "Copied" : "Copy all"}
              </button>
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <section className="surface-premium rounded-[20px] p-6 sm:p-8">
                <h3 className="text-title-20 text-ink">Suggested questions</h3>
                <p className="mt-1 text-body-13 text-ink-muted">Written by us from your homepage</p>
                <ul className="mt-4">
                  {result.questions.map((q) => (
                    <li key={q.text} className="flex items-start justify-between gap-4 border-t border-white/[0.07] py-3.5">
                      <span className="min-w-0 break-words text-body-15 text-ink">{q.text}</span>
                      <span className="shrink-0 text-body-13 text-ink-muted">{q.kind}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="rounded-[20px] border border-white/[0.08] bg-surface p-6 sm:p-8">
                <h3 className="text-title-20 text-ink">Real searches</h3>
                <p className="mt-1 text-body-13 text-ink-muted">From Google’s suggestion box, United States</p>
                {result.searches.length ? (
                  <ul className="mt-4">
                    {result.searches.map((s) => <li key={s} className="break-words border-t border-white/[0.07] py-3.5 text-body-15 text-ink-secondary">{s}</li>)}
                  </ul>
                ) : (
                  <p className="mt-4 border-t border-white/[0.07] pt-4 text-body-15 text-ink-secondary">Google had no suggestions for this category. That is common for new or narrow products.</p>
                )}
              </section>
            </div>
            <p className="mt-6 text-body-15 text-ink-secondary">
              Next: <Link href={`/scan?d=${encodeURIComponent(result.domain)}`} className="text-accent underline underline-offset-4">run a free scan of {result.domain}</Link> to see who AI names for questions like these.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
