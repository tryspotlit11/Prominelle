import type { CSSProperties } from "react";
import Link from "next/link";
import InView from "@/components/site/InView";
import Reveal from "@/components/motion/Reveal";
import Favicon from "@/components/home/Favicon";
import { Window } from "@/components/site/fragments";
import { IconTile } from "@/components/site/SiteIcon";
import type { IconName } from "@/lib/site-data";

/* Pieces for /agencies. Only what exists in the app today is shown as
   built (app/app/clients, ClientPortfolio, SchedulePanel, CSV export,
   app/app/clients/[id]/record). The public report link was removed on
   8 Oct 2026, so client report links are Planned. White-label and
   team seats are defined in lib/plans.ts but not offered, so they are
   labelled Planned. Client brands below are fictional sample data. */

const i = (n: number) => ({ "--i": n }) as CSSProperties;
const UP = "text-[#7fd1a6]";
const DOWN = "text-[#f0a3a3]";

type Tone = "bad" | "warn" | "good";
/* The same tones the real app uses (components/app/features/ui.tsx). */
const TONE: Record<Tone, string> = {
  bad: "bg-danger/[0.12] text-danger",
  warn: "border border-white/[0.12] text-ink-secondary",
  good: "bg-accent/[0.12] text-accent",
};
const TONE_ICON: Record<Tone, string> = { bad: "!", warn: "•", good: "✓" };

const CLIENTS: {
  name: string;
  domain: string;
  status: string;
  tone: Tone;
  score: number;
  delta: number;
  rank: number;
  fixes: number;
  weekly: boolean;
  next: string;
}[] = [
  { name: "Larkspur Dental", domain: "larkspurdental.com", status: "2 sources lost", tone: "bad", score: 31, delta: -4, rank: 5, fixes: 3, weekly: true, next: "In 2 days" },
  { name: "Copperleaf Coffee", domain: "copperleafcoffee.com", status: "Needs a look", tone: "warn", score: 22, delta: 1, rank: 6, fixes: 5, weekly: true, next: "In 4 days" },
  { name: "Acme Email", domain: "acmeemail.com", status: "Steady", tone: "good", score: 48, delta: 6, rank: 4, fixes: 2, weekly: true, next: "In 5 days" },
  { name: "Tidewater Travel", domain: "tidewatertravel.com", status: "Steady", tone: "good", score: 57, delta: 2, rank: 2, fixes: 1, weekly: false, next: "—" },
];

function Delta({ d }: { d: number }) {
  return (
    <span className={`numeric text-[11px] ${d >= 0 ? UP : DOWN}`}>
      <span aria-hidden>{d >= 0 ? "▲" : "▼"}</span>
      {Math.abs(d)}
      <span className="sr-only">{d >= 0 ? " up" : " down"} since last scan</span>
    </span>
  );
}

function Toggle({ on }: { on: boolean }) {
  return (
    <span className={`relative inline-flex h-4 w-7 shrink-0 rounded-full ${on ? "bg-accent" : "bg-white/[0.12]"}`}>
      <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${on ? "left-3.5" : "left-0.5"}`} />
      <span className="sr-only">{on ? "On" : "Off"}</span>
    </span>
  );
}

/* hero: the brands list, sorted by what needs attention first */
export function PortfolioBoard() {
  return (
    <InView>
      <Window tag="example" title={<>Brands<span className="hidden sm:inline"> · needs attention first</span></>} bodyClassName="p-0">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_3.5rem] gap-3 border-b border-white/[0.06] px-4 py-2.5 text-[11px] text-ink-muted sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_4.5rem_3rem_4.5rem_4rem] sm:px-5">
          <span>Brand</span>
          <span>Status</span>
          <span className="text-right">Score</span>
          <span className="hidden text-right sm:block">Rank</span>
          <span className="hidden text-right sm:block">Open fixes</span>
          <span className="hidden sm:block">Weekly</span>
        </div>
        <ul>
          {CLIENTS.map((c, k) => (
            <li
              key={c.name}
              className={`fx-rise grid grid-cols-[minmax(0,1fr)_auto_3.5rem] items-center gap-3 border-b border-white/[0.05] px-4 py-3 last:border-0 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_4.5rem_3rem_4.5rem_4rem] sm:px-5 ${
                k === 0 ? "bg-white/[0.02]" : ""
              }`}
              style={i(k)}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Favicon domain={c.domain} letter tone={c.name === "Acme Email" ? "accent" : "neutral"} size={22} />
                <span className="min-w-0">
                  <span className="block truncate text-body-13 font-[500] text-ink">{c.name}</span>
                  <span className="hidden truncate text-[11px] text-ink-muted sm:block">{c.domain}</span>
                </span>
              </span>
              <span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-[500] ${TONE[c.tone]}`}>
                  <span aria-hidden>{TONE_ICON[c.tone]}</span>
                  {c.status}
                </span>
              </span>
              <span className="flex flex-col items-end">
                <span className="numeric text-body-13 text-ink">{c.score}</span>
                <Delta d={c.delta} />
              </span>
              <span className="numeric hidden text-right text-body-13 text-ink-secondary sm:block">#{c.rank}</span>
              <span className="numeric hidden text-right text-body-13 text-ink-secondary sm:block">{c.fixes}</span>
              <span className="hidden sm:block">
                <Toggle on={c.weekly} />
              </span>
            </li>
          ))}
        </ul>
      </Window>
    </InView>
  );
}

