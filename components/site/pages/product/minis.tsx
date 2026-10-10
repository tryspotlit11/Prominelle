import type { CSSProperties } from "react";
import InView from "@/components/site/InView";
import Favicon from "@/components/home/Favicon";
import { Window } from "@/components/site/fragments";
import { DEMO_SCAN } from "@/lib/demo-data";

/* Small coded product views for the product pages' bento cards and feature
   rows. All built from the one fictional dataset (lib/demo-data.ts, "Acme
   Email"), so every number on the site agrees with every other one. Bento
   minis sit inside a panel that already carries the SampleTag; the larger
   row views use <Window>, which carries its own. Animations are the
   site kit's one-shot .fx-* classes (globals.css §8). */

const BRAND = DEMO_SCAN.brandName;
const DOMAINS: Record<string, string> = {
  Mailchimp: "mailchimp.com",
  Klaviyo: "klaviyo.com",
  ConvertKit: "kit.com",
  ActiveCampaign: "activecampaign.com",
  Brevo: "brevo.com",
};
const ALL = [BRAND, ...Object.keys(DOMAINS)];
const COMPETITOR_SITES = new Set(["mailchimp.com", "convertkit.com", "kit.com", "klaviyo.com", "activecampaign.com", "brevo.com"]);
const UNBRANDED = DEMO_SCAN.questions.filter((q) => q.type !== "brand");
const i = (n: number, extra?: CSSProperties) => ({ "--i": n, ...extra }) as CSSProperties;

function Mark({ name, size = 16 }: { name: string; size?: number }) {
  if (name === BRAND) return <Favicon domain={DEMO_SCAN.domain} letter tone="accent" size={size} />;
  return <Favicon domain={DOMAINS[name] ?? `${name.toLowerCase()}.com`} size={size} />;
}

/** brands in the order an answer names them */
function namedOrder(text: string) {
  return ALL.map((n) => ({ n, at: text.indexOf(n) }))
    .filter((x) => x.at >= 0)
    .sort((a, b) => a.at - b.at)
    .map((x) => x.n);
}

/** which questions (1-based) cited a domain */
function citedIn(domain: string) {
  return DEMO_SCAN.questions.flatMap((q, k) => (q.citations.some((c) => c.domain === domain) ? [k + 1] : []));
}

function gapScore(domain: string, cited: number) {
  const maxGap = Math.max(...DEMO_SCAN.gaps.map((g) => g.citationCount));
  const prompts = citedIn(domain).length;
  return Math.round(100 * (0.65 * Math.sqrt(cited / maxGap) + 0.35 * Math.min(1, prompts / DEMO_SCAN.questions.length)));
}

const UP = "text-[#7fd1a6]";
const DOWN = "text-[#f0a3a3]";

/* ═════════════ Visibility ═════════════ */

