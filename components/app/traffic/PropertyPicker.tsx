"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BTN_PRIMARY, FOCUS, LINK } from "@/components/app/features/ui";
import type { GaProperty } from "@/lib/ga";

/* Which Google Analytics property is this website? Asked once, and only
   when we can't tell from the address. */
export default function PropertyPicker({ domain, choices, current }: { domain: string; choices: GaProperty[]; current?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(!current);
  const [value, setValue] = useState(current ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!open) return <button type="button" onClick={() => setOpen(true)} className={`cursor-pointer text-[12px] ${LINK}`}>Change</button>;

  async function save() {
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/ga", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain, property: value }) }).catch(() => null);
    const data = (await res?.json().catch(() => ({}))) as { error?: string } | undefined;
    setBusy(false);
    if (!res?.ok) return setErr(data?.error ?? "Couldn't save. Try again.");
    if (current) setOpen(false);
    router.refresh();
  }

  return (
    <span className="flex flex-wrap items-center gap-2">
      <select aria-label="Google Analytics property" value={value} onChange={(e) => setValue(e.target.value)} className={`min-h-9 max-w-full rounded-[10px] border border-white/[0.09] bg-surface-raised px-3 text-body-13 text-ink ${FOCUS}`}>
        <option value="" disabled>Choose your website</option>
        {choices.map((c) => (
          <option key={c.property} value={c.property}>{c.name}</option>
        ))}
      </select>
      <button type="button" onClick={save} disabled={busy || !value} className={`${BTN_PRIMARY} min-h-9`}>{busy ? "Saving…" : "Use this one"}</button>
      {err && <span role="alert" className="text-[12px] text-danger">{err}</span>}
    </span>
  );
}
