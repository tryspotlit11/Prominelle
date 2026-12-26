"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Card from "@/components/app/report/Card";
import { BTN_SECONDARY, FOCUS, formatDate } from "@/components/app/features/ui";
import type { LibraryRow } from "@/lib/moves/library";
import type { HubLog } from "@/lib/moves/store";
import { TYPE_NAME } from "@/lib/moves/types";

/* Results · the Fix Library and the Business Hub log (moved here from
   Recommendations on 23 Dec, to keep that page to what to do next). */

const INPUT = `w-full rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-body-13 text-ink placeholder:text-ink-muted ${FOCUS}`;

export function LibraryCard({ rows, min }: { rows: LibraryRow[]; min: number }) {
  const shown = rows.filter((r) => r.measured > 0);
  return (
    <Card id="library" title="What earned across Prominelle" hint="The Fix Library: every move's verdict, across all brands, anonymous. It re-ranks future moves as verdicts come in." bodyClassName="px-5 pb-5 sm:px-6">
      {shown.length === 0 ? (
        <p className="mt-2 text-body-13 text-ink-secondary">No verdicts yet. The first receipts land a few weeks after the first moves go live; this card then shows which kinds of moves actually got brands named.</p>
      ) : (
        <ul className="mt-2 flex flex-col">
          {rows.map((r) => (
            <li key={r.type} className="flex items-center justify-between gap-3 border-t border-white/[0.06] py-2.5 text-body-13 first:border-t-0">
              <span className="text-ink">{TYPE_NAME[r.type]}</span>
              <span className="numeric text-ink-secondary">
                {r.measured < min ? (
                  <span className="text-ink-muted">{r.measured ? `${r.measured} measured, too few to say` : "not measured yet"}</span>
                ) : (
                  <>
                    {r.worked} of {r.measured} earned{r.medianDays !== null ? ` · ~${r.medianDays} days` : ""}
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function HubCard({ domain, logs }: { domain: string; logs: HubLog[] }) {
  const router = useRouter();
  const [mentions, setMentions] = useState("");
  const [clicks, setClicks] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function save() {
    const m = Number(mentions);
    const c = Number(clicks);
    if (!/^\d+$/.test(mentions) || !/^\d+$/.test(clicks)) {
      setErr("Enter whole numbers for both.");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/moves/facts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain, mentions: m, clicks: c }) });
    setBusy(false);
    if (!res.ok) {
      setErr("Couldn't save. Try again.");
      return;
    }
    setMentions("");
    setClicks("");
    router.refresh();
  }
  return (
    <Card id="hub" title="ChatGPT Business Hub log" hint="OpenAI's Business Hub shows mentions and clicks for the last 28 days only, with no history. Copy the two numbers here each week to keep a trend." bodyClassName="px-5 pb-5 sm:px-6">
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <label className="flex w-28 flex-col gap-1.5">
          <span className="text-[12px] text-ink-secondary">Mentions</span>
          <input inputMode="numeric" className={INPUT} value={mentions} onChange={(e) => { setMentions(e.target.value); setErr(null); }} />
        </label>
        <label className="flex w-28 flex-col gap-1.5">
          <span className="text-[12px] text-ink-secondary">Clicks</span>
          <input inputMode="numeric" className={INPUT} value={clicks} onChange={(e) => { setClicks(e.target.value); setErr(null); }} />
        </label>
        <button type="button" onClick={save} disabled={busy} className={`${BTN_SECONDARY} min-h-9`}>
          {busy ? "Saving…" : "Log this week"}
        </button>
      </div>
      {err && <p className="mt-2 text-[13px] text-danger">{err}</p>}
      {logs.length > 0 ? (
        <ul className="mt-3 flex flex-col">
          {logs.slice(0, 6).map((l) => (
            <li key={l.loggedOn} className="numeric flex justify-between border-t border-white/[0.06] py-2 text-body-13 text-ink-secondary">
              <span>{formatDate(l.loggedOn)}</span>
              <span>
                {l.mentions} mentions · {l.clicks} clicks
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-[12px] text-ink-muted">Nothing logged yet. The 28-day numbers, typed in weekly, become a real trend.</p>
      )}
    </Card>
  );
}
