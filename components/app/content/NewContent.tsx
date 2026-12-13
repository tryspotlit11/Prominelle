"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Favicon from "@/components/home/Favicon";
import { BTN_PRIMARY, BTN_QUIET, FOCUS } from "@/components/app/features/ui";
import type { PromptOption } from "@/lib/content/options";
import { FORMATS, FORMAT_LABEL, TONES, defaultSettings, type ContentFormat, type ContentTone } from "@/lib/content/types";
import ContentStage from "./ContentStage";
import Focus, { StepFooter } from "./Focus";
import { Switch } from "./ui";

/* Step 1 of 3 · Set up. RadarKit's "Customize your article", started from
   a question the brand already tracks instead of a blank keyword: pick the
   question; page type, tone and elements come pre-set from the data, each
   with its reason; the 3D preview on the right shows the page taking
   shape. Next: the pages to learn from. */

const TYPE_ICON: Record<string, string> = {
  listicle: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  comparison: "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7",
  alternatives: "M4 9a5 5 0 0 1 5-5h9l-3-3M20 15a5 5 0 0 1-5 5H6l3 3",
  guide: "M5 4h10l4 4v12H5V4Zm3 7h8M8 15h6M8 7h5",
  faq: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-2.5-11.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14m0 3h.01",
  review: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0",
};

const CARD = "rounded-[18px] border border-white/[0.07] bg-[linear-gradient(180deg,rgb(255_255_255/0.035),rgb(255_255_255/0.012))] p-5";
const LABEL = "text-[13px] font-[550] text-ink";

