"use client";

import { AiLogoStack } from "@/components/app/AiLogo";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Favicon from "@/components/home/Favicon";
import { FIELD_INPUT } from "@/components/auth/TextField";
import Combobox from "@/components/scan/Combobox";
import FlowShell, { StepBar } from "@/components/scan/FlowShell";
import ScanStage, { type StageStep } from "@/components/scan/ScanStage";
import { COUNTRIES, LANGUAGES, countryOf } from "@/lib/markets";
import {
  MAX_COMPETITORS,
  MAX_PROMPTS,
  OWN_TOPIC,
  PROMPT_TOPICS,
  cleanHost,
  nextCustomSlot,
  promptSignature,
  questionCount,
  selectedPrompts,
  type PromptItem,
  type ScanFor,
  type ScanPreview,
} from "@/lib/scan-setup";
import { clearPreview, loadPreview, savePreview } from "@/lib/scan-storage";
import { track } from "@/lib/analytics";

/* The free scan, one decision per page, each with its own URL so Back
   works (the setup lives in localStorage via lib/scan-storage):

     /scan                       Website      no domain yet
     /scan?d=…                   Reading      the site is read, a setup proposed
     /scan?d=…&step=brand        Check        one page: name, what you sell, market,
                                              competitors and questions, all filled in
       …&step=competitors        Edit         logo, name, domain (optional)
       …&step=prompts            Edit         questions: change, remove, add (optional)
     (signed out)                Account      /auth/sign-up, then straight back
     /scan?d=…&step=run          Scan         then the dashboard

   One decision since 23 Dec: is this right? Then Start. (Brand, competitors
   and questions were three pages in a row.) The right half (ScanStage) builds the product from the same
   setup as the person answers. */

type Step = "read" | "brand" | "competitors" | "prompts" | "run";

const STEP_LABEL: Record<Step, string> = {
  read: "Reading your site",
  brand: "Check and start",
  competitors: "Check and start",
  prompts: "Check and start",
  run: "Scan",
};

export default function ScanFlow({ signedIn }: { signedIn: boolean }) {
  const params = useSearchParams();
  const router = useRouter();
  const domain = (params.get("d") ?? "").trim().toLowerCase();
  const raw = params.get("step");
  const step: Step =
    raw === "brand" || raw === "competitors" || raw === "prompts" || raw === "run"
      ? raw
      : raw === "confirm"
        ? "brand"
        : "read";

  const go = useCallback(
    (next: Step, mode: "push" | "replace" = "push") => {
      const url = `/scan?d=${encodeURIComponent(domain)}${next === "read" ? "" : `&step=${next}`}`;
      if (mode === "replace") router.replace(url, { scroll: true });
      else router.push(url, { scroll: true });
    },
    [domain, router],
  );

  /* one setup for the whole flow; every step reads and writes it here, so
     the stage always shows exactly what the form holds */
  const [preview, setPreviewState] = useState<ScanPreview | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setPreviewState(domain ? loadPreview(domain) : null);
    setLoaded(true);
  }, [domain]);
  const update = useCallback((next: ScanPreview) => {
    setPreviewState(next);
    savePreview(next);
  }, []);

  /* a step that needs a setup we don't have goes back to reading */
  const needsSetup = step !== "read";
  useEffect(() => {
    if (loaded && domain && needsSetup && !preview) go("read", "replace");
  }, [loaded, domain, needsSetup, preview, go]);

  const [elapsed, setElapsed] = useState(0);

  const heading = useRef<HTMLHeadingElement>(null);
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    heading.current?.focus();
  }, [step]);

  const order: (Step | "account")[] = ["brand", ...(signedIn ? [] : ["account" as const]), "run"];
  const index = step === "read" || step === "competitors" || step === "prompts" ? 1 : order.indexOf(step) + 1;

  const stageStep: StageStep = !domain ? "domain" : step === "read" ? "read" : step;

  return (
    <FlowShell
      progress={domain ? <StepBar index={index} total={order.length} label={STEP_LABEL[step]} /> : null}
      stage={<ScanStage step={stageStep} domain={domain || null} preview={step === "read" ? null : preview} elapsed={elapsed} />}
    >
      {!domain ? (
        <DomainStep headingRef={heading} />
      ) : step === "read" ? (
        <ReadStep key={domain} domain={domain} headingRef={heading} onDone={(p) => { update(p); go("brand", "replace"); }} />
      ) : !preview ? null : step === "brand" ? (
        <BrandStep
          p={preview}
          update={update}
          headingRef={heading}
          signedIn={signedIn}
          onEdit={go}
          onNext={() => {
            if (signedIn) {
              go("run");
              return;
            }
            const next = `/scan?d=${encodeURIComponent(domain)}&step=run`;
            window.location.href = `/auth/sign-up?next=${encodeURIComponent(next)}`;
          }}
        />
      ) : step === "competitors" ? (
        <CompetitorsStep p={preview} update={update} headingRef={heading} onNext={() => go("brand")} />
      ) : step === "prompts" ? (
        <PromptsStep
          p={preview}
          update={update}
          headingRef={heading}
          onNext={() => go("brand")}
        />
      ) : (
        <RunStep key={domain} p={preview} headingRef={heading} onBack={() => go("brand", "replace")} onElapsed={setElapsed} />
      )}
    </FlowShell>
  );
}

