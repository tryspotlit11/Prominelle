"use client";

import { useEffect, useState } from "react";
import Favicon from "@/components/home/Favicon";
import HeroGlobe from "@/components/home/HeroGlobe";
import RadarScope from "@/components/auth/RadarScope";
import ProminelleMark from "@/components/chrome/ProminelleMark";
import { loadPreview } from "@/lib/scan-storage";
import { countryOf, languageOf } from "@/lib/markets";
import { questionCount, selectedPrompts, type ScanPreview } from "@/lib/scan-setup";

/* The right half of the scan flow: the product assembling itself from the
   visitor's answers — Otterly fills a dashboard skeleton, Trakkr floats a
   card that changes per step. Ours sits on Prominelle's own ground: a
   halftone field, the 3D planet on the horizon, and one scene per step,
   each built only from their data or plainly empty until the scan runs.

     read         radar scope sweeping their site
     brand        their workspace: logo, name, market, the four numbers
     competitors  brand ranking — logos, names, their row highlighted
     prompts      the questions flowing out to AI, in their market
     account/run  the real finding, and what unlocks

   A visual twin of the form on the left, so the page marks it aria-hidden. */

export type StageStep = "domain" | "read" | "brand" | "competitors" | "prompts" | "account" | "run";

export default function ScanStage({
  step,
  domain,
  preview: given,
  elapsed = 0,
}: {
  step: StageStep;
  domain?: string | null;
  /** Omit to read the saved setup (auth pages). */
  preview?: ScanPreview | null;
  elapsed?: number;
}) {
  const [stored, setStored] = useState<ScanPreview | null>(null);
  useEffect(() => {
    if (given === undefined && domain) setStored(loadPreview(domain));
  }, [given, domain]);
  const p = given ?? stored;

  let scene: React.ReactNode;
  if (!p || step === "domain" || step === "read") {
    scene = (
      <div className="w-full max-w-[24rem]">
        <RadarScope domain={domain} />
        <p className="mt-8 text-center text-body-13 text-ink-muted">
          {domain ? `Reading ${domain}` : "Your site goes in the middle"}
        </p>
      </div>
    );
  } else if (step === "brand") {
    scene = <Workspace p={p} />;
  } else if (step === "competitors") {
    scene = <Ranking p={p} />;
  } else if (step === "prompts") {
    scene = <Questions p={p} />;
  } else {
    scene = <Finding p={p} step={step} elapsed={elapsed} />;
  }

  return (
    <div className="relative h-full w-full overflow-hidden border-l border-white/[0.05] bg-[#0d0d0d]">
      {/* halftone field */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(rgb(214 227 255 / 0.1) 1px, transparent 1.6px)",
          backgroundSize: "16px 16px",
          maskImage: "radial-gradient(75% 65% at 55% 40%, #000 15%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(75% 65% at 55% 40%, #000 15%, transparent 78%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(55% 45% at 55% 0%, rgb(214 227 255 / 0.07), transparent 70%)" }}
      />
      {/* the planet on the horizon — three.js on capable desktops */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%]">
        <HeroGlobe gl horizon={170} scale={0.95} arcLift={40} className="fade-edges" />
      </div>

      <div className="relative flex h-full items-center justify-center px-10 pb-10 pt-24">
        <div key={step} className="rise flex w-full justify-center">
          <div className="stage-float w-full max-w-[30rem] [perspective:1600px]">
            <div className="[transform:rotateX(4deg)_rotateY(-8deg)] [transform-style:preserve-3d]">
              {scene}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── shared pieces ───────────────────────────────────────────────── */

const CARD =
  "overflow-hidden rounded-[18px] border border-white/[0.1] bg-[#141414]/95 shadow-[0_50px_120px_-30px_rgb(0_0_0/0.95),0_0_0_1px_rgb(255_255_255/0.05)] backdrop-blur";

function Logo({ name, domain, size = 18 }: { name: string; domain?: string; size?: number }) {
  return domain ? <Favicon domain={domain} size={size} /> : <Favicon domain={name} letter size={size} />;
}

function MarketChip({ p }: { p: ScanPreview }) {
  const c = countryOf(p.market.country);
  const l = languageOf(p.market.language);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] px-2.5 py-0.5 text-[12px] text-ink-secondary">
      <span className="numeric text-[10px] font-[600] text-accent">{c.code === "global" ? "GL" : c.code.toUpperCase()}</span>
      {c.name} · {l.name}
    </span>
  );
}

function Skel({ w = "100%", h = 8 }: { w?: string; h?: number }) {
  return <span className="block rounded-full bg-white/[0.07] shimmer" style={{ width: w, height: h }} />;
}

/* ── brand: the workspace they're setting up ─────────────────────── */