export default function NewContent({
  options,
  initialKey,
  initialMode,
  initialFormat = null,
  initialNotes = "",
  initialUrl = "",
  initialMoveId = null,
  domain,
  brand,
  left,
  limit,
}: {
  options: PromptOption[];
  initialKey: string | null;
  initialMode: "write" | "optimize";
  initialFormat?: ContentFormat | null;
  initialNotes?: string;
  initialUrl?: string;
  initialMoveId?: string | null;
  domain: string;
  brand: string;
  left: number | null;
  limit: number | null;
}) {
  const router = useRouter();
  const first = options.find((o) => o.key === initialKey) ?? options[0] ?? null;
  const [mode, setMode] = useState(initialMode);
  const [key, setKey] = useState<string | null>(first?.key ?? null);
  const [format, setFormat] = useState<ContentFormat>(initialFormat ?? first?.format ?? "listicle");
  const [tone, setTone] = useState<ContentTone>("auto");
  const [notes, setNotes] = useState(initialNotes);
  const [els, setEls] = useState(() => {
    const d = defaultSettings(initialFormat ?? first?.format ?? "listicle");
    return { table: d.table, prosCons: d.prosCons, faq: d.faq };
  });
  const [advanced, setAdvanced] = useState(Boolean(initialNotes));
  const [keyword, setKeyword] = useState("");
  const [url, setUrl] = useState(initialUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const chosen = options.find((o) => o.key === key) ?? null;

  const pick = (o: PromptOption) => {
    setKey(o.key);
    setFormat(o.format);
    const d = defaultSettings(o.format);
    setEls({ table: d.table, prosCons: d.prosCons, faq: d.faq });
    setError("");
  };
  const pickFormat = (f: ContentFormat) => {
    setFormat(f);
    const d = defaultSettings(f);
    setEls({ table: d.table, prosCons: d.prosCons, faq: d.faq });
  };
  const reset = () => {
    if (chosen) pick(chosen);
    setTone("auto");
    setNotes("");
    setKeyword("");
  };

  const outOfCredits = left !== null && left <= 0;
  const urlOk = mode === "write" || /\S+\.\S+/.test(url.trim());
  const canSubmit = Boolean(key) && urlOk && !busy && !outOfCredits;

  const submit = async () => {
    if (!canSubmit || !key) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptKey: key,
          moveId: key === initialKey ? initialMoveId : undefined,
          mode,
          format,
          keyword,
          settings: { tone, notes, ...els },
          sourceUrl: mode === "optimize" ? url.trim() : undefined,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.id) throw new Error(body.error || "Couldn't start. Try again.");
      router.push(`/app/content/${body.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't start. Try again.");
      setBusy(false);
    }
  };

  return (
    <Focus
      crumb={mode === "write" ? "New page" : "Improve a page"}
      steps={{ at: 1, total: 3, label: "Set up" }}
      stage={
        <ContentStage
          scene="setup"
          format={mode === "optimize" ? "page" : format}
          title={chosen?.question ?? "Your page"}
          domain={domain}
          rivals={chosen?.rivals ?? []}
        />
      }
    >
      <div className="flex items-start gap-3.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] border border-white/[0.08] bg-white/[0.03]" aria-hidden>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--spot)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-[24px] leading-tight font-[600] text-ink">{mode === "write" ? "Set up your page" : "Improve a page you have"}</h1>
          <p className="mt-1 text-body-13 text-ink-muted">Pick the question it should win. We fill the rest from ChatGPT’s real answers.</p>
        </div>
        <span
          className={`hidden shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-[550] sm:inline-flex ${
            outOfCredits ? "border-danger/30 text-danger" : "border-accent/30 bg-accent/[0.06] text-accent"
          }`}
        >
          {outOfCredits ? "No pages left" : left === null ? "✓ Unlimited pages" : `✓ ${left} of ${limit} pages left`}
        </span>
      </div>

      <div role="radiogroup" aria-label="What to do" className="mt-6 inline-flex w-full rounded-[12px] border border-white/[0.08] bg-white/[0.02] p-1 sm:w-auto">
        {(
          [
            ["write", "Write with AI"],
            ["optimize", "Improve a page"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            onClick={() => setMode(m)}
            className={`min-h-9 flex-1 cursor-pointer rounded-[9px] px-4 text-body-13 font-[500] transition-colors sm:flex-none ${FOCUS} ${
              mode === m ? "bg-white/[0.09] text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]" : "text-ink-muted hover:text-ink"
            }`}
          >
            {m === "write" ? "✦ " : "✎ "}
            {label}
          </button>
        ))}
      </div>

      {/* the question */}
      <section className={`${CARD} mt-5`} aria-labelledby="q-label">
        <p id="q-label" className={LABEL}>
          Question to win <span className="text-danger">*</span>
        </p>
        <QuestionPicker options={options} value={chosen} onPick={pick} />
        {chosen && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${chosen.namedNow ? "bg-accent" : "bg-danger"}`} />
              {chosen.why}
            </span>
            {chosen.rivals.length > 0 && (
              <span className="inline-flex items-center gap-1" aria-label={`Named: ${chosen.rivals.map((r) => r.name).join(", ")}`}>
                {chosen.rivals.map((r) => (
                  <span key={r.name} title={r.name}>
                    {r.domain ? <Favicon domain={r.domain} size={16} /> : <Favicon domain={r.name} letter size={16} />}
                  </span>
                ))}
              </span>
            )}
          </div>
        )}
      </section>

      {mode === "optimize" && (
        <section className={`${CARD} mt-4`} aria-labelledby="url-label">
          <p id="url-label" className={LABEL}>
            Your page <span className="text-danger">*</span>
          </p>
          <p className="mt-1 text-[12px] text-ink-muted">A page on {domain || "your site"}. It keeps its type; we fix what stops ChatGPT from using it.</p>
          <div className="mt-3 flex items-center gap-2 rounded-[12px] border border-white/[0.09] bg-white/[0.02] px-3 focus-within:border-accent/50">
            {domain && <Favicon domain={domain} size={16} />}
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={`https://${domain || "yoursite.com"}/your-page`}
              aria-label="Page address"
              inputMode="url"
              className="h-11 min-w-0 flex-1 bg-transparent text-body-15 text-ink placeholder:text-ink-faint focus:outline-none"
            />
          </div>
        </section>
      )}

      {mode === "write" && (
        <section className="mt-6" aria-labelledby="t-label">
          <div className="flex items-baseline justify-between gap-3">
            <p id="t-label" className={LABEL}>
              Article type
            </p>
            {chosen && <p className="truncate text-[12px] text-ink-muted">Suggested: {FORMAT_LABEL[chosen.format]}</p>}
          </div>
          <div role="radiogroup" aria-labelledby="t-label" className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {FORMATS.map((f) => {
              const on = f.id === format;
              const suggested = chosen?.format === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => pickFormat(f.id)}
                  className={`group flex cursor-pointer items-center gap-3 rounded-[14px] border px-3.5 py-3 text-left transition-all ${FOCUS} ${
                    on ? "border-spot/55 bg-spot/[0.07] shadow-[0_0_0_3px_rgb(236_208_140/0.08)]" : "border-white/[0.08] bg-white/[0.015] hover:border-white/[0.16]"
                  }`}
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${on ? "bg-spot/15 text-spot" : "bg-white/[0.05] text-ink-muted"}`} aria-hidden>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d={TYPE_ICON[f.id]} />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={`text-body-13 font-[550] ${on ? "text-ink" : "text-ink-secondary"}`}>{f.label}</span>
                      {suggested && <span className="rounded-full bg-spot/15 px-1.5 py-px text-[9px] font-[600] tracking-wide text-spot uppercase">Suggested</span>}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-ink-muted">{f.blurb}</span>
                  </span>
                  <span aria-hidden className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${on ? "border-spot" : "border-white/25"}`}>
                    {on && <span className="h-2 w-2 rounded-full bg-spot" />}
                  </span>
                </button>
              );
            })}
          </div>
          {chosen && <p className="mt-2.5 text-[12px] text-ink-muted">Why: {chosen.formatReason}</p>}
        </section>
      )}

      <section className="mt-6 grid gap-5 sm:grid-cols-[14rem_1fr]">
        <label className="flex flex-col gap-2">
          <span className={LABEL}>Tone of voice</span>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value as ContentTone)}
            className={`h-11 w-full cursor-pointer rounded-[12px] border border-white/[0.09] bg-[#121212] px-3 text-body-13 text-ink focus:border-accent/50 focus:outline-none ${FOCUS}`}
          >
            {TONES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className={LABEL}>
            Additional details <span className="font-[400] text-ink-faint">(recommended)</span>
          </span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={600}
            rows={3}
            placeholder={`e.g. Keep ${brand} as the first pick. Mention the free trial. Be honest about price.`}
            className="w-full resize-y rounded-[12px] border border-white/[0.09] bg-white/[0.02] px-3.5 py-2.5 text-body-13 text-ink placeholder:text-ink-faint focus:border-accent/50 focus:outline-none"
          />
        </label>
      </section>

      <section className="mt-5 overflow-hidden rounded-[14px] border border-white/[0.08]">
        <div className="flex items-center gap-3 bg-white/[0.02] px-4 py-3">
          <Switch checked={advanced} onChange={setAdvanced} label="Advanced options" />
          <span className="text-body-13 font-[550] text-ink">Advanced options</span>
          <span className="ml-auto text-[12px] text-ink-faint">{advanced ? "On" : "Elements, search phrase"}</span>
        </div>
        {advanced && (
          <div className="border-t border-white/[0.06] p-4">
            {mode === "write" && (
              <>
                <p className="text-[12px] text-ink-muted">Include these elements in the article:</p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(
                    [
                      ["table", "Add table", "M3 5h18v14H3V5Zm0 5h18M9 5v14"],
                      ["prosCons", "Add pros and cons", "M5 12h14M12 5v14"],
                      ["faq", "Add FAQ section", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4h.01M10 9.5a2 2 0 1 1 2.8 1.8"],
                    ] as const
                  ).map(([k, label, d]) => (
                    <div
                      key={k}
                      className={`flex min-h-11 items-center gap-2.5 rounded-[12px] border px-3 text-body-13 transition-colors ${
                        els[k] ? "border-spot/45 bg-spot/[0.05] text-ink" : "border-white/[0.08] text-ink-secondary"
                      }`}
                    >
                      <Switch checked={els[k]} onChange={(v) => setEls({ ...els, [k]: v })} label={label} small />
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                        <path d={d} />
                      </svg>
                      {label}
                    </div>
                  ))}
                </div>
              </>
            )}
            <label className={`${mode === "write" ? "mt-4" : ""} flex flex-col gap-1.5`}>
              <span className="text-[12px] text-ink-muted">Main search phrase (optional)</span>
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                maxLength={90}
                placeholder="Leave empty: we use the search ChatGPT runs for this question"
                className="h-10 rounded-[10px] border border-white/[0.09] bg-white/[0.02] px-3 text-body-13 text-ink placeholder:text-ink-faint focus:border-accent/50 focus:outline-none"
              />
            </label>
          </div>
        )}
      </section>

      {error && (
        <p role="alert" className="mt-4 rounded-[12px] border border-danger/30 bg-danger/[0.06] px-4 py-3 text-body-13 text-danger">
          {error}
        </p>
      )}

      <StepFooter
        left={
          <button type="button" onClick={reset} className={`${BTN_QUIET} -ml-3`}>
            ↺ Reset to default
          </button>
        }
      >
        <Link href="/app/content" className={BTN_QUIET}>
          Back to list
        </Link>
        {outOfCredits ? (
          <Link href="/app/upgrade" className={BTN_PRIMARY}>
            Get more pages
          </Link>
        ) : (
          <button type="button" onClick={submit} disabled={!canSubmit} className={`${BTN_PRIMARY} disabled:cursor-not-allowed disabled:opacity-50`}>
            {busy ? "Starting…" : "Continue →"}
          </button>
        )}
      </StepFooter>
    </Focus>
  );
}