/* ── shared bits ─────────────────────────────────────────────────── */

type HeadingRef = React.RefObject<HTMLHeadingElement | null>;

function Title({ headingRef, children, sub }: { headingRef: HeadingRef; children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <>
      <h1 ref={headingRef} tabIndex={-1} className="text-title-32 text-ink focus:outline-none">
        {children}
      </h1>
      {sub && <p className="mt-2.5 text-body-17 text-ink-secondary">{sub}</p>}
    </>
  );
}

function Check({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

/** Back + Continue, the same on every step. */
function Nav({
  onBack,
  backLabel = "Back",
  backHref,
  next,
  disabled,
  note,
}: {
  onBack?: () => void;
  backLabel?: string;
  backHref?: string;
  next: string;
  disabled?: boolean;
  note?: React.ReactNode;
}) {
  const back = "btn-ghost inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] px-5 text-body-15 font-[500]";
  return (
    <div className="mt-8">
      <div className="grid grid-cols-[auto_1fr] gap-3">
        {backHref ? (
          <Link href={backHref} className={back}>
            <span aria-hidden>←</span> {backLabel}
          </Link>
        ) : onBack ? (
          <button type="button" onClick={onBack} className={`${back} cursor-pointer`}>
            <span aria-hidden>←</span> {backLabel}
          </button>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={disabled}
          className="btn-primary inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-5 text-body-15 font-[500]"
        >
          {next} <span aria-hidden>→</span>
        </button>
      </div>
      {note && <p className="mt-3 text-center text-body-13 text-ink-muted">{note}</p>}
    </div>
  );
}

function Label({ htmlFor, children, hint }: { htmlFor?: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-2">
      <label htmlFor={htmlFor} className="text-body-15 font-[500] text-ink">
        {children}
      </label>
      {hint && <p className="mt-0.5 text-body-13 text-ink-muted">{hint}</p>}
    </div>
  );
}

function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="mt-8 rounded-[16px] border border-white/[0.08] bg-white/[0.02] p-5">
      <p className="text-body-15 text-ink">{message}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={onRetry} className="btn-primary inline-flex min-h-11 cursor-pointer items-center rounded-[12px] px-5 text-body-15 font-[500]">
          Try again
        </button>
        <Link href="/scan" className="btn-ghost inline-flex min-h-11 items-center rounded-[12px] px-5 text-body-15 font-[500]">
          Use a different website
        </Link>
      </div>
    </div>
  );
}

/* Over a plan limit: say so plainly and show the way up. The dashboard
   stays one click away; "Try again" would only hit the same limit. */
function LimitCard({ message, upgradeUrl }: { message: string; upgradeUrl: string }) {
  return (
    <div role="alert" className="mt-8 rounded-[16px] border border-white/[0.08] bg-white/[0.02] p-5">
      <p className="text-body-15 text-ink">{message}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href={upgradeUrl} className="btn-primary inline-flex min-h-11 items-center rounded-[12px] px-5 text-body-15 font-[500]">
          {upgradeUrl === "/pricing" ? "See Pro" : upgradeUrl === "/app/prompts" ? "Open Prompts" : "See your plan"}
        </Link>
        <Link href="/app" className="btn-ghost inline-flex min-h-11 items-center rounded-[12px] px-5 text-body-15 font-[500]">
          Open your dashboard
        </Link>
      </div>
    </div>
  );
}

function useElapsed(running: boolean) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!running) return;
    const start = Date.now();
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 250);
    return () => clearInterval(t);
  }, [running]);
  return elapsed;
}

/** Checklist paced by elapsed time — the API doesn't stream progress. */
function Stages({ stages, elapsed }: { stages: { at: number; label: string }[]; elapsed: number }) {
  return (
    <ol className="flex flex-col gap-1" aria-live="polite">
      {stages.map((s, i) => {
        const next = stages[i + 1];
        const done = next ? elapsed >= next.at : false;
        const active = elapsed >= s.at && !done;
        const waiting = elapsed < s.at;
        return (
          <li
            key={s.label}
            className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-body-15 ${
              active ? "bg-white/[0.04] text-ink" : waiting ? "text-ink-faint" : "text-ink-muted"
            }`}
          >
            <span
              className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border ${
                done ? "border-accent bg-accent text-accent-ink" : active ? "border-accent" : "border-hairline-strong"
              }`}
            >
              {done ? <Check size={10} /> : active ? <span className="dot-ping h-1.5 w-1.5 rounded-full bg-accent" /> : null}
            </span>
            {s.label}
            {done && <span className="sr-only"> — done</span>}
          </li>
        );
      })}
    </ol>
  );
}

/* ── Website (no domain yet) ─────────────────────────────────────── */

