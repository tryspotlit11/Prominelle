"use client";

import Favicon from "@/components/home/Favicon";
import HeroGlobe from "@/components/home/HeroGlobe";
import { FORMAT_LABEL, type ContentFormat } from "@/lib/content/types";

/* The right half of Content's setup and progress screens, on Prominelle's own
   ground (the scan flow's halftone field and 3D planet). One scene per
   moment, built from the person's real data:

     setup     the page they are making, shaped by its type
     research  ChatGPT at the centre, the sites it cites orbiting it (real logos)
     outline   headings arriving, tagged with why they are there
     writing   the article filling in, line by line

   Decorative twin of the left side, so it is aria-hidden. */

export type StageScene = "setup" | "research" | "outline" | "writing";

export default function ContentStage({
  scene,
  format = "listicle",
  title,
  domain,
  sites = [],
  rivals = [],
}: {
  scene: StageScene;
  format?: ContentFormat;
  title: string;
  domain: string;
  /** domains ChatGPT cites for the question (logos) */
  sites?: string[];
  /** brands ChatGPT names (logos in the list preview) */
  rivals?: { name: string; domain?: string }[];
}) {
  return (
    <div className="relative h-full w-full overflow-hidden border-l border-white/[0.05] bg-[#0d0d0d]">
      <style>{CSS}</style>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(rgb(214 227 255 / 0.1) 1px, transparent 1.6px)",
          backgroundSize: "16px 16px",
          maskImage: "radial-gradient(75% 65% at 55% 40%, #000 15%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(75% 65% at 55% 40%, #000 15%, transparent 78%)",
        }}
      />
      <div className="absolute inset-0" style={{ background: "radial-gradient(55% 45% at 55% 0%, rgb(236 208 140 / 0.07), transparent 70%)" }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%]">
        <HeroGlobe gl horizon={170} scale={0.95} arcLift={40} className="fade-edges" />
      </div>
      <div className="relative flex h-full items-center justify-center px-10 pb-24 pt-10">
        <div key={scene} className="rise flex w-full justify-center">
          <div className="stage-float w-full max-w-[28rem] [perspective:1600px]">
            <div className="[transform:rotateX(5deg)_rotateY(-9deg)] [transform-style:preserve-3d]">
              {scene === "research" ? (
                <Orbit sites={sites} />
              ) : scene === "outline" ? (
                <OutlineScene title={title} />
              ) : (
                <PageScene format={format} title={title} domain={domain} rivals={rivals} writing={scene === "writing"} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const CARD =
  "overflow-hidden rounded-[18px] border border-white/[0.1] bg-[#141414]/95 shadow-[0_50px_120px_-30px_rgb(0_0_0/0.95),0_0_0_1px_rgb(255_255_255/0.05)] backdrop-blur";

const CSS = `
@keyframes cs-spin { to { transform: rotate(360deg); } }
@keyframes cs-unspin { to { transform: rotate(-360deg); } }
@keyframes cs-type { from { width: 0 } }
@keyframes cs-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes cs-pulse { 0%,100% { box-shadow: 0 0 0 0 rgb(236 208 140 / 0.35) } 50% { box-shadow: 0 0 0 14px rgb(236 208 140 / 0) } }
.cs-orbit { animation: cs-spin 28s linear infinite; }
.cs-orbit > span { animation: cs-unspin 28s linear infinite; }
.cs-type { animation: cs-type 1.6s ease-out both; }
.cs-in { animation: cs-in .6s ease-out both; }
.cs-pulse { animation: cs-pulse 2.4s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .cs-orbit, .cs-orbit > span, .cs-type, .cs-in, .cs-pulse { animation: none !important; } }
`;

function Line({ w, delay = 0, type = false }: { w: string; delay?: number; type?: boolean }) {
  return (
    <span
      className={`block h-[7px] rounded-full bg-white/[0.08] ${type ? "cs-type" : "shimmer"}`}
      style={{ width: w, animationDelay: `${delay}ms` }}
    />
  );
}

function Chrome({ domain, path }: { domain: string; path: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5">
      <span className="flex gap-1.5">
        <span className="h-2 w-2 rounded-full bg-white/[0.12]" />
        <span className="h-2 w-2 rounded-full bg-white/[0.12]" />
        <span className="h-2 w-2 rounded-full bg-white/[0.12]" />
      </span>
      <span className="ml-2 flex min-w-0 items-center gap-1.5 truncate text-[11px] text-ink-faint">
        {domain && <Favicon domain={domain} size={12} />}
        {domain || "yoursite.com"}/{path}
      </span>
    </div>
  );
}

function PageScene({
  format,
  title,
  domain,
  rivals,
  writing,
}: {
  format: ContentFormat;
  title: string;
  domain: string;
  rivals: { name: string; domain?: string }[];
  writing: boolean;
}) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
  const items = (rivals.length ? rivals : [{ name: "Option" }, { name: "Option" }, { name: "Option" }]).slice(0, 4);
  return (
    <div className={CARD}>
      <Chrome domain={domain} path={slug} />
      <div className="p-5">
        <p className="text-[10px] font-[600] tracking-[0.14em] text-spot uppercase">{FORMAT_LABEL[format]}</p>
        <p className="mt-2 line-clamp-2 text-[17px] leading-snug font-[600] text-ink">{title}</p>
        <div className="mt-4 flex flex-col gap-2">
          <Line w="96%" type={writing} />
          <Line w="88%" delay={150} type={writing} />
          <Line w="72%" delay={300} type={writing} />
        </div>
        {format === "comparison" ? (
          <div className="mt-5 grid grid-cols-2 gap-2">
            {items.slice(0, 2).map((r, i) => (
              <div key={i} className="cs-in rounded-[12px] border border-white/[0.08] bg-white/[0.02] p-3" style={{ animationDelay: `${200 + i * 150}ms` }}>
                <span className="flex items-center gap-2 text-[12px] text-ink-secondary">
                  {r.domain ? <Favicon domain={r.domain} size={16} /> : <Favicon domain={r.name} letter size={16} />}
                  {r.name}
                </span>
                <div className="mt-2.5 flex flex-col gap-1.5">
                  <Line w="90%" />
                  <Line w="70%" />
                </div>
              </div>
            ))}
          </div>
        ) : format === "guide" ? (
          <ol className="mt-5 flex flex-col gap-2.5">
            {[1, 2, 3].map((n, i) => (
              <li key={n} className="cs-in flex items-center gap-3" style={{ animationDelay: `${200 + i * 150}ms` }}>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-spot/40 text-[11px] font-[600] text-spot">{n}</span>
                <Line w={`${80 - i * 12}%`} />
              </li>
            ))}
          </ol>
        ) : format === "faq" ? (
          <div className="mt-5 flex flex-col gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="cs-in rounded-[10px] border border-white/[0.07] px-3 py-2.5" style={{ animationDelay: `${200 + i * 150}ms` }}>
                <span className="text-[12px] font-[550] text-ink-secondary">Q · </span>
                <Line w={`${75 - i * 10}%`} />
              </div>
            ))}
          </div>
        ) : (
          <ol className="mt-5 flex flex-col gap-2">
            {items.map((r, i) => (
              <li
                key={i}
                className={`cs-in flex items-center gap-3 rounded-[10px] border px-3 py-2 ${i === 0 ? "border-spot/35 bg-spot/[0.06]" : "border-white/[0.06] bg-white/[0.015]"}`}
                style={{ animationDelay: `${200 + i * 140}ms` }}
              >
                <span className="numeric w-4 text-[11px] text-ink-faint">{i + 1}</span>
                {i === 0 && domain ? <Favicon domain={domain} size={18} /> : r.domain ? <Favicon domain={r.domain} size={18} /> : <Favicon domain={r.name} letter size={18} />}
                <span className="truncate text-[12px] text-ink-secondary">{i === 0 && domain ? domain.split(".")[0] : r.name}</span>
                <span className="ml-auto w-16">
                  <Line w="100%" />
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

function Orbit({ sites }: { sites: string[] }) {
  const ring = (sites.length ? sites : ["reddit.com", "wikipedia.org", "youtube.com", "forbes.com", "nytimes.com", "medium.com"]).slice(0, 8);
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[22rem]">
      <div className="absolute inset-[14%] rounded-full border border-white/[0.07]" />
      <div className="absolute inset-[30%] rounded-full border border-white/[0.05]" />
      <div className="cs-orbit absolute inset-0">
        {ring.map((d, i) => {
          const a = (i / ring.length) * Math.PI * 2;
          const r = 43;
          return (
            <span
              key={d}
              className="absolute flex h-10 w-10 items-center justify-center rounded-[12px] border border-white/[0.12] bg-[#161616] shadow-[0_12px_30px_-10px_rgb(0_0_0/0.9)]"
              style={{ left: `calc(${50 + Math.cos(a) * r}% - 20px)`, top: `calc(${50 + Math.sin(a) * r}% - 20px)` }}
            >
              <Favicon domain={d} size={20} />
            </span>
          );
        })}
      </div>
      <div className="cs-pulse absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-spot/40 bg-[#141414]">
        <Favicon domain="chatgpt.com" size={34} className="!rounded-full" />
      </div>
    </div>
  );
}

function OutlineScene({ title }: { title: string }) {
  const rows: [number, string, string][] = [
    [2, "64%", "Query fan-out"],
    [3, "52%", "Entities"],
    [3, "58%", "PAA"],
    [2, "70%", "GEO"],
    [2, "46%", "FAQ"],
  ];
  return (
    <div className={CARD}>
      <div className="border-b border-white/[0.06] px-5 py-3">
        <span className="rounded-[6px] border border-white/[0.1] px-1.5 py-0.5 text-[10px] font-[600] text-ink-muted">H1</span>
        <p className="mt-2 line-clamp-2 text-[15px] font-[600] text-ink">{title}</p>
      </div>
      <div className="flex flex-col gap-2 p-4">
        {rows.map(([lvl, w, tag], i) => (
          <div key={i} className={`cs-in flex items-center gap-2 rounded-[10px] border border-white/[0.07] bg-white/[0.02] px-3 py-2 ${lvl === 3 ? "ml-5" : ""}`} style={{ animationDelay: `${i * 180}ms` }}>
            <span className="text-[10px] font-[600] text-ink-faint">H{lvl}</span>
            <span className="flex-1">
              <Line w={w} />
            </span>
            <span className="rounded-full border border-spot/30 px-1.5 py-0.5 text-[9px] font-[600] tracking-wide text-spot uppercase">{tag}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
