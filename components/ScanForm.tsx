"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ScanForm() {
  const router = useRouter();
  const [businessName, setBusinessName] = useState("");
  const [industry, setIndustry] = useState("");
  const [competitors, setCompetitors] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!businessName.trim() || !industry.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: businessName.trim(),
          industry: industry.trim(),
          competitors: competitors
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean),
        }),
      });

      if (!res.ok) throw new Error("Scan failed");

      const data = await res.json();
      router.push(`/report/${data.id}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg mx-auto space-y-4">
      <div>
        <label htmlFor="businessName" className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5">
          Your brand / business name
        </label>
        <input
          id="businessName"
          type="text"
          required
          placeholder="e.g. Acme Corp"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] shadow-[var(--shadow-sm)] focus:outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-medium)] hover:border-[var(--border-strong)] transition-all duration-200"
        />
      </div>

      <div>
        <label htmlFor="industry" className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5">
          What do you do? (your industry)
        </label>
        <input
          id="industry"
          type="text"
          required
          placeholder="e.g. email marketing, project management, CRM"
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] shadow-[var(--shadow-sm)] focus:outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-medium)] hover:border-[var(--border-strong)] transition-all duration-200"
        />
      </div>

      <div>
        <label htmlFor="competitors" className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5">
          Competitors <span className="text-[var(--ink-muted)]">(optional, comma-separated)</span>
        </label>
        <input
          id="competitors"
          type="text"
          placeholder="e.g. Mailchimp, HubSpot, ConvertKit"
          value={competitors}
          onChange={(e) => setCompetitors(e.target.value)}
          className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] shadow-[var(--shadow-sm)] focus:outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-medium)] hover:border-[var(--border-strong)] transition-all duration-200"
        />
      </div>

      {error && (
        <p className="text-sm text-[var(--score-low)] text-center">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading || !businessName.trim() || !industry.trim()}
        className="btn-gradient w-full rounded-full px-6 py-3.5 text-white font-semibold text-base disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer hover:-translate-y-0.5 active:scale-[0.98] active:translate-y-0"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4 31.4" strokeLinecap="round" />
            </svg>
            Scanning AI responses...
          </span>
        ) : (
          "Check my AI visibility"
        )}
      </button>

      <p className="text-center text-xs text-[var(--ink-muted)]">
        Free — no signup needed. Results in ~30 seconds.
      </p>
    </form>
  );
}