function DomainStep({ headingRef }: { headingRef: HeadingRef }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const host = cleanHost(value);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (host) router.push(`/scan?d=${encodeURIComponent(host)}`);
      }}
    >
      <Title headingRef={headingRef} sub="Enter your website. We read it, find your competitors and write the questions.">
        See how AI ranks your brand
      </Title>
      <div className="mt-8">
        <Label htmlFor="scan-domain">Website</Label>
        <input
          id="scan-domain"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="mailchimp.com"
          autoComplete="url"
          spellCheck={false}
          autoFocus
          className={FIELD_INPUT}
        />
      </div>
      <button
        type="submit"
        disabled={!host}
        className="btn-primary mt-4 inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-[12px] px-5 text-body-15 font-[500]"
      >
        {host ? "Continue" : "Enter a domain to continue"}
      </button>
      <p className="mt-4 text-body-13 text-ink-muted">First scan free, no card. A few minutes.</p>
    </form>
  );
}

/* ── Reading ─────────────────────────────────────────────────────── */

const READ_STAGES = [
  { at: 0, label: "Reading your website" },
  { at: 3, label: "Working out what you sell" },
  { at: 7, label: "Finding who you compete with" },
  { at: 15, label: "Asking ChatGPT about your category" },
];

function ReadStep({ domain, headingRef, onDone }: { domain: string; headingRef: HeadingRef; onDone: (p: ScanPreview) => void }) {
  const [error, setError] = useState("");
  /* set when the account is over a plan limit (402): show the way up, not "try again" */
  const [upgradeUrl, setUpgradeUrl] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const elapsed = useElapsed(!error);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const cached = loadPreview(domain);
    if (cached) {
      done.current(cached);
      return;
    }
    const ctrl = new AbortController();
    setError("");
    setUpgradeUrl(null);
    fetch("/api/scan/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain }),
      signal: ctrl.signal,
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (res.status === 402 && body.upgradeUrl) setUpgradeUrl(body.upgradeUrl);
        if (!res.ok) throw new Error(body.error || "Something went wrong. Please try again.");
        track("free_scan_result");
        done.current(body as ScanPreview);
      })
      .catch((err: Error) => {
        if (err.name === "AbortError") return;
        setError(err.message === "Failed to fetch" ? "Network error — check your connection and try again." : err.message);
      });
    return () => ctrl.abort();
  }, [domain, attempt]);

  return (
    <section>
      <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.03] py-1 pl-1.5 pr-3 text-body-13 text-ink-secondary">
        <Favicon domain={domain} size={18} />
        {domain}
      </span>
      <div className="mt-5">
        <Title headingRef={headingRef} sub={error ? undefined : "Under a minute. You'll check everything before the scan runs."}>
          {upgradeUrl ? "You've reached your plan's limit" : error ? "We couldn't read that site" : "Analyzing your brand"}
        </Title>
      </div>
      {error && upgradeUrl ? (
        <LimitCard message={error} upgradeUrl={upgradeUrl} />
      ) : error ? (
        <ErrorCard message={error} onRetry={() => setAttempt((a) => a + 1)} />
      ) : (
        <div className="mt-8 rounded-[16px] border border-white/[0.07] bg-white/[0.015] p-2">
          <Stages stages={READ_STAGES} elapsed={elapsed} />
          <div className="mx-3 mb-2 mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-700 ease-out"
              style={{ width: `${Math.min(elapsed / 16, 0.95) * 100}%` }}
            />
          </div>
        </div>
      )}
    </section>
  );
}

/* Writes the questions for this brand and market once, and again when those
   change. Runs on the check page, so they are ready while the person reads;
   typing waits a moment first, so a new name isn't sent letter by letter. */
function useQuestions(p: ScanPreview, update: (p: ScanPreview) => void) {
  const [loading, setLoading] = useState(false);
  const [redo, setRedo] = useState(0);
  /* how many real search phrases the questions were built from */
  const [demand, setDemand] = useState(0);
  const latest = useRef(p);
  latest.current = p;

  /* write questions for this brand + market once; again when those change
     or the person taps "Start over". Questions they wrote are kept. */
  const sig = promptSignature(p);
  useEffect(() => {
    const cur = latest.current;
    if (cur.frozen || (cur.promptsFor === sig && redo === 0)) return;
    const ctrl = new AbortController();
    setLoading(true);
    const ask = () => fetch("/api/scan/prompts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain: cur.domain, brand: cur.brand, competitors: cur.competitors, market: cur.market }),
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("prompts"))))
      .then((body: { prompts: PromptItem[]; brandQuestion?: string; demandCount?: number }) => {
        const now = latest.current;
        const mine = now.prompts
          .filter((x) => x.slot.startsWith("custom_") && !x.suggested && x.on)
          .map((x) => ({ ...x, topic: OWN_TOPIC }));
        setDemand(body.demandCount ?? 0);
        update({ ...now, prompts: [...body.prompts, ...mine].slice(0, now.maxQuestions ?? MAX_PROMPTS), brandQuestion: body.brandQuestion, promptsFor: sig });
      })
      .catch((err: Error) => {
        if (err.name === "AbortError") return;
        update({ ...latest.current, promptsFor: sig }); /* keep the templates */
      })
      /* an aborted call must not end the loading state of the call that
         replaced it */
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });
    /* the first time and "Start over" go at once; an edit waits */
    const wait = cur.promptsFor && cur.promptsFor !== sig ? 1200 : 0;
    const timer = setTimeout(ask, wait);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [sig, redo, update]);

  return { loading, demand, redo: () => setRedo((n) => n + 1) };
}

