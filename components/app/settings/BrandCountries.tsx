"use client";

import Link from "next/link";
import { useState } from "react";
import Favicon from "@/components/home/Favicon";
import { FOCUS } from "@/components/app/features/ui";
import { COUNTRIES, countryOf } from "@/lib/markets";

/* Settings → Brands: where each brand is checked. Every brand has one main
   country (chosen at its first scan). Growth adds more: one brand in one
   country is one tracked place. The next check asks all three AIs there,
   and the report's Country menu shows each country on its own. */

export interface BrandCountryRow {
  id: string;
  name: string;
  domain: string;
  main: string;
  extra: string[];
  /** questions this brand tracks (asked again in every country) */
  questions: number;
}

export default function BrandCountries({
  rows,
  budget,
  canAdd,
}: {
  rows: BrandCountryRow[];
  /** the plan's tracked questions (null = unlimited) */
  budget: number | null;
  /** false on the free scan: the add menu leads to pricing */
  canAdd: boolean;
}) {
  const [state, setState] = useState(rows);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; href?: string } | null>(null);
  const used = state.reduce((n, r) => n + r.questions * (1 + r.extra.length), 0);
  /* a new country fits when this brand's questions fit in what is left */
  const fits = (r: BrandCountryRow) => budget === null || used + r.questions <= budget;

  async function save(row: BrandCountryRow, next: string[]) {
    setBusy(row.id);
    setMessage(null);
    try {
      const res = await fetch("/api/clients/countries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, countries: next }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; upgradeUrl?: string; countries?: string[] };
      if (!res.ok) {
        const text =
          res.status === 401 ? "You've been signed out. Sign in again, then retry." : body.error || "Couldn't save. Please try again.";
        setMessage({ text, href: body.upgradeUrl });
        return;
      }
      setState((prev) => prev.map((r) => (r.id === row.id ? { ...r, extra: body.countries ?? next } : r)));
      setMessage({ text: "Saved. The next check asks ChatGPT, Google AI Mode and Gemini there too." });
    } catch {
      setMessage({ text: "Couldn't save. Check your connection and try again." });
    } finally {
      setBusy(null);
    }
  }

  if (state.length === 0) return <div className="px-5 py-6 text-body-13 text-ink-muted sm:px-6">No brands yet.</div>;

  return (
    <>
      <p className="px-5 pt-4 text-body-13 text-ink-muted sm:px-6">
        {budget === null ? (
          <>No limit on questions.</>
        ) : (
          <>
            <span className="numeric font-[550] text-ink">{used}</span> of {budget} tracked questions used. A country asks the
            brand&apos;s questions again, so it uses that many.
          </>
        )}
      </p>
      {state.map((r) => (
        <div key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5 sm:px-6">
          <Favicon domain={r.domain} size={22} />
          <p className="min-w-[8rem] flex-1 truncate text-body-13 font-[550] text-ink">
            {r.name}
            <span className="numeric ml-2 font-[400] text-ink-muted">
              {r.questions} questions{r.extra.length ? ` × ${1 + r.extra.length} countries` : ""}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <Chip label={`${countryOf(r.main).flag} ${countryOf(r.main).name}`} note="main" />
            {r.extra.map((c) => (
              <Chip
                key={c}
                label={`${countryOf(c).flag} ${countryOf(c).name}`}
                onRemove={busy ? undefined : () => save(r, r.extra.filter((x) => x !== c))}
              />
            ))}
            {canAdd ? (
              fits(r) && (
                <select
                  aria-label={`Add a country for ${r.name}`}
                  disabled={busy === r.id}
                  value=""
                  onChange={(e) => e.target.value && save(r, [...r.extra, e.target.value])}
                  className={`min-h-8 cursor-pointer rounded-full border border-dashed border-white/[0.16] bg-transparent px-3 text-body-13 text-ink-secondary hover:border-white/[0.3] ${FOCUS}`}
                >
                  <option value="">+ Add country</option>
                  {COUNTRIES.filter((c) => c.code !== "global" && c.code !== r.main && !r.extra.includes(c.code)).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name}
                    </option>
                  ))}
                </select>
              )
            ) : (
              <Link href="/pricing" className="rounded-full border border-dashed border-white/[0.16] px-3 py-1 text-body-13 text-ink-muted hover:text-ink">
                + Country · Pro
              </Link>
            )}
          </div>
        </div>
      ))}
      <p role="status" aria-live="polite" className={message ? "px-5 py-3 text-body-13 text-ink-secondary sm:px-6" : "sr-only"}>
        {message?.text}
        {message?.href && (
          <>
            {" "}
            <Link href={message.href} className="text-ink underline underline-offset-4">
              See plans
            </Link>
          </>
        )}
      </p>
    </>
  );
}

function Chip({ label, note, onRemove }: { label: string; note?: string; onRemove?: () => void }) {
  return (
    <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/[0.09] bg-white/[0.03] px-3 text-body-13 text-ink">
      {label}
      {note && <span className="text-ink-muted">· {note}</span>}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${label}`} className={`-mr-1 cursor-pointer rounded-full px-1 text-ink-muted hover:text-ink ${FOCUS}`}>
          ×
        </button>
      )}
    </span>
  );
}