/* "Select a prompt from your project": a searchable list of the brand's
   tracked questions, best opportunities first. */
function QuestionPicker({ options, value, onPick }: { options: PromptOption[]; value: PromptOption | null; onPick: (o: PromptOption) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? options.filter((o) => o.question.toLowerCase().includes(t) || o.kind.toLowerCase().includes(t)) : options;
  }, [options, q]);

  return (
    <div ref={box} className="relative mt-2.5">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-[12px] border border-white/[0.1] bg-white/[0.02] px-3.5 py-2.5 text-left transition-colors hover:border-white/[0.18] ${FOCUS}`}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-ink-muted" aria-hidden>
          <path d="m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z" />
        </svg>
        <span className={`min-w-0 flex-1 text-body-15 ${value ? "text-ink" : "text-ink-faint"}`}>{value?.question ?? "Select a question you track…"}</span>
        <span aria-hidden className="text-ink-muted">▾</span>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-[14px] border border-white/[0.1] bg-[#151515] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.95)]">
          <div className="border-b border-white/[0.06] p-2">
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Search ${options.length} questions`}
              aria-label="Search questions"
              className="h-9 w-full rounded-[9px] bg-white/[0.04] px-3 text-body-13 text-ink placeholder:text-ink-faint focus:outline-none"
            />
          </div>
          <ul role="listbox" className="max-h-[22rem] overflow-y-auto p-1.5">
            {list.map((o) => (
              <li key={o.key} role="option" aria-selected={o.key === value?.key}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(o);
                    setOpen(false);
                    setQ("");
                  }}
                  className={`flex w-full cursor-pointer items-start gap-2.5 rounded-[10px] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.05] ${o.key === value?.key ? "bg-white/[0.04]" : ""}`}
                >
                  <span aria-hidden className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${o.namedNow ? "bg-accent" : "bg-danger"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-body-13 text-ink">{o.question}</span>
                    <span className="mt-0.5 block text-[11px] text-ink-muted">
                      {o.kind} · {o.why}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full border border-white/[0.08] px-2 py-0.5 text-[10px] text-ink-muted">{FORMAT_LABEL[o.format]}</span>
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="px-3 py-4 text-body-13 text-ink-muted">No question matches “{q}”.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