/* ── Check and start ──────────────────────────────────────────────────── */

function BrandStep({
  p,
  update,
  headingRef,
  signedIn,
  onEdit,
  onNext,
}: {
  p: ScanPreview;
  update: (p: ScanPreview) => void;
  headingRef: HeadingRef;
  signedIn: boolean;
  onEdit: (step: "competitors" | "prompts") => void;
  onNext: () => void;
}) {
  const { loading } = useQuestions(p, update);
  const questions = selectedPrompts(p);
  /* SaaS-only (16 Dec): every scan is the person's own brand; the
     "A client / agency" choice is gone. */
  const scanFor: ScanFor = "own";
  const ready = p.brand.brandName.trim().length >= 2 && p.brand.nounPhrase.trim().length >= 3 && questions.length > 0 && !loading;
  /* "What you sell" is the person's own word for the category, so the
     category follows it. Before 9 Nov only nounPhrase changed and the
     report kept the guess from the website: a Service Zoom scan typed as
     "SEO agency in Temecula, California" was headed "field service
     management software". */
  const setBrand = (field: "brandName" | "nounPhrase", value: string) =>
    update({
      ...p,
      brand: { ...p.brand, [field]: value, ...(field === "nounPhrase" ? { category: value.trim().toLowerCase() } : {}) },
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) {
          update({ ...p, scanFor });
          onNext();
        }
      }}
    >
      <Title headingRef={headingRef} sub="We filled this in from your site. Change anything that's off, then start.">
        Is this right?
      </Title>

      <FindingNote p={p} />

      <div className="mt-8 flex flex-col gap-6">
        <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
          <div>
            <Label htmlFor="brand">Brand name</Label>
            <input id="brand" value={p.brand.brandName} maxLength={60} onChange={(e) => setBrand("brandName", e.target.value)} className={FIELD_INPUT} />
          </div>
          <div>
            <Label htmlFor="sell">What you sell</Label>
            <input id="sell" value={p.brand.nounPhrase} maxLength={60} onChange={(e) => setBrand("nounPhrase", e.target.value)} className={FIELD_INPUT} />
          </div>
        </div>

        <div>
          <p className="mb-2 text-body-15 font-[500] text-ink">Market</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Combobox
              id="country"
              label="Country"
              searchPlaceholder="Search countries"
              value={p.market.country}
              options={COUNTRIES.map((c) => ({
                value: c.code,
                label: c.name,
                badge: c.code === "global" ? "GL" : c.code.toUpperCase(),
              }))}
              onChange={(country) =>
                update({
                  ...p,
                  /* picking a country suggests its language; still editable */
                  market: { country, language: country === "global" ? p.market.language : countryOf(country).lang },
                })
              }
            />
            <Combobox
              id="language"
              label="Language"
              searchPlaceholder="Search languages"
              value={p.market.language}
              options={LANGUAGES.map((l) => ({
                value: l.code,
                label: l.name,
                hint: l.native !== l.name ? l.native : undefined,
              }))}
              onChange={(language) => update({ ...p, market: { ...p.market, language } })}
            />
          </div>
          <p className="mt-2 text-body-13 text-ink-muted">
            AI answers change by country and language. Global is fine if you sell everywhere.
            {p.frozen && " Locked to the last scan of this site, so results compare."}
          </p>
        </div>
      </div>

      <ul className="mt-6 overflow-hidden rounded-[16px] border border-white/[0.08]">
        <SetupRow
          label="Competitors"
          onEdit={() => onEdit("competitors")}
          value={
            p.competitors.length === 0 ? (
              "None yet. AI's answers will show who they are."
            ) : (
              <span className="flex flex-wrap gap-x-3 gap-y-1.5">
                {p.competitors.slice(0, 5).map((name) => (
                  <span key={name} className="inline-flex items-center gap-1.5">
                    {p.domains[name] ? <Favicon domain={p.domains[name]} size={16} /> : <Favicon domain={name} letter size={16} />}
                    {name}
                  </span>
                ))}
                {p.competitors.length > 5 && <span className="text-ink-muted">+{p.competitors.length - 5} more</span>}
              </span>
            )
          }
        />
        <SetupRow
          label="Questions we ask AI"
          onEdit={() => onEdit("prompts")}
          disabled={loading}
          editLabel={p.frozen ? "See all" : "Edit"}
          value={
            loading ? (
              <span role="status" className="flex items-center gap-2">
                <span aria-hidden className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-accent" />
                Writing them from real searches, about 30 seconds
              </span>
            ) : questions.length === 0 ? (
              "No questions yet. Add at least one."
            ) : (
              <>
                {questions.length} {questions.length === 1 ? "question" : "questions"}, like “{questions[0].text}”
              </>
            )
          }
        />
      </ul>

      <Nav
        backHref="/scan"
        backLabel="Wrong site"
        next={loading ? "Getting your questions ready…" : signedIn ? "Start" : "Continue"}
        disabled={!ready}
        note={signedIn ? "ChatGPT, Google AI Mode and Gemini answer every question for real. It takes a few minutes." : "Next: a free account, 10 seconds. No card."}
      />
    </form>
  );
}

