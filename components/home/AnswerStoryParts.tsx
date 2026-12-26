import Favicon from "@/components/home/Favicon";
import { DEMO_SCAN } from "@/lib/demo-data";

/* Shared by the pinned (client) and stacked (server) versions of the
   How-it-works story: the copy, the heading and the five scenes. No hooks
   here, so the stacked version renders on the server with no JS. */

const Q = DEMO_SCAN.questions[0];
const BRAND = DEMO_SCAN.brandName;
const RIVALS = [...DEMO_SCAN.competitors, "Brevo"];
const NAME_RE = new RegExp(`(${[BRAND, ...RIVALS].join("|")})`, "g");

export const STEPS = [
  { title: "A buyer asks AI", desc: "\"Best email marketing tool for a startup?\" One plain question about your category." },
  { title: "AI searches the web", desc: "It turns that question into several live searches." },
  { title: "It reads a short list of pages", desc: "Roundups, G2, Reddit, docs and rivals' pricing pages." },
  { title: "It answers from those pages", desc: "Tools those pages mention make the shortlist. Tools they skip usually don't." },
  { title: "Prominelle turns it into fixes", desc: "The pages to get onto and the pages to fix, ranked best first." },
];

export function Heading({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <p className="eyebrow">How it works</p>
      <h2 id="story-title" className="head-fade mt-3 text-display-48">
        How AI decides who to recommend.
      </h2>
    </div>
  );
}

/* ── the five scenes ───────────────────────────────────────────── */

type SceneProps = { active: boolean };

/* children fade/slide in one after another while their scene is active */
function In({
  active,
  i,
  children,
  className = "",
  as: Tag = "div",
}: SceneProps & { i: number; children: React.ReactNode; className?: string; as?: "div" | "li" }) {
  return (
    <Tag
      className={`transition-[opacity,transform] duration-500 ease-out ${
        active ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      } ${className}`}
      style={{ transitionDelay: active ? `${120 + i * 90}ms` : "0ms" }}
    >
      {children}
    </Tag>
  );
}

function UserBubble({ small = false }: { small?: boolean }) {
  return (
    <div className="flex justify-end">
      <div
        className={`rounded-2xl rounded-br-md bg-white/[0.08] text-ink ${
          small ? "px-3.5 py-2 text-body-13" : "px-4 py-3 text-body-17"
        }`}
      >
        {Q.question}
      </div>
    </div>
  );
}

function SceneAsk({ active }: SceneProps) {
  return (
    <div className="flex h-full flex-col justify-between p-6 sm:p-7">
      <In active={active} i={0}>
        <p className="text-body-13 text-ink-muted">Someone shopping for {DEMO_SCAN.category} software asks:</p>
      </In>
      <div>
        <In active={active} i={1}>
          <UserBubble />
        </In>
        <In active={active} i={3} className="mt-5">
          <div className="flex items-center gap-2 text-body-13 text-ink-muted">
            <span className="flex gap-1" aria-hidden>
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent [animation-delay:300ms]" />
            </span>
            AI is thinking
          </div>
        </In>
        <In active={active} i={2} className="mt-6">
          <div className="scan-field flex items-center gap-3 px-4 py-3 text-body-15 text-ink-faint">
            Ask anything
            <span className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg bg-white text-bg" aria-hidden>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
            </span>
          </div>
        </In>
      </div>
    </div>
  );
}

function SceneSearch({ active }: SceneProps) {
  const queries = DEMO_SCAN.questions.slice(0, 3).map((q) => q.searchQuery);
  return (
    <div className="flex h-full flex-col p-6 sm:p-7">
      <In active={active} i={0}>
        <UserBubble small />
      </In>
      <In active={active} i={1} className="mt-6">
        <p className="flex items-center gap-2 text-body-13 text-ink-muted">
          <span className="dot-ping inline-block h-1.5 w-1.5 rounded-full bg-accent" />
          Searching the web
        </p>
      </In>
      <ul className="mt-3 flex flex-col gap-2">
        {queries.map((q, i) => (
          <In key={q} as="li" active={active} i={2 + i}>
            <div className="relative flex items-center gap-3 overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-3 text-body-15 text-ink-secondary">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className="shrink-0 text-accent">
                <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
              </svg>
              <span className="truncate">{q}</span>
              <span
                aria-hidden
                className={`absolute bottom-0 left-0 h-px bg-accent/70 transition-[width] duration-[1400ms] ease-out ${active ? "w-full" : "w-0"}`}
                style={{ transitionDelay: active ? `${400 + i * 250}ms` : "0ms" }}
              />
            </div>
          </In>
        ))}
      </ul>
      <In active={active} i={6} className="mt-auto pt-5">
        <p className="text-body-13 text-ink-faint">One question became {queries.length} searches.</p>
      </In>
    </div>
  );
}