/* [01] the four-step spine */
export const LOOP: { n: string; id: string; title: string; line: string; icon: IconName }[] = [
  { n: "01", id: "pitch", title: "Pitch", line: "Scan a prospect before the first call.", icon: "radar" },
  { n: "02", id: "deliver", title: "Deliver", line: "Every client in one list, re-checked weekly.", icon: "agency" },
  { n: "03", id: "report", title: "Report", line: "Export prompts and sources to CSV.", icon: "report" },
  { n: "04", id: "prove", title: "Prove", line: "Show before and after for each fix.", icon: "research" },
];

export function LoopStrip() {
  return (
    <ol className="relative mt-14 grid gap-3 sm:mt-16 sm:grid-cols-2 lg:grid-cols-4">
      {LOOP.map((s) => (
        <li key={s.id}>
          <Reveal className="h-full">
            <Link
              href={`#${s.id}`}
              className="surface-premium group relative flex h-full flex-col rounded-[20px] p-6 transition-transform duration-300 hover:-translate-y-0.5"
            >
              <span className="flex items-center justify-between">
                <IconTile name={s.icon} size={40} />
                <span className="font-mono text-[11px] text-ink-muted">{s.n}</span>
              </span>
              <span className="mt-5 text-title-20 text-ink">{s.title}</span>
              <span className="mt-1.5 text-body-15 text-ink-secondary">{s.line}</span>
            </Link>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

/* row: weekly re-checks per brand */
export function ScheduleBoard() {
  return (
    <InView>
      <Window tag="example" title="Weekly re-checks">
        <ul className="divide-y divide-white/[0.06]">
          {CLIENTS.map((c, k) => (
            <li key={c.name} className="fx-rise flex items-center gap-3 py-2.5" style={i(k)}>
              <Favicon domain={c.domain} letter tone={c.name === "Acme Email" ? "accent" : "neutral"} size={20} />
              <span className="min-w-0 flex-1 truncate text-body-13 text-ink">{c.name}</span>
              <span className="w-20 text-right text-[12px] text-ink-muted">{c.weekly ? c.next : "Off"}</span>
              <Toggle on={c.weekly} />
            </li>
          ))}
        </ul>
        <p className="fx-rise mt-3 rounded-lg bg-white/[0.04] px-3 py-2 text-[12px] text-ink-secondary" style={i(5)}>
          Same questions every week, so each change is like for like.
        </p>
      </Window>
    </InView>
  );
}

/* row: what you can send a client today, and what's planned */
export function ShareBoard() {
  return (
    <InView>
      <Window tag="example" title={<>Share<span className="hidden sm:inline"> · Acme Email</span></>}>
        <p className="fx-rise text-[11px] font-[500] uppercase tracking-[0.06em] text-ink-muted" style={i(0)}>
          Export
        </p>
        <div className="fx-rise mt-2 flex flex-wrap gap-2" style={i(3)} aria-hidden>
          {["Prompts · CSV", "Sources · CSV"].map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] px-3 py-1.5 text-[12px] text-ink-secondary">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
              </svg>
              {t}
            </span>
          ))}
        </div>
        <div className="fx-rise mt-5 flex items-center gap-3 rounded-xl border border-dashed border-white/[0.12] px-3.5 py-3" style={i(4)}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.1] text-[10px] text-ink-muted" aria-hidden>
            Logo
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-body-13 text-ink-secondary">Client report links with your logo</span>
            <span className="block text-[11px] text-ink-muted">White-label</span>
          </span>
          <PlannedTag />
        </div>
      </Window>
    </InView>
  );
}

export function PlannedTag() {
  return <span className="shrink-0 rounded-full border border-white/[0.12] px-2 py-0.5 text-[11px] font-[500] text-ink-secondary">Planned</span>;
}

/* [03] built vs planned, stated plainly */
export function BuiltPlanned({ built, planned, note }: { built: string[]; planned: string[]; note: string }) {
  return (
    <Reveal className="surface-premium overflow-hidden rounded-[24px]">
      <div className="grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="p-6 sm:p-9">
          <h3 className="text-title-20 text-ink">Built today</h3>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {built.map((t) => (
              <li key={t} className="flex items-start gap-2.5 text-body-15 text-ink-secondary">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-white/[0.06] bg-white/[0.015] p-6 sm:p-9 lg:border-l lg:border-t-0">
          <h3 className="text-title-20 text-ink">Planned</h3>
          <ul className="mt-5 grid gap-3">
            {planned.map((t) => (
              <li key={t} className="flex items-center gap-2.5 text-body-15 text-ink-secondary">
                <span aria-hidden className="h-5 w-5 shrink-0 rounded-full border border-dashed border-white/[0.25]" />
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-8 border-t border-white/[0.06] pt-5 text-body-13 text-ink-muted">{note}</p>
        </div>
      </div>
    </Reveal>
  );
}