/** One filled-in part of the setup, with its own way to change it. */
function SetupRow({ label, value, onEdit, editLabel = "Edit", disabled = false }: { label: string; value: React.ReactNode; onEdit: () => void; editLabel?: string; disabled?: boolean }) {
  return (
    <li className="flex items-center justify-between gap-4 border-t border-white/[0.06] px-4 py-3.5 first:border-t-0">
      <span className="min-w-0">
        <span className="block text-body-15 font-[500] text-ink">{label}</span>
        <span className="mt-1 block text-body-13 text-ink-secondary">{value}</span>
      </span>
      <button type="button" onClick={onEdit} disabled={disabled} aria-label={`${editLabel}: ${label}`} className="btn-ghost inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-[10px] px-4 text-body-13 font-[500]">
        {editLabel}
      </button>
    </li>
  );
}

/* The first real result, as one quiet line — the stage shows it in full
   on the Account step. */
function FindingNote({ p }: { p: ScanPreview }) {
  const f = p.finding;
  if (!f) return null;
  const pos = f.ranked.findIndex((r) => r.you) + 1;
  return (
    <p className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-accent/20 bg-accent/[0.06] px-3.5 py-3 text-body-13 text-ink-secondary">
      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
      <span>
        <span className="font-[500] text-ink">First result: </span>
        {f.named
          ? `AI named ${p.brand.brandName} #${pos} for “${f.question}”.`
          : `AI didn't name ${p.brand.brandName} for “${f.question}”.`}
      </span>
    </p>
  );
}

/* ── Competitors ─────────────────────────────────────────────────── */

/* Say where the list came from, so nobody mistakes a Google signal for an
   AI answer. */
function rivalsNote(p: ScanPreview): string {
  if (p.competitors.length === 0) return "Add the brands you compete with. We compare you with them in every answer.";
  if (p.rivalsFrom === "search") return "The brands people compare you with on Google. Edit anything that's off.";
  if (p.rivalsFrom === "both") return "From a live AI answer and what people compare you with on Google. Edit anything that's off.";
  return "Found in a live AI answer for your category. Edit anything that's off.";
}

function CompetitorsStep({
  p,
  update,
  headingRef,
  onNext,
}: {
  p: ScanPreview;
  update: (p: ScanPreview) => void;
  headingRef: HeadingRef;
  onNext: () => void;
}) {
  /* rows are edited as a local list (blank rows allowed while typing) and
     written back without blanks */
  const [rows, setRows] = useState(() =>
    p.competitors.map((name) => ({ name, domain: p.domains[name] ?? "" })),
  );
  const commit = (next: { name: string; domain: string }[]) => {
    setRows(next);
    const kept = next.filter((r) => r.name.trim().length >= 2);
    const domains: Record<string, string> = {};
    for (const r of kept) {
      const host = cleanHost(r.domain);
      if (host) domains[r.name.trim()] = host;
    }
    update({ ...p, competitors: kept.map((r) => r.name.trim()), domains: { ...p.domains, ...domains } });
  };
  const full = rows.length >= MAX_COMPETITORS;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onNext();
      }}
    >
      <Title headingRef={headingRef} sub={rivalsNote(p)}>
        Your competitors
      </Title>

      <ul className="mt-8 flex flex-col gap-4 sm:gap-2.5">
        {rows.map((r, i) => {
          const host = cleanHost(r.domain);
          return (
            <li key={i} className="grid grid-cols-[2.5rem_1fr_2.75rem] items-center gap-2 sm:grid-cols-[2.5rem_1fr_1fr_2.75rem]">
              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-white/[0.08] bg-white/[0.03]">
                {host ? <Favicon domain={host} size={22} /> : <Favicon domain={r.name || "?"} letter size={22} />}
              </span>
              <label className="sr-only" htmlFor={`comp-name-${i}`}>Competitor {i + 1} name</label>
              <input
                id={`comp-name-${i}`}
                value={r.name}
                maxLength={40}
                placeholder="Name"
                onChange={(e) => commit(rows.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                className={FIELD_INPUT}
              />
              <label className="sr-only" htmlFor={`comp-domain-${i}`}>Competitor {i + 1} website</label>
              <input
                id={`comp-domain-${i}`}
                value={r.domain}
                maxLength={80}
                placeholder="website.com"
                spellCheck={false}
                onChange={(e) => commit(rows.map((x, j) => (j === i ? { ...x, domain: e.target.value } : x)))}
                className={`${FIELD_INPUT} col-start-2 row-start-2 sm:col-start-3 sm:row-start-1`}
              />
              <button
                type="button"
                onClick={() => commit(rows.filter((_, j) => j !== i))}
                aria-label={`Remove ${r.name || `competitor ${i + 1}`}`}
                className="col-start-3 row-start-1 flex h-11 w-11 sm:col-start-4 cursor-pointer items-center justify-center rounded-[10px] border border-white/[0.08] text-ink-muted transition-colors hover:border-white/[0.16] hover:text-ink"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
                </svg>
              </button>
            </li>
          );
        })}
      </ul>

      {full ? (
        <p className="mt-3 text-body-13 text-ink-muted">Up to {MAX_COMPETITORS} competitors. Your report also counts every other brand the answers rank.</p>
      ) : (
        <button
          type="button"
          onClick={() => setRows([...rows, { name: "", domain: "" }])}
          className="btn-ghost mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[12px] px-4 text-body-15 font-[500]"
        >
          <span aria-hidden>+</span> Add competitor
        </button>
      )}

      <Nav next="Done" />
    </form>
  );
}

