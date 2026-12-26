"use client";

import BrandLogo from "@/components/app/report/BrandLogo";
import { StatusPill, Tag, type Tone } from "@/components/app/features/ui";
import { TYPE_LABEL, VERDICT_LABEL, awaitingListing, isTalk, type Move } from "@/lib/moves/types";

/* Small pieces shared by This week and the move screen. */

export function TypeTag({ type }: { type: Move["type"] }) {
  return <Tag>{TYPE_LABEL[type]}</Tag>;
}

export function Rivals({ rivals, size = 18 }: { rivals: Move["evidence"]["rivals"]; size?: number }) {
  if (rivals.length === 0) return null;
  return (
    <span className="flex items-center" aria-label={`Named instead: ${rivals.map((r) => r.name).join(", ")}`}>
      {rivals.slice(0, 4).map((r, i) => (
        <span key={r.name} title={r.name} className={`rounded-[6px] ring-2 ring-[#121212] ${i ? "-ml-1.5" : ""}`}>
          <BrandLogo name={r.name} domain={r.domain} size={size} />
        </span>
      ))}
    </span>
  );
}

/** A fact move's verdict is about the fact, in its own words. */
export function verdictLabel(m: Move): string {
  if (!m.verdict) return "";
  if (m.type === "cited_page" && !m.bet) return "Not listed";
  return m.evidence.kind === "wrong_fact" && m.verdict === "not_yet" ? "Still wrong" : VERDICT_LABEL[m.verdict];
}

export function statusOf(m: Move): { tone: Tone; label: string } {
  if (m.status === "done" && m.verdict) {
    const tone: Tone = m.verdict === "worked" ? "good" : m.verdict === "coincided_drop" ? "bad" : "neutral";
    return { tone, label: verdictLabel(m) };
  }
  if (awaitingListing(m)) return { tone: "neutral", label: "Pitched" };
  if (m.status === "measuring") return { tone: "neutral", label: "Measuring" };
  if (m.status === "in_progress") return { tone: "neutral", label: "To do" };
  if (m.status === "dismissed") return { tone: "neutral", label: "Dismissed" };
  return { tone: "neutral", label: m.draft ? "Draft ready" : "Ready" };
}

export function MoveStatus({ m }: { m: Move }) {
  const s = statusOf(m);
  return <StatusPill tone={s.tone}>{s.label}</StatusPill>;
}

/** "Named in 1 of 6 → 3 of 5" for a receipt. */
export function BeforeAfter({ m }: { m: Move }) {
  if (m.evidence.kind === "wrong_fact") {
    const fact = m.result?.fact;
    return (
      <span className="text-body-13 text-ink-secondary">
        Wrong before
        <span className="mx-1.5 text-ink-muted">→</span>
        {fact ? <span className={fact === "right" ? "text-[#4fd1a5]" : "text-ink"}>{fact === "right" ? "right now" : "still wrong"}</span> : <span className="text-ink-muted">waiting for the next check</span>}
      </span>
    );
  }
  const before = m.result?.before ?? m.bet?.before;
  const after = m.result?.after;
  if (!before) return null;
  return (
    <span className="numeric text-body-13 text-ink-secondary">
      {before.named} of {before.runs} before
      <span className="mx-1.5 text-ink-muted">→</span>
      {after && after.runs > 0 ? (
        <span className={m.verdict === "worked" ? "text-[#4fd1a5]" : "text-ink"}>
          {after.named} of {after.runs} after
        </span>
      ) : (
        <span className="text-ink-muted">waiting for the next scan</span>
      )}
    </span>
  );
}

export function daysLeft(m: Move): number | null {
  if (!m.bet) return null;
  return Math.max(0, Math.ceil((Date.parse(m.bet.dueAt) - Date.now()) / 86_400_000));
}

/* ── 12 Dec: SaaS kinds, live check, stage ladder ── */

/** The move's kind in words: the SaaS kind when there is one, else the type. */
export function KindTag({ m }: { m: Move }) {
  const k = m.evidence.kind;
  const label = k === "wrong_fact" ? "Wrong fact" : k === "facts_page" ? "Pricing page" : k === "compare" ? "Comparison" : k === "alternatives" ? "Alternatives" : k === "cited_not_named" || k === "improve_page" ? "Your page" : k === "identity" ? "Identity" : k === "conversation" ? (m.evidence.page?.domain.endsWith("linkedin.com") ? "LinkedIn" : "Reddit") : TYPE_LABEL[m.type];
  return <Tag>{label}</Tag>;
}

const LIVE: Record<NonNullable<NonNullable<Move["check"]>["state"]>, { dot: string; text: string; label: string }> = {
  verified: { dot: "bg-[#4fd1a5]", text: "text-[#4fd1a5]", label: "Verified live" },
  live: { dot: "bg-[#e5b567]", text: "text-[#e5b567]", label: "Live, not verified" },
  not_live: { dot: "bg-white/30", text: "text-ink-muted", label: "Not live yet" },
};

/** The same three answers for a page on someone else's site. */
const LISTED = { verified: "They list you", live: "Can't read their page", not_live: "Not listed yet" } as const;

/** Trakkr-style live check: verified · live · not live yet. */
export function LiveBadge({ m }: { m: Pick<Move, "check" | "type" | "evidence"> }) {
  const check = m.check;
  if (!check) return <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-muted"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-white/25" />Not checked yet</span>;
  const state = check.state ?? (check.ok ? "verified" : "not_live");
  const s = LIVE[state];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12px] font-[500] ${s.text}`}>
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {isTalk(m) ? (state === "verified" ? "Your reply is there" : "You posted it") : m.type === "cited_page" ? LISTED[state] : s.label}
    </span>
  );
}

const STAGE_ORDER = ["missing", "named", "recommended", "cited"] as const;
const STAGE_WORD: Record<(typeof STAGE_ORDER)[number], string> = { missing: "Missing", named: "Named", recommended: "Top 3", cited: "Cited" };

/** Four steps, the reached ones lit: Missing → Named → Top 3 → Cited. */
export function StageTrack({ stage, before }: { stage: (typeof STAGE_ORDER)[number] | null; before?: (typeof STAGE_ORDER)[number] | null }) {
  const at = stage ? STAGE_ORDER.indexOf(stage) : -1;
  const was = before ? STAGE_ORDER.indexOf(before) : -1;
  return (
    <span className="flex items-center gap-1" aria-label={`${before ? `Was ${STAGE_WORD[before]}, now ` : ""}${stage ? STAGE_WORD[stage] : "no answer yet"}`}>
      {STAGE_ORDER.map((s, i) => (
        <span
          key={s}
          title={STAGE_WORD[s]}
          className={`h-1.5 w-6 rounded-full ${i === 0 ? (at === 0 ? "bg-danger/70" : at > 0 ? "bg-white/25" : "bg-white/[0.08]") : i <= at ? (i > was && was >= 0 ? "bg-[#4fd1a5]" : "bg-white/70") : "bg-white/[0.08]"}`}
        />
      ))}
      <span className={`ml-1.5 text-[12px] ${at > was && was >= 0 ? "text-[#4fd1a5]" : at === 0 ? "text-ink-secondary" : "text-ink"}`}>{stage ? STAGE_WORD[stage] : "—"}</span>
    </span>
  );
}
