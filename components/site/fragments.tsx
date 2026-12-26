import type { CSSProperties, ReactNode } from "react";
import InView from "@/components/site/InView";
import Favicon from "@/components/home/Favicon";
import { SampleTag } from "@/components/site/Section";
import { DEMO_SCAN } from "@/lib/demo-data";

/* Coded product fragments — the site's main visual language (all five
   competitors show their product as HTML, never screenshots). Every one is
   built from the same labelled fictional dataset (lib/demo-data.ts, "Acme
   Email") so the whole site tells one story, and every one plays once when
   it scrolls into view (.fx-* classes, globals.css §8). */

const BRAND = DEMO_SCAN.brandName;
const RIVAL_DOMAINS: Record<string, string> = {
  Mailchimp: "mailchimp.com",
  Klaviyo: "klaviyo.com",
  ConvertKit: "kit.com",
  ActiveCampaign: "activecampaign.com",
  Brevo: "brevo.com",
};
const RIVALS = [...DEMO_SCAN.competitors, "Brevo"];
const NAME_RE = new RegExp(`(${[BRAND, ...RIVALS].join("|")})`, "g");
const i = (n: number) => ({ "--i": n }) as CSSProperties;

/* ── frame ─────────────────────────────────────────────────────── */

export function Window({
  title,
  children,
  tag = true,
  className = "",
  bodyClassName = "p-4 sm:p-5",
}: {
  title?: ReactNode;
  children: ReactNode;
  tag?: boolean;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={`window ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
          </span>
          {title && <span className="truncate text-[12px] font-[500] text-ink-secondary">{title}</span>}
        </div>
        {tag && <SampleTag />}
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}

function BrandMark({ name, size = 18 }: { name: string; size?: number }) {
  if (name === BRAND) return <Favicon domain={DEMO_SCAN.domain} letter tone="accent" size={size} />;
  return <Favicon domain={RIVAL_DOMAINS[name] ?? `${name.toLowerCase()}.com`} size={size} />;
}

function Highlighted({ text }: { text: string }) {
  return (
    <>
      {text.split(NAME_RE).map((p, k) =>
        p === BRAND ? (
          <mark key={k} className="rounded bg-spot/20 px-1 font-[550] text-spot">
            {p}
          </mark>
        ) : RIVALS.includes(p) ? (
          <span key={k} className="font-[550] text-ink">
            {p}
          </span>
        ) : (
          <span key={k}>{p}</span>
        ),
      )}
    </>
  );
}

/* ── 1 · answer + floating verdict (RadarKit's best device) ───────── */

export function AnswerFragment({ q = 0, className = "" }: { q?: number; className?: string }) {
  const item = DEMO_SCAN.questions[q];
  const named = RIVALS.filter((r) => item.text.includes(r));
  return (
    <InView className={`relative ${className}`}>
      <Window title="AI answer">
        <div className="fx-rise flex justify-end" style={i(0)}>
          <p className="max-w-[85%] rounded-2xl rounded-br-md bg-white/[0.08] px-4 py-2.5 text-body-15 text-ink">{item.question}</p>
        </div>
        <p className="fx-rise mt-4 flex items-center gap-2 text-[12px] text-ink-muted" style={i(1)}>
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
          Searched the web · read {item.citations.length} pages
        </p>
        <p className="fx-wipe mt-3 whitespace-pre-line text-body-15 leading-relaxed text-ink-secondary" style={i(2)}>
          <Highlighted text={item.text} />
        </p>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {item.citations.map((c, k) => (
            <li
              key={c.url}
              className="fx-pop inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] py-1 pl-1 pr-2.5 text-[12px] text-ink-secondary"
              style={i(4 + k)}
            >
              <Favicon domain={c.domain} size={16} className="rounded-full" />
              <span className="numeric text-ink-faint">{k + 1}</span>
              {c.domain}
            </li>
          ))}
        </ul>
      </Window>
      <div
        className="fx-pop float-card absolute -bottom-6 right-3 w-[13.5rem] p-3.5 sm:-right-6"
        style={{ "--d": "700ms" } as CSSProperties}
        aria-label="Prominelle reading of this answer"
      >
        <p className="flex items-center gap-1.5 text-[11px] font-[500] text-accent">
          <svg width="12" height="12" viewBox="0 0 64 64" aria-hidden>
            <path fill="currentColor" d="M8 8h31v8l-6 6H21v18l-6 7H8V8Z" />
            <path fill="currentColor" d="M44 21h12v35H26v-7l7-7h10V28l7-7h-6Z" />
          </svg>
          Prominelle reading
        </p>
        <dl className="mt-2.5 space-y-1.5 text-[12px]">
          <div className="flex justify-between gap-2">
            <dt className="text-ink-muted">{BRAND}</dt>
            <dd className={item.mentioned ? "font-[500] text-accent" : "font-[500] text-ink"}>
              {item.mentioned ? `Named #${item.position ?? "–"}` : "Not named"}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-ink-muted">Rivals named</dt>
            <dd className="numeric text-ink">{named.length}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-ink-muted">Pages cited</dt>
            <dd className="numeric text-ink">{item.citations.length}</dd>
          </div>
        </dl>
      </div>
    </InView>
  );
}

/* ── 2 · competitor ranking with change since last scan ──────────── */

const DELTAS: Record<string, number> = { Mailchimp: 2, ActiveCampaign: -1, Klaviyo: 3, [BRAND]: 6, ConvertKit: -2 };

export function RankFragment({ className = "", verdict = false }: { className?: string; verdict?: boolean }) {
  const rows = [{ name: BRAND, score: DEMO_SCAN.score }, ...Object.entries(DEMO_SCAN.competitorScores).map(([name, score]) => ({ name, score }))].sort(
    (a, b) => b.score - a.score,
  );
  const at = rows.findIndex((r) => r.name === BRAND);
  return (
    <InView className={className}>
      <Window title="Competitors · visibility score">
        {/* the one-line verdict above the data (Trakkr: "You're #3, 4.2
            behind PUMA"), computed from the same rows */}
        {verdict && (
          <div className="fx-rise mb-4 px-1">
            <p className="text-body-15 font-[500] text-ink">
              You&apos;re #{at + 1} of {rows.length} for {DEMO_SCAN.category}.
            </p>
            <p className="mt-0.5 text-[12px] text-ink-muted">
              {rows[0].name} leads by {rows[0].score - rows[at].score} points. You gained {DELTAS[BRAND]} since the last scan.
            </p>
          </div>
        )}
        <ol className="space-y-1">
          {rows.map((r, k) => {
            const you = r.name === BRAND;
            const d = DELTAS[r.name] ?? 0;
            return (
              <li
                key={r.name}
                className={`fx-rise grid grid-cols-[1.25rem_1fr_auto] items-center gap-3 rounded-lg px-2 py-2 ${you ? "bg-spot/[0.08]" : ""}`}
                style={i(k)}
              >
                <span className="numeric text-[12px] text-ink-faint">{k + 1}</span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-body-13">
                    <BrandMark name={r.name} size={16} />
                    <span className={`truncate ${you ? "font-[550] text-spot" : "text-ink"}`}>{r.name}</span>
                    {you && <span className="rounded-full bg-spot/15 px-1.5 text-[10px] font-[550] text-spot">You</span>}
                  </span>
                  <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <span className={`fx-grow-x block h-full rounded-full ${you ? "bg-spot" : "bg-white/35"}`} style={{ width: `${r.score}%`, ...i(k + 2) }} />
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="numeric text-body-13 text-ink">{r.score}</span>
                  <span className={`numeric w-10 text-right text-[11px] ${d >= 0 ? "text-[#7fd1a6]" : "text-[#f0a3a3]"}`}>
                    <span aria-hidden>{d >= 0 ? "▲" : "▼"}</span>
                    {Math.abs(d)}
                    <span className="sr-only">{d >= 0 ? " up" : " down"} since last scan</span>
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </Window>
    </InView>
  );
}

/* ── 3 · the pages AI read, and whether you're on them ───────────── */

export function SourcesFragment({
  limit = 6,
  className = "",
  verdict = false,
}: {
  limit?: number;
  className?: string;
  verdict?: boolean;
}) {
  const rows = DEMO_SCAN.sourceList.slice(0, limit);
  const max = Math.max(...rows.map((r) => r.citationCount));
  const top = DEMO_SCAN.sourceList.slice(0, 8);
  const missing = top.filter((r) => !r.brandPresent).length;
  return (
    <InView className={className}>
      <Window title="Sources AI cited">
        {verdict && (
          <div className="fx-rise mb-4 px-1">
            <p className="text-body-15 font-[500] text-ink">
              {missing} of the top {top.length} sources don&apos;t mention you.
            </p>
            <p className="mt-0.5 text-[12px] text-ink-muted">These are the pages AI reads before it answers.</p>
          </div>
        )}
        <ul className="space-y-1.5">
          {rows.map((r, k) => (
            <li key={r.domain} className="fx-rise flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2" style={i(k)}>
              <Favicon domain={r.domain} size={18} letter={r.brandPresent} tone={r.brandPresent ? "accent" : "neutral"} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-13 font-[500] text-ink">{r.domain}</span>
                <span className="mt-1 block h-1 w-full max-w-[9rem] overflow-hidden rounded-full bg-white/[0.06]">
                  <span className="fx-grow-x block h-full rounded-full bg-white/40" style={{ width: `${(r.citationCount / max) * 100}%`, ...i(k + 2) }} />
                </span>
              </span>
              <span className="numeric text-[12px] text-ink-muted">{r.citationCount}×</span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-[500] ${r.brandPresent ? "bg-spot/15 text-spot" : "bg-white/[0.05] text-ink-muted"}`}>
                {r.brandPresent ? "Yours" : "Missing"}
              </span>
            </li>
          ))}
        </ul>
      </Window>
    </InView>
  );
}

/* ── 4 · the worklist, ranked ────────────────────────────────────── */

const FIX_ACTIONS: Record<string, string> = {
  "g2.com": "Claim and complete your G2 profile",
  "pcmag.com": "Pitch PCMag's best-of roundup",
  "hubspot.com": "Get into HubSpot's tools list",
  "zapier.com": "Ask to join Zapier's app roundup",
};

export function FixFragment({ className = "" }: { className?: string }) {
  const items = DEMO_SCAN.gaps.slice(0, 3);
  /* the app's real fix statuses: suggested · todo · done */
  const status = ["To do", "Suggested", "Suggested"];
  return (
    <InView className={className}>
      <Window title="Your worklist · ranked by impact">
        <ol className="space-y-2">
          {items.map((g, k) => (
            <li
              key={g.domain}
              className={`fx-rise rounded-xl border px-3.5 py-3 ${k === 0 ? "border-accent/35 bg-accent/[0.07]" : "border-white/[0.07] bg-white/[0.02]"}`}
              style={i(k)}
            >
              <div className="flex items-center gap-3">
                <span className={`numeric flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-[550] ${k === 0 ? "bg-accent text-accent-ink" : "bg-white/[0.07] text-ink-secondary"}`}>
                  {k + 1}
                </span>
                <Favicon domain={g.domain} size={18} />
                <span className="min-w-0 flex-1 truncate text-body-13 font-[500] text-ink">{FIX_ACTIONS[g.domain] ?? `Get listed on ${g.domain}`}</span>
                <span className={`hidden shrink-0 rounded-full px-2 py-0.5 text-[11px] sm:inline ${k === 0 ? "bg-accent/15 text-accent" : "bg-white/[0.05] text-ink-muted"}`}>
                  {status[k]}
                </span>
              </div>
              <p className="mt-1.5 pl-9 text-[12px] text-ink-muted">
                Cited {g.citationCount}× in your answers · {g.titles[0]}
              </p>
            </li>
          ))}
        </ol>
      </Window>
    </InView>
  );
}

/* ── 5 · before / after a fix (Scan → Fix → Prove) ───────────────── */

export function ProveFragment({ className = "" }: { className?: string }) {
  // sample series: share of answers naming the brand, 8 weekly re-scans
  const pts = [12, 13, 12, 14, 21, 26, 29, 33];
  const W = 420;
  const H = 150;
  const x = (k: number) => 20 + (k * (W - 40)) / (pts.length - 1);
  const y = (v: number) => H - 20 - (v / 40) * (H - 40);
  const d = pts.map((v, k) => `${k ? "L" : "M"}${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${d} L${x(pts.length - 1)},${H - 20} L${x(0)},${H - 20} Z`;
  return (
    <InView className={className}>
      <Window title="Results · before and after a fix">
        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-ink-muted">
            Before <b className="numeric font-[550] text-ink">12%</b>
          </span>
          <span aria-hidden className="text-ink-faint">→</span>
          <span className="rounded-full bg-spot/15 px-2.5 py-1 text-spot">
            After <b className="numeric font-[550]">33%</b>
          </span>
          <span className="text-ink-faint">of answers name the brand</span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label="Sample chart: answers naming the brand rose from 12% to 33% after the G2 profile was completed in week 4">
          <defs>
            <linearGradient id="prove-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="rgb(214 227 255)" stopOpacity="0.12" />
              <stop offset="1" stopColor="rgb(214 227 255)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[10, 20, 30].map((v) => (
            <line key={v} x1="20" x2={W - 20} y1={y(v)} y2={y(v)} stroke="rgb(255 255 255 / 0.06)" />
          ))}
          <line x1={x(3.5)} x2={x(3.5)} y1="14" y2={H - 20} stroke="rgb(255 255 255 / 0.5)" strokeDasharray="3 4" />
          <text x={x(3.5) + 6} y="22" fill="rgb(255 255 255)" fontSize="11">
            Fix: G2 profile live
          </text>
          <path className="fx-fade" d={area} fill="url(#prove-fill)" style={{ "--d": "600ms" } as CSSProperties} />
          <path className="fx-draw" d={d} fill="none" stroke="rgb(236 208 140)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ "--len": 700 } as CSSProperties} />
          {pts.map((v, k) => (
            <circle key={k} className="fx-pop" cx={x(k)} cy={y(v)} r="2.6" fill="#0d0d0d" stroke="rgb(236 208 140)" strokeWidth="1.6" style={i(k + 4)} />
          ))}
          {pts.map((_, k) => (
            <text key={`w${k}`} x={x(k)} y={H - 4} fill="rgb(249 250 253 / 0.4)" fontSize="10" textAnchor="middle">
              W{k + 1}
            </text>
          ))}
        </svg>
      </Window>
    </InView>
  );
}

/* ── 6 · visibility over time, you vs the leader ─────────────────── */

export function TrendFragment({ className = "" }: { className?: string }) {
  const you = [31, 34, 33, 38, 41, 44, 46, 48];
  const lead = [60, 61, 63, 62, 62, 64, 63, 63];
  const W = 420;
  const H = 150;
  const x = (k: number) => 20 + (k * (W - 40)) / (you.length - 1);
  const y = (v: number) => H - 22 - ((v - 20) / 55) * (H - 44);
  const line = (s: number[]) => s.map((v, k) => `${k ? "L" : "M"}${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <InView className={className}>
      <Window title="Visibility over time">
        <div className="flex flex-wrap items-center gap-4 text-[12px]">
          <span className="flex items-center gap-1.5 text-ink-secondary">
            <span className="h-0.5 w-4 rounded bg-spot" aria-hidden />
            {BRAND} <b className="numeric font-[550] text-ink">48</b>
          </span>
          <span className="flex items-center gap-1.5 text-ink-secondary">
            <span className="h-0.5 w-4 rounded bg-white/40" aria-hidden />
            Mailchimp <b className="numeric font-[550] text-ink">63</b>
          </span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label="Sample chart: Acme Email's visibility score rose from 31 to 48 over eight weekly scans while Mailchimp stayed near 63">
          {[30, 45, 60].map((v) => (
            <line key={v} x1="20" x2={W - 20} y1={y(v)} y2={y(v)} stroke="rgb(255 255 255 / 0.06)" />
          ))}
          <path className="fx-draw" d={line(lead)} fill="none" stroke="rgb(255 255 255 / 0.4)" strokeWidth="1.8" strokeDasharray="0" style={{ "--len": 700 } as CSSProperties} />
          <path className="fx-draw" d={line(you)} fill="none" stroke="rgb(236 208 140)" strokeWidth="2.2" strokeLinecap="round" style={{ "--len": 700, "--d": "200ms" } as CSSProperties} />
        </svg>
      </Window>
    </InView>
  );
}

/* ── 7 · can AI crawlers reach the site ──────────────────────────── */

/* the same six crawlers the free check tests (lib/tools.ts AI_BOTS) */
const BOTS = [
  { name: "GPTBot", by: "OpenAI", ok: true },
  { name: "OAI-SearchBot", by: "OpenAI", ok: true },
  { name: "ClaudeBot", by: "Anthropic", ok: true },
  { name: "PerplexityBot", by: "Perplexity", ok: false },
  { name: "Googlebot", by: "Google", ok: true },
];

export function CrawlerFragment({ className = "" }: { className?: string }) {
  return (
    <InView className={className}>
      <Window title="AI crawler check · acmeemail.com">
        <ul className="divide-y divide-white/[0.06]">
          {BOTS.map((b, k) => (
            <li key={b.name} className="fx-rise flex items-center justify-between gap-3 py-2.5" style={i(k)}>
              <span>
                <span className="block font-mono text-[13px] text-ink">{b.name}</span>
                <span className="block text-[11px] text-ink-faint">{b.by}</span>
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-[500] ${b.ok ? "bg-accent/[0.12] text-accent" : "bg-danger/[0.12] text-danger"}`}>
                <span aria-hidden>{b.ok ? "✓" : "✕"}</span>
                {b.ok ? "Allowed" : "Blocked"}
              </span>
            </li>
          ))}
        </ul>
        <p className="fx-rise mt-3 rounded-lg bg-white/[0.04] px-3 py-2 text-[12px] text-ink-secondary" style={i(6)}>
          Fix: add an <span className="font-mono text-ink">Allow</span> rule for PerplexityBot in robots.txt
        </p>
      </Window>
    </InView>
  );
}

/* ── 8 · the searches behind one question ────────────────────────── */

export function SearchMapFragment({ className = "" }: { className?: string }) {
  const q = DEMO_SCAN.questions[1];
  const searches = [
    { q: DEMO_SCAN.questions[0].searchQuery ?? "", yours: false },
    { q: q.searchQuery ?? "", yours: false },
    { q: DEMO_SCAN.questions[2].searchQuery ?? "", yours: true },
  ];
  return (
    <InView className={className}>
      <Window title="Search map">
        <p className="fx-rise rounded-xl bg-white/[0.06] px-3.5 py-2.5 text-body-13 text-ink" style={i(0)}>
          {q.question}
        </p>
        <ul className="relative mt-3 space-y-2 pl-6">
          <span aria-hidden className="fx-grow-y absolute bottom-4 left-2 top-1 w-px bg-gradient-to-b from-accent/60 to-white/10" style={i(1)} />
          {searches.map((s, k) => (
            <li key={s.q} className="fx-rise relative flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2" style={i(k + 2)}>
              <span aria-hidden className="absolute -left-4 top-1/2 h-px w-4 bg-white/15" />
              <span className="truncate text-[12px] text-ink-secondary">{s.q}</span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-[500] ${s.yours ? "bg-spot/15 text-spot" : "bg-white/[0.05] text-ink-muted"}`}>
                {s.yours ? "Your page ranks" : "No page of yours"}
              </span>
            </li>
          ))}
        </ul>
      </Window>
    </InView>
  );
}

/* ── metric chips for hero subheads (Peec teaches its metrics up top) ── */

export function MetricChips({ className = "" }: { className?: string }) {
  const chips = [
    { label: "Named in", icon: "M5 12l4 4L19 6" },
    { label: "Cited pages", icon: "M4 6h16M4 12h16M4 18h10" },
    { label: "Competitors ahead", icon: "M4 18l5-6 4 3 7-9" },
  ];
  return (
    <span className={`inline-flex flex-wrap justify-center gap-1.5 align-middle ${className}`}>
      {chips.map((c) => (
        <span key={c.label} className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-px text-[13px] font-[500] text-ink">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d={c.icon} />
          </svg>
          {c.label}
        </span>
      ))}
    </span>
  );
}