/* ── Questions ───────────────────────────────────────────────────── */

/* A question can run to two or three lines; the box grows to show all of it
   so nothing is hidden while editing. Enter never inserts a line break. */
function QuestionBox({
  id,
  value,
  readOnly,
  onChange,
  onEnter,
  boxRef,
}: {
  id: string;
  value: string;
  readOnly: boolean;
  onChange: (v: string) => void;
  onEnter: () => void;
  boxRef?: React.Ref<HTMLTextAreaElement>;
}) {
  const own = useRef<HTMLTextAreaElement | null>(null);
  useLayoutEffect(() => {
    const el = own.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = el.scrollHeight + 2 + "px";
  }, [value]);
  return (
    <textarea
      id={id}
      ref={(el) => {
        own.current = el;
        if (typeof boxRef === "function") boxRef(el);
        else if (boxRef) (boxRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = el;
      }}
      rows={1}
      value={value}
      maxLength={160}
      readOnly={readOnly}
      placeholder="Type a question a buyer would ask"
      onChange={(e) => onChange(e.target.value.replace(/\n/g, " "))}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          onEnter();
        }
      }}
      className={`${FIELD_INPUT} h-auto min-h-12 resize-none overflow-hidden py-3 leading-snug`}
    />
  );
}

/* Questions shown under their buyer topic (Discovery, Use case, ... then the
   person's own), numbered in that order. A set saved before topics existed
   has none, so it stays one plain list. */
function groupRows(rows: PromptItem[]): { topic: string | null; items: { q: PromptItem; i: number }[] }[] {
  if (!rows.some((q) => q.topic)) return [{ topic: null, items: rows.map((q, i) => ({ q, i })) }];
  const order: string[] = [...PROMPT_TOPICS, OWN_TOPIC];
  const groups = order.map((topic) => ({
    topic,
    items: rows.filter((q) => (q.topic && order.includes(q.topic) ? q.topic : OWN_TOPIC) === topic),
  }));
  let i = 0;
  return groups
    .filter((g) => g.items.length > 0)
    .map((g) => ({ topic: g.topic, items: g.items.map((q) => ({ q, i: i++ })) }));
}

