"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Favicon from "@/components/home/Favicon";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, LINK, PANEL, formatDate, plural } from "@/components/app/features/ui";
import { PROSE } from "@/components/app/content/shared";
import { mdToHtml } from "@/lib/content/markdown";
import { CHANNELS, DOORS, type ChannelId, type Door, type Pack, type Version } from "@/lib/packs/types";

/* One gap pack, top to bottom: 1 make the content, 2 get onto the pages
   AI reads, 3 check it worked. One action per row. */

export interface MainPage {
  href: string;
  label: string;
  liveUrl: string | null;
}

export interface LiveRow {
  label: string;
  url: string;
  at: string;
  /** answers since publishing that cited this exact link */
  cited: number;
  /** scans run since publishing */
  scans: number;
}

async function call(pack: string, method: "POST" | "PATCH", body: unknown): Promise<Version> {
  const res = await fetch(`/api/packs/${pack}`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => ({}))) as { version?: Version; error?: string };
  if (!res.ok || !data.version) throw new Error(data.error || "That didn’t work. Try again.");
  return data.version;
}

function Step({ n, title, hint, children }: { n: number; title: string; hint: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${n}`} className="flex flex-col gap-3">
      <div className="flex items-baseline gap-3">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-spot/15 text-[12px] font-[600] text-spot" aria-hidden>
          {n}
        </span>
        <div>
          <h2 id={`step-${n}`} className="text-[16px] font-[550] text-ink">
            {title}
          </h2>
          <p className="text-body-13 text-ink-muted">{hint}</p>
        </div>
      </div>
      <div className={`${PANEL} overflow-hidden`}>{children}</div>
    </section>
  );
}

function Status({ done, children }: { done?: boolean; children: React.ReactNode }) {
  return (
    <span className={`rounded-full px-2 py-px text-[11px] font-[550] ${done ? "bg-spot/15 text-spot" : "bg-white/[0.06] text-ink-muted"}`}>{children}</span>
  );
}

function ChannelRow({
  pack,
  channel,
  version,
  onSaved,
}: {
  pack: string;
  channel: (typeof CHANNELS)[number];
  version: Version | undefined;
  onSaved: (v: Version) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [link, setLink] = useState(version?.liveUrl ?? "");

  const run = async (work: () => Promise<Version>) => {
    setBusy(true);
    setError(null);
    try {
      onSaved(await work());
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "That didn’t work. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };
  const write = async () => {
    if (await run(() => call(pack, "POST", { channel: channel.id }))) setOpen(true);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(version?.body ?? "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Copy is blocked in this browser. Select the text instead.");
    }
  };

  return (
    <li className="border-t border-white/[0.06] first:border-t-0">
      <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-body-15 font-[500] text-ink">
            {channel.label}
            {version?.liveUrl ? <Status done>Live</Status> : version ? <Status>Draft ready</Status> : null}
          </p>
          <p className="mt-0.5 text-body-13 text-ink-muted">{channel.reads}</p>
        </div>
        {version ? (
          <button type="button" className={BTN_SECONDARY} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? "Close" : "Open"}
          </button>
        ) : (
          <button type="button" className={BTN_SECONDARY} disabled={busy} onClick={write}>
            {busy ? "Writing…" : "Write it"}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="px-5 pb-3 text-body-13 text-danger">
          {error}
        </p>
      )}
      {open && version && (
        <div className="flex flex-col gap-4 border-t border-white/[0.06] bg-black/20 px-5 py-4">
          <p className="rounded-[10px] border border-spot/20 bg-spot/[0.05] px-3 py-2 text-body-13 text-ink-secondary">
            <span className="font-[550] text-spot">Your part: </span>
            {channel.you}
          </p>
          <div className={`${PROSE} max-h-[420px] overflow-y-auto`} tabIndex={0} dangerouslySetInnerHTML={{ __html: mdToHtml(version.body, false, false) }} />
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={BTN_PRIMARY} onClick={copy}>
              {copied ? "Copied" : "Copy"}
            </button>
            <a href={channel.open.url} target="_blank" rel="noopener noreferrer" className={BTN_SECONDARY}>
              {channel.open.label}
            </a>
            <button type="button" className={BTN_QUIET} disabled={busy} onClick={write}>
              {busy ? "Writing…" : "Write again"}
            </button>
          </div>
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              void run(() => call(pack, "PATCH", { id: version.id, url: link }));
            }}
          >
            <label htmlFor={`live-${channel.id}`} className="sr-only">
              Link where the {channel.label} is live
            </label>
            <input
              id={`live-${channel.id}`}
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="Posted it? Paste the link here"
              className="min-h-10 min-w-0 flex-1 rounded-[10px] border border-white/[0.1] bg-transparent px-3 text-body-13 text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
            />
            <button type="submit" className={BTN_SECONDARY} disabled={busy || link.trim() === (version.liveUrl ?? "")}>
              Save link
            </button>
          </form>
        </div>
      )}
    </li>
  );
}

function note(d: Door, brand: string, domain: string) {
  const why = d.kind === "paid" ? "What does a listed place cost, and do you work with affiliates?" : "What do you need from us to add it?";
  return `Subject: ${brand} for “${d.title.slice(0, 70)}”\n\nHi,\n\nI make ${brand} (${domain}). Your page “${d.title.slice(0, 90)}” covers this category and ${brand} is not on it yet.\n\n[One honest line: what it does differently, and who it suits.]\n\n${why}\n\nThanks,\n[your name]`;
}

function Doors({ pack, brand, domain, count }: { pack: string; brand: string; domain: string; count: number }) {
  const [doors, setDoors] = useState<Door[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!count) return setDoors([]);
    let alive = true;
    fetch(`/api/packs/${pack}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { doors: Door[] }) => alive && setDoors(d.doors))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [pack, count]);

  if (failed) return <p className="px-5 py-4 text-body-13 text-ink-muted">We couldn’t read those pages right now. Reload to try again.</p>;
  if (!doors) return <p className="px-5 py-4 text-body-13 text-ink-muted" aria-live="polite">Reading the {count} pages AI cites…</p>;
  if (!doors.length) return <p className="px-5 py-4 text-body-13 text-ink-muted">AI cited no outside page for these questions. Your own page is the way in.</p>;

  return (
    <ul>
      {doors.map((d) => (
        <li key={d.url} className={`flex flex-col gap-3 border-t border-white/[0.06] px-5 py-3.5 first:border-t-0 sm:flex-row sm:items-center ${d.kind === "rival" ? "opacity-60" : ""}`}>
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <span className="mt-0.5 shrink-0">
              <Favicon domain={d.domain} size={16} />
            </span>
            <div className="min-w-0">
              <a href={d.url} target="_blank" rel="noopener noreferrer" className="block truncate text-body-13 font-[500] text-ink hover:underline">
                {d.title}
              </a>
              <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px] text-ink-muted">
                <Status done={d.kind === "open" || d.kind === "paid"}>{DOORS[d.kind].label}</Status>
                <span>
                  {d.domain} · cited {plural(d.cited, "time")}
                </span>
              </p>
              {d.proof && <p className="mt-1 line-clamp-1 text-[12px] text-ink-faint">Their page says: “{d.proof}”</p>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {d.kind === "rival" && <span className="text-[12px] text-ink-muted">{DOORS[d.kind].action}</span>}
            {(d.kind === "open" || d.kind === "paid" || d.kind === "ask") && (
              <button
                type="button"
                className={BTN_QUIET}
                onClick={() =>
                  navigator.clipboard
                    .writeText(note(d, brand, domain))
                    .then(() => setCopied(d.url))
                    .catch(() => {})
                }
              >
                {copied === d.url ? "Copied" : "Copy note"}
              </button>
            )}
            {d.kind === "community" ? (
              <a href={d.url} target="_blank" rel="noopener noreferrer" className={BTN_SECONDARY}>
                Open thread
              </a>
            ) : d.link ? (
              <a href={d.link} target="_blank" rel="noopener noreferrer" className={d.kind === "ask" ? BTN_QUIET : BTN_SECONDARY}>
                {d.kind === "ask" ? "Contact page" : "Their form"}
              </a>
            ) : d.kind !== "rival" ? (
              <a href={d.url} target="_blank" rel="noopener noreferrer" className={BTN_QUIET}>
                Open page
              </a>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function PackView({
  pack,
  brand,
  domain,
  versions: initial,
  main,
  proof,
}: {
  pack: Pack;
  brand: string;
  domain: string;
  versions: Version[];
  main: MainPage;
  proof: LiveRow[];
}) {
  const [versions, setVersions] = useState(initial);
  const byChannel = new Map<ChannelId, Version>(versions.map((v) => [v.channel, v]));
  const save = (v: Version) => setVersions((list) => [v, ...list.filter((x) => x.channel !== v.channel)]);
  /* links saved on this visit show at once; counts arrive with the next scan */
  const fresh = versions
    .filter((v) => v.liveUrl && v.liveAt && !proof.some((p) => p.url === v.liveUrl))
    .map((v) => ({ label: CHANNELS.find((c) => c.id === v.channel)!.label, url: v.liveUrl!, at: v.liveAt!, cited: 0, scans: 0 }));
  const live = [...proof.filter((p) => p.url === main.liveUrl || versions.some((v) => v.liveUrl === p.url)), ...fresh];

  return (
    <div className="flex flex-col gap-8">
      <Step n={1} title="Make the content" hint="Start with your own page. Then one version for each place, written for that place.">
        <div className="flex flex-col gap-3 bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-body-15 font-[500] text-ink">
              Page on your site
              <span className="rounded-full bg-spot/15 px-2 py-px text-[11px] font-[550] text-spot">{main.liveUrl ? "Live" : "Start here"}</span>
            </p>
            <p className="mt-0.5 text-body-13 text-ink-muted">Read by ChatGPT and Google. We write it, you check the facts and publish.</p>
          </div>
          <Link href={main.href} className={BTN_PRIMARY}>
            {main.label}
          </Link>
        </div>
        <ul className="border-t border-white/[0.06]">
          {CHANNELS.map((c) => (
            <ChannelRow key={c.id} pack={pack.id} channel={c} version={byChannel.get(c.id)} onSaved={save} />
          ))}
        </ul>
      </Step>

      <Step n={2} title="Get on the pages AI reads" hint="We read each page for how it takes new entries. A way in is not a promise of a yes.">
        <Doors pack={pack.id} brand={brand} domain={domain} count={pack.pages.length} />
      </Step>

      <Step n={3} title="Check it worked" hint="Each new scan asks the same questions again. Give a new link 7 to 14 days.">
        {live.length === 0 ? (
          <p className="px-5 py-4 text-body-13 text-ink-muted">Nothing live yet. Paste a link after you publish and it shows here.</p>
        ) : (
          <ul>
            {live.map((l) => (
              <li key={l.url} className="flex flex-col gap-1 border-t border-white/[0.06] px-5 py-3.5 first:border-t-0 sm:flex-row sm:items-center sm:gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-body-13 font-[500] text-ink">{l.label}</p>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className={`block truncate text-[12px] ${LINK}`}>
                    {l.url}
                  </a>
                </div>
                <p className="text-[12px] text-ink-muted">
                  Live since {formatDate(l.at)} · {l.scans === 0 ? "next scan will check" : l.cited ? `AI cited it ${plural(l.cited, "time")}` : "not cited yet"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Step>
    </div>
  );
}