function Workspace({ p }: { p: ScanPreview }) {
  const name = p.brand.brandName.trim() || p.domain;
  return (
    <div className={CARD}>
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="h-2 w-2 rounded-full bg-white/[0.12]" />
          <span className="h-2 w-2 rounded-full bg-white/[0.12]" />
          <span className="h-2 w-2 rounded-full bg-white/[0.12]" />
        </span>
        <span className="ml-2 text-[11px] text-ink-faint">prominelle.com/app</span>
      </div>
      <div className="grid grid-cols-[8.5rem_1fr]">
        <div className="border-r border-white/[0.06] p-3">
          <div className="flex items-center gap-2 rounded-[10px] bg-white/[0.04] p-2">
            <Favicon domain={p.domain} size={20} />
            <span className="min-w-0">
              <span className="block truncate text-[12px] font-[550] text-ink">{name}</span>
              <span className="block truncate text-[10px] text-ink-muted">{p.domain}</span>
            </span>
          </div>
          <ul className="mt-3 flex flex-col gap-1 text-[12px]">
            {["Overview", "Questions", "Sources", "Competitors"].map((item, i) => (
              <li
                key={item}
                className={`rounded-[8px] px-2 py-1.5 ${i === 0 ? "bg-accent/12 text-ink" : "text-ink-muted"}`}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-body-13 font-[550] text-ink">Overview</span>
            <MarketChip p={p} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {["Visibility rate", "Average rank", "Answers naming you", "Sources"].map((k) => (
              <div key={k} className="rounded-[10px] border border-white/[0.06] bg-white/[0.02] p-2.5">
                <span className="block text-[10px] text-ink-muted">{k}</span>
                <span className="mt-1.5 block text-body-15 font-[550] text-ink-faint">—</span>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-[10px] border border-white/[0.06] bg-white/[0.02] p-2.5">
            <span className="block text-[10px] text-ink-muted">Visibility over time</span>
            <svg viewBox="0 0 200 48" className="mt-2 h-12 w-full">
              <path d="M0 38 C 30 34, 45 20, 70 24 S 120 36, 140 22 S 180 12, 200 16" fill="none" stroke="rgb(255 255 255 / 0.35)" strokeWidth="1.5" strokeDasharray="3 4" />
            </svg>
          </div>
          <p className="mt-3 text-[11px] text-ink-faint">Fills in when your first scan finishes.</p>
        </div>
      </div>
    </div>
  );
}

/* ── competitors: brand ranking ──────────────────────────────────── */

function Ranking({ p }: { p: ScanPreview }) {
  const brand = p.brand.brandName.trim() || p.domain;
  /* order from the live answer where we have it, then the rest they track */
  const fromAnswer = (p.finding?.ranked ?? []).filter((r) => r.you || p.competitors.includes(r.name));
  const names = [
    ...fromAnswer.map((r) => (r.you ? brand : r.name)),
    ...p.competitors,
    brand,
  ].filter((n, i, all) => all.indexOf(n) === i);
  const rows = names.slice(0, 7);

  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3.5">
        <span className="text-body-15 font-[550] text-ink">Brand ranking</span>
        <MarketChip p={p} />
      </div>
      <div className="grid grid-cols-[1.5rem_1fr_5rem] gap-3 px-5 pt-3 text-[11px] text-ink-faint">
        <span>#</span>
        <span>Brand</span>
        <span className="text-right">Visibility</span>
      </div>
      <ol className="px-3 pb-3 pt-1">
        {rows.map((n, i) => {
          const you = n === brand;
          return (
            <li
              key={n}
              className={`grid grid-cols-[1.5rem_1fr_5rem] items-center gap-3 rounded-[10px] px-2 py-2 text-body-13 ${
                you ? "bg-spot/[0.1] shadow-[inset_0_0_0_1px_rgb(236_208_140/0.45)]" : ""
              }`}
            >
              <span className="numeric text-ink-faint">{i + 1}</span>
              <span className="flex min-w-0 items-center gap-2.5">
                {you ? <Favicon domain={p.domain} size={18} /> : <Logo name={n} domain={p.domains[n]} />}
                <span className={`truncate ${you ? "font-[550] text-ink" : "text-ink-secondary"}`}>{n}</span>
                {you && <span className="text-[11px] font-[550] text-spot">You</span>}
              </span>
              <Skel w={`${72 - i * 8}%`} h={6} />
            </li>
          );
        })}
      </ol>
      <p className="border-t border-white/[0.06] px-5 py-3 text-[11px] text-ink-faint">
        Order from a live AI answer. Scores fill in after your scan.
      </p>
    </div>
  );
}

/* ── prompts: the questions going out to AI ──────────────────────── */

function Questions({ p }: { p: ScanPreview }) {
  const chosen = selectedPrompts(p);
  const shown = chosen.slice(0, 4);
  return (
    <div className="flex flex-col items-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#141414] px-3.5 py-2 text-body-13 text-ink shadow-[0_0_40px_-8px_rgb(255_255_255/0.5)]">
        <ProminelleMark className="h-4 w-4 text-ink" />
        Asking ChatGPT
      </span>
      {/* the questions fanning out */}
      <svg viewBox="0 0 300 70" className="h-16 w-[80%]" aria-hidden>
        {[30, 90, 150, 210, 270].map((x) => (
          <path
            key={x}
            d={`M150 0 C 150 35, ${x} 35, ${x} 70`}
            fill="none"
            stroke="rgb(255 255 255 / 0.35)"
            strokeWidth="1"
            className="stage-flow"
          />
        ))}
      </svg>
      <div className={`${CARD} w-full`}>
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3.5">
          <span className="text-body-15 font-[550] text-ink">Questions we&apos;ll ask</span>
          <MarketChip p={p} />
        </div>
        <ol className="flex flex-col gap-1 px-5 py-3">
          {shown.map((q, i) => (
            <li key={q.slot} className="flex gap-3 py-1.5 text-body-13 text-ink-secondary">
              <span className="numeric w-5 shrink-0 text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
              <span className="line-clamp-2">{q.text}</span>
            </li>
          ))}
          {shown.length === 0 && <li className="py-2 text-body-13 text-ink-muted">Pick at least one question.</li>}
        </ol>
        <p className="border-t border-white/[0.06] px-5 py-3 text-[11px] text-ink-faint">
          {questionCount(p)} questions in total, including one about {p.brand.brandName || "your brand"}.
        </p>
      </div>
    </div>
  );
}

/* ── account / run: the real finding ─────────────────────────────── */

function Finding({ p, step, elapsed }: { p: ScanPreview; step: StageStep; elapsed: number }) {
  const f = p.finding;
  const brand = p.brand.brandName;
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3.5">
        <span className="flex min-w-0 items-center gap-2.5">
          <Favicon domain={p.domain} size={20} />
          <span className="truncate text-body-13 font-[550] text-ink">{brand}</span>
        </span>
        {step === "run" ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] text-accent">
            <span className="dot-ping inline-block h-1.5 w-1.5 rounded-full bg-accent" />
            Scanning · {elapsed}s
          </span>
        ) : (
          <MarketChip p={p} />
        )}
      </div>

      {f ? (
        <>
          <div className="px-5 pt-4">
            <p className="text-[12px] text-ink-muted">First result · we asked AI</p>
            <p className="mt-1 text-body-15 text-ink">&ldquo;{f.question}&rdquo;</p>
          </div>
          <ol className="mt-3 flex flex-col px-3">
            {f.ranked.slice(0, 5).map((r, i) => (
              <li
                key={r.name}
                className={`flex items-center gap-3 rounded-[10px] px-2 py-2 text-body-13 ${
                  r.you ? "bg-spot/[0.1] text-ink" : "text-ink-secondary"
                }`}
              >
                <span className="numeric w-4 text-right text-ink-faint">{i + 1}</span>
                {r.you ? <Favicon domain={p.domain} size={18} /> : <Logo name={r.name} domain={p.domains[r.name]} />}
                <span className="min-w-0 flex-1 truncate">{r.name}</span>
                {r.you && <span className="text-[12px] font-[550] text-spot">You</span>}
              </li>
            ))}
            {!f.named && (
              <li className="flex items-center gap-3 rounded-[10px] border border-dashed border-white/[0.1] px-2 py-2 text-body-13 text-ink-muted">
                <span className="w-4 text-right">—</span>
                <Favicon domain={p.domain} size={18} />
                <span className="min-w-0 flex-1 truncate">{brand}</span>
                <span className="text-[12px]">Not named</span>
              </li>
            )}
          </ol>
          {f.sources.length > 0 && (
            <div className="mt-3 border-t border-white/[0.06] px-5 py-3.5">
              <p className="text-[12px] text-ink-muted">Pages it read</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {f.sources.map((s) => (
                  <span key={s.domain} className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] py-0.5 pl-1 pr-2.5 text-[12px] text-ink-secondary">
                    <Favicon domain={s.domain} size={14} />
                    {s.domain}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="px-5 py-5 text-body-13 text-ink-muted">Your first result appears here.</p>
      )}

      <div className="border-t border-white/[0.06] bg-white/[0.015] px-5 py-3.5">
        <p className="text-[12px] text-ink-muted">{step === "account" ? "Unlocks when you're in" : "Coming together"}</p>
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-body-13 text-ink-secondary">
          {["Visibility score", `${questionCount(p)} buyer questions`, "Every source", "Your first fix"].map((label) => (
            <li key={label} className="flex items-center gap-2">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-ink-faint">
                {step === "account" ? (
                  <>
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </>
                ) : (
                  <circle cx="12" cy="12" r="8" />
                )}
              </svg>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