function PromptsStep({
  p,
  update,
  headingRef,
  onNext,
}: {
  p: ScanPreview;
  update: (p: ScanPreview) => void;
  headingRef: HeadingRef;
  onNext: () => void;
}) {
  const { loading, demand, redo } = useQuestions(p, update);
  const lastRow = useRef<HTMLTextAreaElement>(null);
  const focusNew = useRef(false);

  /* after "Add question", put the cursor in the new row */
  useEffect(() => {
    if (focusNew.current) {
      focusNew.current = false;
      lastRow.current?.focus();
    }
  });

  const rows = p.prompts.filter((q) => q.on);
  const chosen = selectedPrompts(p).length;
  const cap = p.maxQuestions ?? MAX_PROMPTS;
  const full = rows.length >= cap;
  const locked = p.frozen;

  const setText = (slot: string, text: string) =>
    update({ ...p, prompts: p.prompts.map((x) => (x.slot === slot ? { ...x, text } : x)) });
  const remove = (slot: string) => update({ ...p, prompts: p.prompts.filter((x) => x.slot !== slot) });
  const addBlank = () => {
    if (full || locked) return;
    focusNew.current = true;
    update({ ...p, prompts: [...p.prompts, { text: "", slot: nextCustomSlot(p.prompts), on: true, topic: OWN_TOPIC }] });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (chosen > 0) onNext();
      }}
    >
      <Title headingRef={headingRef} sub="Written from your site, in your market. Edit, remove or add your own.">
        Questions AI will be asked
      </Title>

      <div className="mt-8" aria-busy={loading}>
        {loading ? (
          <div aria-label="Writing questions">
            <p role="status" className="mb-3 text-body-13 text-ink-secondary">
              Reading your site and what people really search, then picking the questions buyers ask most. About 30 seconds.
            </p>
            <ul className="flex flex-col gap-2.5">
              {[90, 75, 84, 68, 80, 72].map((w) => (
                <li key={w} className="flex h-11 items-center rounded-[12px] border border-white/[0.06] bg-white/[0.02] px-4">
                  <span className="shimmer block h-3 rounded-full bg-white/[0.06]" style={{ width: `${w}%` }} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {demand > 0 && (
              <p className="text-body-13 text-ink-muted">
                Picked from your site and {demand} real searches people type about this category.
              </p>
            )}
            {groupRows(rows).map((group) => (
              <div key={group.topic ?? "all"}>
                {group.topic && (
                  <p className="mb-2 flex items-center gap-2 text-[12px] font-[550] tracking-wide text-ink-muted uppercase">
                    {group.topic}
                    <span className="numeric font-[500] text-ink-faint">{group.items.length}</span>
                  </p>
                )}
                <ul className="flex flex-col gap-2.5">
                  {group.items.map(({ q, i }) => (
                    <li key={q.slot} className="grid grid-cols-[1fr_2.75rem] items-center gap-2">
                      <label className="sr-only" htmlFor={`q-${q.slot}`}>Question {i + 1}</label>
                      <QuestionBox
                        id={`q-${q.slot}`}
                        boxRef={i === rows.length - 1 ? lastRow : undefined}
                        value={q.text}
                        readOnly={locked}
                        onChange={(text) => setText(q.slot, text)}
                        onEnter={() => {
                          /* Enter adds the next question instead of leaving the step */
                          if (q.text.trim().length >= 8) addBlank();
                        }}
                      />
                      {locked ? (
                        <span />
                      ) : (
                        <button
                          type="button"
                          onClick={() => remove(q.slot)}
                          aria-label={`Remove question ${i + 1}`}
                          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] border border-white/[0.08] text-ink-muted transition-colors hover:border-white/[0.16] hover:text-ink"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
                          </svg>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {rows.length === 0 && (
              <p className="rounded-[12px] border border-dashed border-white/[0.12] px-4 py-4 text-body-15 text-ink-muted">
                No questions yet. Add one below.
              </p>
            )}
          </div>
        )}

        <div className={`mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 ${loading ? "hidden" : ""}`}>
          {locked ? (
            <p className="text-body-13 text-ink-muted">Locked to your last scan, so results compare.</p>
          ) : full ? (
            <p className="text-body-13 text-ink-muted">{cap < MAX_PROMPTS ? `Your plan has ${cap} questions left for this brand.` : `Up to ${cap} questions.`}</p>
          ) : (
            <button
              type="button"
              onClick={addBlank}
              disabled={loading}
              className="btn-ghost inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[12px] px-4 text-body-15 font-[500]"
            >
              <span aria-hidden>+</span> Add question
            </button>
          )}
          {!locked && !loading && (
            <button
              type="button"
              onClick={redo}
              className="min-h-11 cursor-pointer rounded-md text-body-13 font-[500] text-ink-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
            >
              Start over
            </button>
          )}
        </div>
      </div>

      <p className="mt-5 text-body-13 text-ink-muted">
        <span className="numeric font-[550] text-ink">{chosen}</span> of {cap} questions, plus one about{" "}
        {p.brand.brandName || "your brand"}, always included.
      </p>

      <Nav
        next="Done"
        disabled={chosen === 0 || loading}
      />
    </form>
  );
}

/* ── Scan ────────────────────────────────────────────────────────── */

function runStages(n: number) {
  return [
    { at: 0, label: `Asking ChatGPT, Google AI Mode and Gemini your ${n} questions` },
    { at: 18, label: "Reading every page AI cited" },
    { at: 30, label: "Comparing you with your competitors" },
    { at: 40, label: "Checking your site for AI crawlers" },
    { at: 50, label: "Building your dashboard" },
  ];
}

function RunStep({
  p,
  headingRef,
  onBack,
  onElapsed,
}: {
  p: ScanPreview;
  headingRef: HeadingRef;
  onBack: () => void;
  onElapsed: (s: number) => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<{ message: string; capped?: boolean; upgradeUrl?: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  /* answers ChatGPT has returned so far, from the background job */
  const [progress, setProgress] = useState<{ answered: number; total: number } | null>(null);
  const elapsed = useElapsed(!error);
  useEffect(() => onElapsed(elapsed), [elapsed, onElapsed]);
  /* The steps follow the answers, not the clock: "Asking AI" stays active
     until most answers are in (that is the slow part), then the rest move
     on while the scan is scored and saved. */
  const [mostlyInAt, setMostlyInAt] = useState<number | null>(null);
  const mostlyIn = progress !== null && progress.total > 0 && progress.answered >= Math.ceil(progress.total * 0.8);
  useEffect(() => {
    if (mostlyIn && mostlyInAt === null) setMostlyInAt(elapsed);
  }, [mostlyIn, mostlyInAt, elapsed]);
  const stageClock = mostlyInAt === null ? Math.min(elapsed, 17) : 18 + (elapsed - mostlyInAt) / 3;
  const setup = useRef(p);

  useEffect(() => {
    const s = setup.current;
    setError(null);
    setProgress(null);
    const ctrl = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let misses = 0;

    type Job = { id: string; status: "running" | "done" | "failed"; answered: number; total: number; error: string | null };
    /* The scan runs as a background job (lib/scan-jobs.ts): each check
       collects the ChatGPT answers that have landed, and the check that
       finds them all saves the report. */
    const follow = (job: Job) => {
      setProgress({ answered: job.answered, total: job.total });
      if (job.status === "done") {
        /* the report lives in the app: land on the dashboard */
        clearPreview(s.domain);
        router.push("/app");
        return;
      }
      if (job.status === "failed") {
        setError({ message: job.error || "The scan failed. Please try again." });
        return;
      }
      timer = setTimeout(() => {
        fetch(`/api/scan/status?id=${encodeURIComponent(job.id)}`, { signal: ctrl.signal, cache: "no-store" })
          .then(async (res) => {
            const body = await res.json().catch(() => ({}));
            if (!res.ok || !body.job) {
              /* a dropped check is retried; only a job missing three
                 checks in a row ends it */
              if (res.status === 404 && ++misses >= 3) setError({ message: "This scan was lost. Please run it again." });
              else follow(job);
              return;
            }
            misses = 0;
            follow(body.job as Job);
          })
          .catch((err: Error) => {
            if (err.name === "AbortError") return;
            follow(job);
          });
      }, 4000);
    };

    fetch("/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        domain: s.domain,
        setup: {
          brand: s.brand,
          competitors: s.competitors,
          scanFor: "own",
          market: s.market,
          /* the topic travels with each question: it is saved as the
             question's kind and groups the report */
          prompts: selectedPrompts(s).map(({ text, slot, topic }) => ({ text, slot, ...(topic ? { topic } : {}) })),
          domains: s.domains,
          brandQuestion: s.brandQuestion,
        },
      }),
      signal: ctrl.signal,
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (res.status === 401 && body.signIn) {
          const next = `/scan?d=${encodeURIComponent(s.domain)}&step=run`;
          window.location.href = `/auth/sign-up?next=${encodeURIComponent(next)}`;
          return;
        }
        if (!res.ok || !body.job) {
          /* 402: plan limit · 409: another brand's scan is still running */
          setError({
            message: body.error || "The scan failed. Please try again.",
            capped: res.status === 402 || res.status === 409,
            upgradeUrl: res.status === 402 && typeof body.upgradeUrl === "string" ? body.upgradeUrl : undefined,
          });
          return;
        }
        track("scan_start");
        follow(body.job as Job);
      })
      .catch((err: Error) => {
        if (err.name === "AbortError") return;
        setError({ message: "Network error — check your connection and try again." });
      });
    return () => {
      ctrl.abort();
      if (timer) clearTimeout(timer);
    };
  }, [attempt, router]);

  return (
    <section>
      <Title headingRef={headingRef} sub={error ? undefined : (<><span className="mr-2 inline-flex translate-y-[3px]"><AiLogoStack size={20} /></span>Usually 3–8 minutes: ChatGPT, Google AI Mode and Gemini answer every question. Keep this tab open — your dashboard opens by itself.</>)}>
        {error?.upgradeUrl ? "You've reached your plan's limit" : error ? "The scan didn't finish" : `Scanning ${p.brand.brandName}`}
      </Title>
      {error?.upgradeUrl ? (
        <LimitCard message={error.message} upgradeUrl={error.upgradeUrl} />
      ) : error ? (
        <div role="alert" className="mt-8 rounded-[16px] border border-white/[0.08] bg-white/[0.02] p-5">
          <p className="text-body-15 text-ink">{error.message}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {error.capped ? (
              <Link href="/app" className="btn-primary inline-flex min-h-11 items-center rounded-[12px] px-5 text-body-15 font-[500]">
                Open your dashboard
              </Link>
            ) : (
              <button type="button" onClick={() => setAttempt((a) => a + 1)} className="btn-primary inline-flex min-h-11 cursor-pointer items-center rounded-[12px] px-5 text-body-15 font-[500]">
                Try again
              </button>
            )}
            <button type="button" onClick={onBack} className="btn-ghost inline-flex min-h-11 cursor-pointer items-center rounded-[12px] px-5 text-body-15 font-[500]">
              Back
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 rounded-[16px] border border-white/[0.07] bg-white/[0.015] p-2">
          <div className="flex items-center justify-between px-3 pb-2 pt-2 text-body-13 text-ink-muted">
            <span className="truncate">
              {countryOf(p.market.country).name} · vs {p.competitors.slice(0, 3).join(", ") || "your category"}
            </span>
            <span className="numeric shrink-0" aria-live="polite">
              {progress && progress.total > 0 ? `${progress.answered} of ${progress.total} answers · ` : ""}
              {elapsed}s
            </span>
          </div>
          <Stages stages={runStages(questionCount(p))} elapsed={stageClock} />
        </div>
      )}
    </section>
  );
}