function SceneRead({ active }: SceneProps) {
  const rows = DEMO_SCAN.sourceList;
  return (
    <div className="flex h-full flex-col p-6 sm:p-7">
      <In active={active} i={0}>
        <p className="text-body-13 text-ink-muted">
          Reading <span className="numeric text-ink">{rows.length}</span> pages it already trusts
        </p>
      </In>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {rows.map((r, i) => (
          <In key={r.domain} active={active} i={1 + i * 0.6}>
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 ${
                r.brandPresent ? "border-spot/30 bg-spot/[0.06]" : "border-white/[0.07] bg-white/[0.025]"
              }`}
            >
              <Favicon domain={r.domain} size={18} letter={r.brandPresent} tone={r.brandPresent ? "accent" : "neutral"} />
              <span className={`min-w-0 flex-1 truncate text-body-13 ${r.brandPresent ? "text-spot" : "text-ink-secondary"}`}>{r.domain}</span>
            </div>
          </In>
        ))}
      </div>
      <In active={active} i={9} className="mt-auto pt-5">
        <p className="text-body-13 text-ink-faint">
          Only one of them is {BRAND}&apos;s own site.
        </p>
      </In>
    </div>
  );
}

function SceneAnswer({ active }: SceneProps) {
  const parts = Q.text.split(NAME_RE);
  return (
    <div className="flex h-full flex-col p-6 sm:p-7">
      <In active={active} i={0}>
        <UserBubble small />
      </In>
      <In active={active} i={1} className="mt-5">
        <div className="rounded-2xl rounded-bl-md border border-white/[0.07] bg-white/[0.03] p-4 sm:p-5">
          <p className="text-body-15 text-ink-secondary">
            {parts.map((p, i) =>
              RIVALS.includes(p) ? (
                <span key={i} className="font-[550] text-ink">{p}</span>
              ) : (
                <span key={i}>{p}</span>
              ),
            )}
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {Q.citations.map((c, i) => (
              <span key={c.url} className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] py-1 pl-1 pr-2.5 text-[12px] text-ink-secondary">
                <Favicon domain={c.domain} size={16} className="rounded-full" />
                <span className="numeric text-ink-faint">{i + 1}</span>
                {c.domain}
              </span>
            ))}
          </div>
        </div>
      </In>
      <In active={active} i={3} className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 px-4 py-3">
          <span className="flex items-center gap-2.5 text-body-15 text-ink">
            <Favicon domain={DEMO_SCAN.domain} letter tone="accent" size={20} />
            {BRAND}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 py-1 text-[12px] font-[500] text-ink-secondary">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M18 6L6 18M6 6l12 12" /></svg>
            Not named
          </span>
        </div>
      </In>
    </div>
  );
}

function SceneFix({ active }: SceneProps) {
  return (
    <div className="flex h-full flex-col p-6 sm:p-7">
      <In active={active} i={0}>
        <p className="flex items-center gap-2 text-body-13 text-ink-muted">
          <svg width="15" height="15" viewBox="0 0 64 64" aria-hidden className="text-ink">
            <path fill="currentColor" d="M8 8h31v8l-6 6H21v18l-6 7H8V8Z" />
            <path fill="currentColor" d="M44 21h12v35H26v-7l7-7h10V28l7-7h-6Z" />
            <circle cx="32" cy="32" r="5" className="fill-spot" />
          </svg>
          Your worklist, ranked by impact
        </p>
      </In>
      <ol className="mt-4 flex flex-col gap-2">
        {DEMO_SCAN.gaps.slice(0, 4).map((g, i) => (
          <In key={g.domain} as="li" active={active} i={1 + i}>
            <div
              className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 ${
                i === 0 ? "border-accent/40 bg-accent/[0.07]" : "border-white/[0.07] bg-white/[0.025]"
              }`}
            >
              <span className={`numeric flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-[550] ${i === 0 ? "bg-accent text-accent-ink" : "bg-white/[0.07] text-ink-secondary"}`}>
                {i + 1}
              </span>
              <Favicon domain={g.domain} size={18} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-15 text-ink">{g.domain}</span>
                <span className="block truncate text-[12px] text-ink-faint">{g.titles[0]}</span>
              </span>
              <span className="numeric shrink-0 text-body-13 text-ink-muted">cited {g.citationCount}×</span>
            </div>
          </In>
        ))}
      </ol>
      <In active={active} i={6} className="mt-auto pt-5">
        <a href="#checker" className="btn-primary inline-flex items-center gap-2 rounded-[10px] px-4 py-2.5 text-body-15 font-[500]">
          See your own list
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </a>
      </In>
    </div>
  );
}

export const SCENES = [SceneAsk, SceneSearch, SceneRead, SceneAnswer, SceneFix];
