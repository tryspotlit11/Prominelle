"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, LINK } from "@/components/app/features/ui";
import { writeRequest } from "@/lib/moves/links";

/* One click writes the page (31 Dec). The task already knows the question,
   the page type and the notes, so there is no form: AI starts, the page
   opens on its progress, and it lands in "Waiting for you". "Change"
   opens the same form as before, filled in. */
export default function WriteButton({ href, label, className = `${BTN_PRIMARY} min-h-9`, change = true, about }: { href: string; label: string; className?: string; change?: boolean; /** what is written, for screen readers when several buttons share a label */ about?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ text: string; upgrade?: string } | null>(null);
  const sent = useRef(false);
  const request = writeRequest(href);

  if (!request) {
    return (
      <Link href={href} className={className} aria-label={about ? `${label}: ${about}` : undefined}>
        {label}
        <ArrowRightIcon size={13} />
      </Link>
    );
  }

  async function write() {
    if (sent.current) return;
    sent.current = true;
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request) }).catch(() => null);
    const data = (res ? await res.json().catch(() => ({})) : {}) as { id?: string; error?: string; upgradeUrl?: string };
    if (res?.ok && data.id) {
      router.push(`/app/content/${data.id}`);
      return;
    }
    sent.current = false;
    setBusy(false);
    setErr({ text: data.error ?? "Couldn't start. Try again.", upgrade: data.upgradeUrl });
  }

  return (
    <span className="flex flex-col items-start gap-1.5 sm:items-end">
      <span className="flex items-center gap-1">
        {change && (
          <Link href={href} className={`${BTN_QUIET} order-last min-h-9 px-2.5 sm:order-first`} aria-label={`Change the page type or notes first${about ? `: ${about}` : ""}`}>
            Change
          </Link>
        )}
        <button type="button" onClick={write} disabled={busy} className={`${className} whitespace-nowrap disabled:opacity-60`} aria-label={about ? `${label}: ${about}` : undefined}>
          {busy ? "Starting…" : label}
          {!busy && <ArrowRightIcon size={13} />}
        </button>
      </span>
      {err && (
        <span role="alert" className="max-w-[34ch] text-[12px] text-danger sm:text-right">
          {err.text}{" "}
          {err.upgrade && <Link href={err.upgrade} className={LINK}>See plans</Link>}
        </span>
      )}
    </span>
  );
}
