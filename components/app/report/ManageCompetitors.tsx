"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BrandLogo from "@/components/app/report/BrandLogo";
import Card from "@/components/app/report/Card";
import { BTN_PRIMARY, BTN_QUIET, FOCUS } from "@/components/app/features/ui";
import { MAX_TRACKED, cleanHost, type TrackedRival } from "@/lib/scan-setup";

/* Competitors → Manage. The brands this brand is compared with in every
   answer. Saving re-labels every saved answer at once (the report reads the
   list on load) and every weekly check uses it, so the rival set no longer
   drifts with whatever one week's answer named. Aliases catch the other
   names answers use ("Rothys", "On Running"). */

interface Row {
  name: string;
  domain: string;
  aliases: string;
}

const toRow = (r: TrackedRival, logo?: string | null): Row => ({
  name: r.name,
  domain: r.domain ?? logo ?? "",
  aliases: (r.aliases ?? []).join(", "),
});

const INPUT = `h-10 w-full min-w-0 rounded-[10px] border border-white/[0.08] bg-white/[0.02] px-3 text-body-13 text-ink placeholder:text-ink-faint transition-colors hover:border-white/[0.14] focus:border-accent/50 focus:outline-none`;

export default function ManageCompetitors({
  clientId,
  initial,
  logos,
  suggestions,
}: {
  clientId: string;
  initial: TrackedRival[];
  /** brand name → website the report already knows, for logos */
  logos: Record<string, string | null>;
  /** brands the answers ranked that aren't tracked, busiest first */
  suggestions: { name: string; domain: string | null; mentions: number }[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [rows, setRows] = useState<Row[]>(() => initial.map((r) => toRow(r, logos[r.name])));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);

  const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const tracked = new Set(rows.map((r) => key(r.name)).filter(Boolean));
  const ideas = suggestions.filter((s) => !tracked.has(key(s.name))).slice(0, 6);
  const full = rows.length >= MAX_TRACKED;

  const save = async (next: Row[]) => {
    setSaving(true);
    setMessage(null);
    const competitors: TrackedRival[] = next
      .filter((r) => r.name.trim().length >= 2)
      .map((r) => ({
        name: r.name.trim(),
        ...(cleanHost(r.domain) ? { domain: cleanHost(r.domain) } : {}),
        aliases: r.aliases.split(",").map((a) => a.trim()).filter((a) => a.length >= 2),
      }));
    try {
      const res = await fetch("/api/clients/competitors", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, competitors }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Couldn't save. Try again.");
      const saved = (body.competitors ?? []) as TrackedRival[];
      setRows(saved.map((r) => toRow(r, logos[r.name])));
      setEditing(false);
      setMessage({ tone: "ok", text: "Saved. Every answer is re-read with this list." });
      router.refresh();
    } catch (err) {
      setMessage({ tone: "bad", text: err instanceof Error ? err.message : "Couldn't save. Try again." });
    } finally {
      setSaving(false);
    }
  };

  const track = (s: { name: string; domain: string | null }) => {
    if (full) return;
    const next = [...rows, { name: s.name, domain: s.domain ?? "", aliases: "" }];
    setRows(next);
    if (!editing) void save(next);
  };

  const set = (i: number, patch: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <Card
      id="manage-competitors"
      title="Your competitors"
      hint="The brands you are compared with in every answer and every weekly check. Brands the answers rank that aren't on this list show as “Found in answers”."
      description="Compared with you in every answer. Changes apply to all your scans at once."
      actions={
        !editing ? (
          <button type="button" className={BTN_QUIET} onClick={() => { setEditing(true); setMessage(null); }}>
            Edit list
          </button>
        ) : null
      }
    >
      <div className="px-5 pb-5 pt-3 sm:px-6">
        {!editing ? (
          <ul className="flex flex-wrap gap-2">
            {rows.length === 0 && (
              <li className="text-body-13 text-ink-muted">No competitors yet. Add the brands you compete with.</li>
            )}
            {rows.map((r) => (
              <li key={r.name} className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] py-1 pl-1.5 pr-3 text-body-13 text-ink-secondary">
                <BrandLogo name={r.name} domain={cleanHost(r.domain) || null} size={18} />
                {r.name}
                {r.aliases && <span className="text-[11px] text-ink-faint">· also {r.aliases}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="hidden grid-cols-[1fr_1fr_1.2fr_2.5rem] gap-2 text-[11px] font-[500] text-ink-muted sm:grid">
              <span>Name</span>
              <span>Website</span>
              <span>Also called (comma separated)</span>
              <span />
            </div>
            {rows.map((r, i) => (
              <div key={i} className="grid grid-cols-[1fr_2.5rem] gap-2 rounded-[12px] border border-white/[0.06] p-2 sm:grid-cols-[1fr_1fr_1.2fr_2.5rem] sm:border-0 sm:p-0">
                <input aria-label={`Competitor ${i + 1} name`} className={INPUT} value={r.name} maxLength={40} placeholder="Brand name" onChange={(e) => set(i, { name: e.target.value })} />
                <button
                  type="button"
                  aria-label={`Remove ${r.name || `competitor ${i + 1}`}`}
                  onClick={() => setRows(rows.filter((_, j) => j !== i))}
                  className={`row-span-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-white/[0.08] text-ink-muted transition-colors hover:border-white/[0.16] hover:text-ink sm:order-last sm:row-span-1 ${FOCUS}`}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
                  </svg>
                </button>
                <input aria-label={`Competitor ${i + 1} website`} className={INPUT} value={r.domain} maxLength={80} placeholder="brand.com" onChange={(e) => set(i, { domain: e.target.value })} />
                <input aria-label={`Other names for competitor ${i + 1}`} className={INPUT} value={r.aliases} maxLength={160} placeholder="e.g. Rothys, Rothy's shoes" onChange={(e) => set(i, { aliases: e.target.value })} />
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-2">
              {!full && (
                <button type="button" className={BTN_QUIET} onClick={() => setRows([...rows, { name: "", domain: "", aliases: "" }])}>
                  <span aria-hidden>+</span> Add competitor
                </button>
              )}
              <span className="ml-auto flex gap-2">
                <button
                  type="button"
                  className={BTN_QUIET}
                  onClick={() => {
                    setRows(initial.map((r) => toRow(r, logos[r.name])));
                    setEditing(false);
                  }}
                >
                  Cancel
                </button>
                <button type="button" className={BTN_PRIMARY} disabled={saving} onClick={() => save(rows)}>
                  {saving ? "Saving…" : "Save"}
                </button>
              </span>
            </div>
          </div>
        )}

        {ideas.length > 0 && !full && (
          <div className="mt-5 border-t border-white/[0.06] pt-4">
            <p className="text-[12px] text-ink-muted">Found in answers, not on your list. Track one to compare it every week.</p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {ideas.map((s) => (
                <li key={s.name}>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => track(s)}
                    className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border border-dashed border-white/[0.14] py-1 pl-1.5 pr-3 text-body-13 text-ink-secondary transition-colors hover:border-accent/50 hover:text-ink disabled:opacity-50 ${FOCUS}`}
                  >
                    <BrandLogo name={s.name} domain={s.domain} size={18} />
                    {s.name}
                    <span className="numeric text-[11px] text-ink-faint">{s.mentions}</span>
                    <span aria-hidden className="text-accent">+</span>
                    <span className="sr-only">Track {s.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {message && (
          <p role="status" className={`mt-3 text-[12px] ${message.tone === "ok" ? "text-ink-muted" : "text-danger"}`}>
            {message.text}
          </p>
        )}
      </div>
    </Card>
  );
}
