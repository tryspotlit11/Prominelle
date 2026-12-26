"use client";

import { useState } from "react";
import { CheckIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, FOCUS } from "@/components/app/features/ui";
import type { PublishConnection, PublishKind } from "@/lib/publish";

/* Settings → Connections → Publishing (18 Dec). Connect the CMS once;
   every finished article then goes there as a draft in one click. The
   details are checked against the CMS before they are saved. */

type KindInfo = { id: PublishKind; label: string; site: string; secret: string; user?: string; extra?: string; help: string };

const INPUT = `h-10 w-full rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-3 text-body-13 text-ink placeholder:text-ink-muted ${FOCUS}`;

export default function Publishing({ initial, kinds }: { initial: PublishConnection[]; kinds: KindInfo[] }) {
  const [list, setList] = useState(initial);
  const [kind, setKind] = useState<PublishKind | null>(null);
  const [form, setForm] = useState({ siteUrl: "", secret: "", username: "", collectionId: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const k = kinds.find((x) => x.id === kind) ?? null;

  async function connect() {
    if (!k) return;
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: k.id, ...form }) }).catch(() => null);
    const data = (res ? await res.json().catch(() => ({})) : {}) as { connection?: PublishConnection; error?: string };
    setBusy(false);
    if (!res?.ok || !data.connection) {
      setErr(data.error ?? "Couldn't connect. Try again.");
      return;
    }
    setList((l) => [...l, data.connection!]);
    setKind(null);
    setForm({ siteUrl: "", secret: "", username: "", collectionId: "" });
  }

  async function remove(id: string) {
    await fetch("/api/publish", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => null);
    setList((l) => l.filter((c) => c.id !== id));
  }

  return (
    <div className="flex w-full flex-col gap-4">
      {list.length > 0 && (
        <ul className="flex flex-col divide-y divide-white/[0.06] rounded-[12px] border border-white/[0.07]">
          {list.map((c) => (
            <li key={c.id} className="flex items-center gap-3 px-4 py-3">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#4fd1a5]/15 text-[#4fd1a5]">
                <CheckIcon size={10} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-13 text-ink">{c.label}</span>
                <span className="block truncate text-[12px] text-ink-muted">{c.lastUsedAt ? `Last draft sent ${new Date(c.lastUsedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : "Ready. Articles arrive as drafts."}</span>
              </span>
              <button type="button" onClick={() => remove(c.id)} className={`${BTN_QUIET} min-h-8 px-2.5`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      {!k ? (
        <div className="flex flex-wrap gap-2">
          {kinds.map((x) => (
            <button key={x.id} type="button" onClick={() => { setKind(x.id); setErr(null); }} className={`${BTN_SECONDARY} min-h-9`}>
              + {x.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-[12px] border border-white/[0.09] bg-white/[0.02] p-4">
          <p className="text-body-13 font-[550] text-ink">Connect {k.label}</p>
          <p className="text-[12px] leading-5 text-ink-muted">{k.help}</p>
          <input className={INPUT} placeholder={k.site} aria-label={k.site} value={form.siteUrl} onChange={(e) => setForm({ ...form, siteUrl: e.target.value })} />
          {k.user && <input className={INPUT} placeholder={k.user} aria-label={k.user} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} autoComplete="off" />}
          {k.extra && <input className={INPUT} placeholder={k.extra} aria-label={k.extra} value={form.collectionId} onChange={(e) => setForm({ ...form, collectionId: e.target.value })} />}
          <input className={INPUT} type="password" placeholder={k.secret} aria-label={k.secret} value={form.secret} onChange={(e) => setForm({ ...form, secret: e.target.value })} autoComplete="new-password" />
          {err && <p className="text-[13px] text-danger">{err}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={connect} disabled={busy || !form.siteUrl.trim()} className={`${BTN_PRIMARY} min-h-9 disabled:opacity-50`}>
              {busy ? "Checking…" : "Check and connect"}
            </button>
            <button type="button" onClick={() => setKind(null)} className={`${BTN_QUIET} min-h-9`}>
              Cancel
            </button>
          </div>
          <p className="text-[11.5px] text-ink-muted">Stored encrypted on our server, never shown again. Prominelle only creates drafts; it never publishes or deletes.</p>
        </div>
      )}
    </div>
  );
}