/* hero: a small dashboard — three KPIs over the trend line */
export function VisibilityBoard() {
  const you = [31, 34, 33, 38, 41, 44, 46, 48];
  const lead = [60, 61, 63, 62, 62, 64, 63, 63];
  const W = 520;
  const H = 170;
  const x = (k: number) => 16 + (k * (W - 32)) / (you.length - 1);
  const y = (v: number) => H - 24 - ((v - 20) / 55) * (H - 44);
  const line = (s: number[]) => s.map((v, k) => `${k ? "L" : "M"}${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${line(you)} L${x(you.length - 1)},${H - 24} L${x(0)},${H - 24} Z`;
  const named = UNBRANDED.filter((q) => q.mentioned).length;
  const yours = DEMO_SCAN.sourceList.filter((s) => s.brandPresent).length;
  const kpis = [
    { k: "Visibility score", s: "Score", v: String(DEMO_SCAN.score), sub: `#${DEMO_SCAN.rank} of ${DEMO_SCAN.totalInCategory} brands`, d: "+6" },
    { k: "Questions you're named in", s: "Named in", v: `${named}/${UNBRANDED.length}`, sub: "Buying questions", d: "+1" },
    { k: "Cited pages with you", s: "Cited pages", v: `${yours}/${DEMO_SCAN.sourceList.length}`, sub: "Sites AI read", d: null },
  ];
  return (
    <InView>
      <Window title={<>Visibility<span className="hidden sm:inline"> · {DEMO_SCAN.domain}</span></>}>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {kpis.map((t, k) => (
            <div key={t.k} className="fx-rise rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 sm:p-3.5" style={i(k)}>
              <p className="truncate text-[11px] text-ink-muted sm:text-[12px]">
                <span className="sm:hidden">{t.s}</span>
                <span className="hidden sm:inline">{t.k}</span>
              </p>
              <p className="mt-1.5 flex items-baseline gap-1.5">
                <span className="numeric text-title-24 text-ink">{t.v}</span>
                {t.d && (
                  <span className={`numeric text-[11px] ${UP}`}>
                    <span aria-hidden>▲</span>
                    {t.d.slice(1)}
                    <span className="sr-only"> up since last scan</span>
                  </span>
                )}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-ink-faint">{t.sub}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <span className="font-[500] text-ink-secondary">Visibility over time</span>
            <span className="flex items-center gap-3 text-ink-muted">
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 rounded bg-spot" aria-hidden />
                {BRAND}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 rounded bg-white/40" aria-hidden />
                Mailchimp
              </span>
            </span>
          </div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="mt-2 w-full"
            role="img"
            aria-label="Sample chart: Acme Email's visibility score rose from 31 to 48 over eight weekly scans while Mailchimp stayed near 63"
          >
            <defs>
              <linearGradient id="vis-board-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="rgb(214 227 255)" stopOpacity="0.1" />
                <stop offset="1" stopColor="rgb(214 227 255)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[30, 45, 60].map((v) => (
              <g key={v}>
                <line x1="16" x2={W - 16} y1={y(v)} y2={y(v)} stroke="rgb(255 255 255 / 0.06)" />
                <text x="16" y={y(v) - 4} fill="rgb(249 250 253 / 0.4)" fontSize="10">
                  {v}
                </text>
              </g>
            ))}
            <path className="fx-fade" d={area} fill="url(#vis-board-fill)" style={{ "--d": "700ms" } as CSSProperties} />
            <path className="fx-draw" d={line(lead)} fill="none" stroke="rgb(255 255 255 / 0.38)" strokeWidth="1.8" style={{ "--len": 800 } as CSSProperties} />
            <path
              className="fx-draw"
              d={line(you)}
              fill="none"
              stroke="rgb(236 208 140)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ "--len": 800, "--d": "200ms" } as CSSProperties}
            />
            <circle className="fx-pop" cx={x(you.length - 1)} cy={y(48)} r="4" fill="#0d0d0d" stroke="rgb(236 208 140)" strokeWidth="2" style={{ "--d": "1500ms" } as CSSProperties} />
            {you.map((_, k) => (
              <text key={k} x={x(k)} y={H - 6} fill="rgb(249 250 253 / 0.4)" fontSize="10" textAnchor="middle">
                W{k + 1}
              </text>
            ))}
          </svg>
        </div>
      </Window>
    </InView>
  );
}

/* bento: who one answer named, in order */
export function NamedListMini() {
  const q = UNBRANDED[2];
  const order = namedOrder(q.text);
  return (
    <InView>
      <p className="fx-rise ml-auto max-w-[92%] rounded-xl rounded-br-md bg-white/[0.07] px-3 py-2 text-body-13 text-ink" style={i(0)}>
        {q.question}
      </p>
      <ol className="mt-3 space-y-1">
        {order.map((n, k) => {
          const you = n === BRAND;
          return (
            <li
              key={n}
              className={`fx-rise flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-body-13 ${you ? "bg-spot/[0.09]" : ""}`}
              style={i(k + 1)}
            >
              <span className="numeric w-3 text-[12px] text-ink-faint">{k + 1}</span>
              <Mark name={n} />
              <span className={you ? "font-[550] text-spot" : "text-ink"}>{n}</span>
              {you && <span className="ml-auto rounded-full bg-spot/15 px-1.5 text-[10px] font-[550] text-spot">You</span>}
            </li>
          );
        })}
      </ol>
    </InView>
  );
}

/* bento: score ring + place */
export function ScoreMini() {
  const v = DEMO_SCAN.score;
  const r = 40;
  const t = (v / 100) * Math.PI * 2;
  const ex = 50 + r * Math.sin(t);
  const ey = 50 - r * Math.cos(t);
  const arc = `M50,${50 - r} A${r},${r} 0 ${v > 50 ? 1 : 0} 1 ${ex.toFixed(2)},${ey.toFixed(2)}`;
  const leader = Math.max(...Object.values(DEMO_SCAN.competitorScores));
  return (
    <InView className="flex items-center gap-5">
      <div className="relative h-[104px] w-[104px] shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label={`Sample visibility score: ${v} out of 100`}>
          <circle cx="50" cy="50" r={r} fill="none" stroke="rgb(255 255 255 / 0.07)" strokeWidth="7" />
          <path className="fx-draw" d={arc} fill="none" stroke="var(--accent)" strokeWidth="7" strokeLinecap="round" style={{ "--len": 300 } as CSSProperties} />
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="numeric text-title-24 text-ink">{v}</span>
          <span className="text-[10px] text-ink-faint">of 100</span>
        </span>
      </div>
      <div className="min-w-0 text-body-13">
        <p className="fx-rise text-title-20 text-ink" style={i(1)}>
          #{DEMO_SCAN.rank} <span className="text-body-15 text-ink-muted">of {DEMO_SCAN.totalInCategory}</span>
        </p>
        <p className="fx-rise mt-1 text-ink-secondary" style={i(2)}>
          in {DEMO_SCAN.category}
        </p>
        <p className="fx-rise mt-3 text-ink-muted" style={i(3)}>
          Leader: Mailchimp <span className="numeric text-ink">{leader}</span>
        </p>
      </div>
    </InView>
  );
}

/* bento: what moved since last week */
export function ChangesMini() {
  const rows = [
    { tag: "New", tone: "accent", text: "Named in the automation answer" },
    { tag: "▲ 6", tone: "up", text: `${BRAND} score`, sr: "up 6" },
    { tag: "▲ 3", tone: "up", text: "Klaviyo score", sr: "up 3" },
    { tag: "▼ 2", tone: "down", text: "ConvertKit score", sr: "down 2" },
  ];
  return (
    <InView>
      <ul className="space-y-1.5">
        {rows.map((r, k) => (
          <li key={r.text} className="fx-rise flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2" style={i(k)}>
            <span
              className={`numeric w-11 shrink-0 rounded-full px-1.5 py-0.5 text-center text-[11px] font-[500] ${
                r.tone === "accent" ? "bg-accent/15 text-accent" : r.tone === "up" ? `bg-[#7fd1a6]/10 ${UP}` : `bg-[#f0a3a3]/10 ${DOWN}`
              }`}
            >
              <span aria-hidden={r.sr ? true : undefined}>{r.tag}</span>
              {r.sr && <span className="sr-only">{r.sr}</span>}
            </span>
            <span className="truncate text-body-13 text-ink-secondary">{r.text}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11px] text-ink-muted">Since last week&apos;s check</p>
    </InView>
  );
}

/* bento: repeat runs per key question */
export function RunsMini() {
  const short = ["Best tools 2026", "For small business", "For automation"];
  return (
    <InView>
      <ul className="space-y-3">
        {UNBRANDED.map((q, k) => {
          const runs = DEMO_SCAN.repeatStats?.[q.slot ?? ""]?.positions ?? [];
          const hits = runs.filter((p) => p !== null).length;
          return (
            <li key={q.question} className="fx-rise flex items-center justify-between gap-3" style={i(k)}>
              <span className="min-w-0">
                <span className="block truncate text-body-13 text-ink">{short[k]}</span>
                <span className="block text-[11px] text-ink-muted">
                  Named {hits} of {runs.length} runs
                </span>
              </span>
              <span className="flex gap-1.5" aria-hidden>
                {runs.map((p, n) => (
                  <span
                    key={n}
                    className={`numeric flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-[550] ${
                      p !== null ? "bg-accent text-accent-ink" : "border border-white/[0.12] text-ink-faint"
                    }`}
                  >
                    {p !== null ? `#${p}` : "–"}
                  </span>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
    </InView>
  );
}

/* row: the questions table with a ranking strip per answer */
export function QuestionTable() {
  return (
    <InView>
      <Window title={<>Questions<span className="hidden sm:inline"> · {UNBRANDED.length} tracked</span></>} bodyClassName="p-0">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_4.5rem] gap-3 border-b border-white/[0.06] px-4 py-2.5 text-[11px] text-ink-muted sm:grid-cols-[minmax(0,1fr)_auto_4.5rem_3.5rem]">
          <span>Question</span>
          <span>Who AI listed</span>
          <span>You</span>
          <span className="hidden sm:block">Runs</span>
        </div>
        <ul>
          {UNBRANDED.map((q, k) => {
            const order = namedOrder(q.text);
            const runs = DEMO_SCAN.repeatStats?.[q.slot ?? ""]?.positions ?? [];
            const hits = runs.filter((p) => p !== null).length;
            return (
              <li
                key={q.question}
                className="fx-rise grid grid-cols-[minmax(0,1fr)_auto_4.5rem] items-center gap-3 border-b border-white/[0.05] px-4 py-3 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto_4.5rem_3.5rem]"
                style={i(k)}
              >
                <span className="line-clamp-2 text-body-13 text-ink">{q.question}</span>
                <span className="flex -space-x-1" aria-label={`Listed: ${order.join(", ")}`}>
                  {order.slice(0, 5).map((n) => (
                    <span key={n} className={`rounded-[6px] ${n === BRAND ? "ring-2 ring-spot" : "ring-2 ring-[#111111]"}`}>
                      <Mark name={n} size={18} />
                    </span>
                  ))}
                </span>
                <span className={`text-body-13 font-[500] ${q.mentioned ? "text-accent" : "text-ink-muted"}`}>
                  {q.mentioned ? `#${q.position}` : "Not named"}
                </span>
                <span className="numeric hidden text-body-13 text-ink-secondary sm:block">
                  {hits}/{runs.length}
                </span>
              </li>
            );
          })}
        </ul>
      </Window>
    </InView>
  );
}

/* ═════════════ Sources ═════════════ */

/* bento: the pages cited most */
export function CitedPagesMini() {
  const rows = DEMO_SCAN.sourceList.slice(0, 4);
  return (
    <InView>
      <ul className="space-y-1.5">
        {rows.map((s, k) => (
          <li key={s.domain} className="fx-rise flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2" style={i(k)}>
            <Favicon domain={s.domain} size={18} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body-13 text-ink">{s.titles[0]}</span>
              <span className="block truncate text-[11px] text-ink-muted">{s.domain}</span>
            </span>
            <span className="numeric text-[12px] text-ink-secondary">{s.citationCount}×</span>
          </li>
        ))}
      </ul>
    </InView>
  );
}

type Kind = "Your site" | "Competitor" | "Gap" | "Mentions you";
const KIND_STYLE: Record<Kind, string> = {
  "Your site": "bg-spot/15 text-spot",
  "Mentions you": "bg-accent/10 text-accent",
  Competitor: "bg-white/[0.08] text-ink-secondary",
  Gap: "bg-white/[0.06] text-ink-secondary",
};
function kindOf(domain: string, present: boolean): Kind {
  if (domain === DEMO_SCAN.domain) return "Your site";
  if (COMPETITOR_SITES.has(domain)) return "Competitor";
  return present ? "Mentions you" : "Gap";
}
function KindTag({ kind }: { kind: Kind }) {
  return <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-[500] ${KIND_STYLE[kind]}`}>{kind}</span>;
}

/* bento: who's on each site */
export function TaggedSitesMini() {
  const pick = ["acmeemail.com", "mailchimp.com", "g2.com", "reddit.com"];
  const rows = pick.map((d) => DEMO_SCAN.sourceList.find((s) => s.domain === d)!).filter(Boolean);
  return (
    <InView>
      <ul className="space-y-1.5">
        {rows.map((s, k) => (
          <li key={s.domain} className="fx-rise flex items-center gap-3 rounded-lg px-1 py-1.5" style={i(k)}>
            <Favicon domain={s.domain} size={18} letter={s.domain === DEMO_SCAN.domain} tone={s.domain === DEMO_SCAN.domain ? "accent" : "neutral"} />
            <span className="min-w-0 flex-1 truncate text-body-13 text-ink">{s.domain}</span>
            <KindTag kind={kindOf(s.domain, s.brandPresent)} />
          </li>
        ))}
      </ul>
    </InView>
  );
}

/* bento: gaps ranked by gap score */
export function GapScoreMini() {
  const rows = DEMO_SCAN.gaps.slice(0, 4).map((g) => ({ d: g.domain, s: gapScore(g.domain, g.citationCount) }));
  return (
    <InView>
      <ul className="space-y-2.5">
        {rows.map((r, k) => (
          <li key={r.d} className="fx-rise grid grid-cols-[1.25rem_minmax(0,6.5rem)_1fr_2rem] items-center gap-2.5" style={i(k)}>
            <Favicon domain={r.d} size={16} />
            <span className="truncate text-body-13 text-ink">{r.d}</span>
            <span className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <span className="fx-grow-x block h-full rounded-full bg-accent/80" style={i(k + 2, { width: `${r.s}%` })} />
            </span>
            <span className="numeric text-right text-body-13 text-ink-secondary">{r.s}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11px] text-ink-muted">Gap score, 0–100</p>
    </InView>
  );
}

/* bento: sources that moved between checks */
export function SourceMovesMini() {
  const rows = [
    { d: "techradar.com", up: true, t: "Started citing" },
    { d: "reddit.com", up: true, t: "Started citing" },
    { d: "capterra.com", up: false, t: "Stopped citing" },
  ];
  return (
    <InView>
      <ul className="space-y-1.5">
        {rows.map((r, k) => (
          <li key={r.d} className="fx-rise flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2" style={i(k)}>
            <span className={`numeric w-4 text-center text-body-15 font-[550] ${r.up ? UP : DOWN}`} aria-hidden>
              {r.up ? "+" : "−"}
            </span>
            <Favicon domain={r.d} size={16} />
            <span className="min-w-0 flex-1 truncate text-body-13 text-ink">{r.d}</span>
            <span className="text-[11px] text-ink-muted">{r.t}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11px] text-ink-muted">Since last week&apos;s check</p>
    </InView>
  );
}

/* row: the pages table with kind tags and question pills */
export function PagesTable() {
  const rows = DEMO_SCAN.sourceList.filter((s) => s.domain !== "getresponse.com").slice(0, 6);
  return (
    <InView>
      <Window title="Sources · Pages" bodyClassName="p-0">
        <div className="flex gap-1 border-b border-white/[0.06] px-3 py-2" aria-hidden>
          {["Sites", "Pages", "Gaps"].map((t) => (
            <span key={t} className={`rounded-md px-2.5 py-1 text-[12px] ${t === "Pages" ? "bg-white/[0.08] text-ink" : "text-ink-muted"}`}>
              {t}
            </span>
          ))}
        </div>
        <ul>
          {rows.map((s, k) => (
            <li key={s.domain} className="fx-rise flex items-center gap-3 border-b border-white/[0.05] px-4 py-2.5 last:border-0" style={i(k)}>
              <Favicon domain={s.domain} size={18} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-13 text-ink">{s.titles[0]}</span>
                <span className="block truncate text-[11px] text-ink-muted">{s.urls[0].replace(/^https?:\/\//, "")}</span>
              </span>
              <span className="hidden gap-1 sm:flex">
                {citedIn(s.domain).map((n) => (
                  <span key={n} className="numeric rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-ink-secondary">
                    Q{n}
                  </span>
                ))}
              </span>
              <span className="numeric w-7 text-right text-[12px] text-ink-secondary">{s.citationCount}×</span>
              <KindTag kind={kindOf(s.domain, s.brandPresent)} />
            </li>
          ))}
        </ul>
      </Window>
    </InView>
  );
}

/* ═════════════ Fix & Prove ═════════════ */

const ACTIONS: Record<string, string> = {
  "g2.com": "Claim and complete your G2 profile",
  "pcmag.com": "Pitch PCMag's best-of roundup",
  "hubspot.com": "Get into HubSpot's tools list",
  "zapier.com": "Ask to join Zapier's app roundup",
};

/* bento: the top of the worklist */
export function RankedFixMini() {
  const rows = DEMO_SCAN.gaps.slice(0, 3);
  return (
    <InView>
      <ol className="space-y-1.5">
        {rows.map((g, k) => (
          <li
            key={g.domain}
            className={`fx-rise flex items-center gap-3 rounded-lg border px-3 py-2 ${k === 0 ? "border-accent/30 bg-accent/[0.07]" : "border-white/[0.06] bg-white/[0.02]"}`}
            style={i(k)}
          >
            <span className={`numeric flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-[550] ${k === 0 ? "bg-accent text-accent-ink" : "bg-white/[0.07] text-ink-secondary"}`}>
              {k + 1}
            </span>
            <Favicon domain={g.domain} size={16} />
            <span className="min-w-0 flex-1 truncate text-body-13 text-ink">{ACTIONS[g.domain]}</span>
            <span className="numeric text-[12px] text-ink-muted">{gapScore(g.domain, g.citationCount)}</span>
          </li>
        ))}
      </ol>
    </InView>
  );
}

/* bento: a ready draft */
export function DraftMini() {
  return (
    <InView className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
      <div className="fx-rise flex items-center justify-between gap-2" style={i(0)}>
        <span className="flex items-center gap-2 text-[12px] text-ink-secondary">
          <Favicon domain="pcmag.com" size={16} />
          Outreach pitch
        </span>
        <span className="rounded-md border border-white/[0.1] px-2 py-0.5 text-[11px] text-ink-secondary" aria-hidden>
          Copy
        </span>
      </div>
      <p className="fx-rise mt-3 text-body-13 font-[500] text-ink" style={i(1)}>
        A budget pick for your email roundup
      </p>
      <p className="fx-wipe mt-1.5 text-[12px] leading-relaxed text-ink-secondary" style={i(2)}>
        Hi — your list of the best email marketing services is one AI answers cite often. {BRAND} covers sending, lists and automation for small teams at a lower
        price. Happy to share a test account.
      </p>
    </InView>
  );
}

/* bento: fixes by status */
export function StatusMini() {
  const cols = [
    { t: "Suggested", n: 2, chip: "PCMag roundup" },
    { t: "To do", n: 1, chip: "G2 profile" },
    { t: "Done", n: 1, chip: "robots.txt" },
  ];
  return (
    <InView className="grid grid-cols-3 gap-2">
      {cols.map((c, k) => (
        <div key={c.t} className="fx-rise rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5" style={i(k)}>
          <p className="flex items-center justify-between text-[11px] text-ink-muted">
            {c.t}
            <span className="numeric text-ink-secondary">{c.n}</span>
          </p>
          <p
            className={`mt-2 truncate rounded-md px-2 py-1.5 text-[11px] ${
              c.t === "Done" ? "bg-accent/15 text-accent" : c.t === "To do" ? "bg-white/[0.08] text-ink" : "bg-white/[0.04] text-ink-secondary"
            }`}
          >
            {c.t === "Done" && <span aria-hidden>✓ </span>}
            {c.chip}
          </p>
        </div>
      ))}
    </InView>
  );
}

/* bento: before/after with the run-to-run spread */
export function SpreadMini() {
  const rows = [
    { k: "Before", v: 12, lo: 6, hi: 18 },
    { k: "After", v: 33, lo: 27, hi: 39 },
  ];
  const max = 45;
  return (
    <InView>
      <ul className="space-y-4">
        {rows.map((r, k) => (
          <li key={r.k} className="fx-rise" style={i(k)}>
            <p className="flex items-baseline justify-between text-[12px]">
              <span className="text-ink-muted">{r.k}</span>
              <span className={`numeric text-title-20 ${k ? "text-accent" : "text-ink"}`}>{r.v}%</span>
            </p>
            <div className="relative mt-2 h-2 rounded-full bg-white/[0.05]">
              <span
                className="absolute inset-y-0 rounded-full bg-white/[0.12]"
                style={{ left: `${(r.lo / max) * 100}%`, width: `${((r.hi - r.lo) / max) * 100}%` }}
                aria-hidden
              />
              <span
                className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0d0d0d] ${k ? "bg-accent" : "bg-white/70"}`}
                style={{ left: `${(r.v / max) * 100}%` }}
                aria-hidden
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="fx-rise mt-4 inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-2.5 py-1 text-[11px] font-[500] text-accent" style={i(3)}>
        <span aria-hidden>✓</span> Moved beyond the run-to-run spread
      </p>
    </InView>
  );
}

/* row: one fix, opened */
export function PlaybookCard() {
  const g = DEMO_SCAN.gaps[0];
  const qs = citedIn(g.domain);
  return (
    <InView>
      <Window title="Fix #1 · ranked first">
        <div className="fx-rise flex items-start gap-3" style={i(0)}>
          <Favicon domain={g.domain} size={28} />
          <div className="min-w-0">
            <p className="text-body-15 font-[550] text-ink">{ACTIONS[g.domain]}</p>
            <p className="mt-0.5 text-[12px] text-ink-muted">
              {g.titles[0]} · gap score {gapScore(g.domain, g.citationCount)}
            </p>
          </div>
        </div>
        <div className="fx-rise mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5" style={i(1)}>
          <p className="text-[11px] font-[500] uppercase tracking-[0.06em] text-ink-muted">Why it&apos;s first</p>
          <p className="mt-1.5 text-body-13 text-ink-secondary">
            Cited {g.citationCount}× across {qs.length} of your {DEMO_SCAN.questions.length} questions. It lists Mailchimp, Klaviyo and ActiveCampaign, not {BRAND}.
          </p>
        </div>
        <div className="fx-rise mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5" style={i(2)}>
          <p className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-[500] uppercase tracking-[0.06em] text-ink-muted">Draft · outreach</span>
            <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-[500] text-accent">Ready</span>
          </p>
          <p className="mt-2 text-body-13 font-[500] text-ink">Would you review {BRAND} on G2?</p>
          <p className="fx-wipe mt-1 text-[12px] leading-relaxed text-ink-secondary" style={i(3)}>
            Hi — G2 is one of the pages AI tools read when people ask for email software. Two minutes from you would help other small teams find us.
          </p>
        </div>
        <div className="fx-rise mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4" style={i(5)} aria-hidden>
          <span className="rounded-lg bg-white px-3 py-1.5 text-[12px] font-[550] text-[#0d0d0d]">Mark done</span>
          <span className="rounded-lg border border-white/[0.12] px-3 py-1.5 text-[12px] text-ink-secondary">Copy draft</span>
        </div>
      </Window>
    </InView>
  );
}

/* row: the results record for one finished fix */
export function RecordCard() {
  const rows = [
    { k: "Visibility score", a: "48", b: "56" },
    { k: "Rank", a: "#4", b: "#3" },
    { k: "Answers naming you", a: "12%", b: "33%" },
  ];
  return (
    <InView>
      <Window title={<>Results<span className="hidden sm:inline"> · {BRAND}</span></>}>
        <div className="fx-rise flex flex-wrap items-center justify-between gap-2" style={i(0)}>
          <p className="flex items-center gap-2 text-body-13 font-[500] text-ink">
            <Favicon domain="g2.com" size={18} />
            G2 profile completed
          </p>
          <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] text-ink-secondary">Done · week 4</span>
        </div>
        <div className="mt-4 overflow-hidden rounded-xl border border-white/[0.07]">
          <div className="grid grid-cols-[1fr_4rem_1.25rem_4rem] gap-2 bg-white/[0.03] px-3.5 py-2 text-[11px] text-ink-muted">
            <span>Measure</span>
            <span className="text-right">Week 3</span>
            <span />
            <span className="text-right">Week 8</span>
          </div>
          {rows.map((r, k) => (
            <div key={r.k} className="fx-rise grid grid-cols-[1fr_4rem_1.25rem_4rem] items-center gap-2 border-t border-white/[0.05] px-3.5 py-2.5 text-body-13" style={i(k + 1)}>
              <span className="text-ink-secondary">{r.k}</span>
              <span className="numeric text-right text-ink-muted">{r.a}</span>
              <span className="text-center text-ink-faint" aria-hidden>
                →
              </span>
              <span className="numeric text-right font-[550] text-accent">{r.b}</span>
            </div>
          ))}
        </div>
        <p className="fx-rise mt-4 text-[12px] text-ink-muted" style={i(5)}>
          Runs before the fix varied by ±6 points. The change is larger than that, so it is marked as moved.
        </p>
      </Window>
    </InView>
  );
}
