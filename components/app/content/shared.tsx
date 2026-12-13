import type { ContentPiece } from "@/lib/content/types";
import { StatusPill, type Tone } from "@/components/app/features/ui";

/* Reading styles for the article preview: calm, editorial, quotable. */
export const PROSE = [
  "text-[15px] leading-[1.75] text-ink-secondary",
  "[&_h2]:mt-9 [&_h2]:mb-3 [&_h2]:text-[21px] [&_h2]:leading-snug [&_h2]:font-[600] [&_h2]:tracking-[-0.01em] [&_h2]:text-ink",
  "[&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-[17px] [&_h3]:font-[600] [&_h3]:text-ink",
  "[&_h4]:mt-5 [&_h4]:mb-1.5 [&_h4]:text-[15px] [&_h4]:font-[600] [&_h4]:text-ink",
  "[&_p]:my-3 [&_strong]:font-[600] [&_strong]:text-ink",
  "[&_a]:text-accent [&_a]:underline [&_a]:decoration-accent/40 [&_a]:underline-offset-[3px] hover:[&_a]:decoration-accent",
  "[&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_li]:pl-1 [&_li::marker]:text-ink-faint",
  "[&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-spot/50 [&_blockquote]:pl-4 [&_blockquote]:text-ink",
  "[&_table]:my-5 [&_table]:w-full [&_table]:border-collapse [&_table]:text-[13px]",
  "[&_th]:border-b [&_th]:border-white/[0.12] [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-[550] [&_th]:text-ink",
  "[&_td]:border-b [&_td]:border-white/[0.06] [&_td]:px-3 [&_td]:py-2 [&_td]:align-top",
  "[&_code]:rounded [&_code]:bg-white/[0.06] [&_code]:px-1 [&_code]:text-[13px]",
  "[&_hr]:my-8 [&_hr]:border-white/[0.08]",
].join(" ");

/** Where a piece is, in words and tone. */
export function stageLabel(p: Pick<ContentPiece, "stage" | "status" | "settings">): { tone: Tone; label: string } {
  if (p.stage === "researching") return { tone: "neutral", label: "Researching" };
  if (p.stage === "sources") return { tone: "warn", label: "Pick sources" };
  if (p.stage === "outlining") return { tone: "neutral", label: "Planning" };
  if (p.stage === "outline") return { tone: "warn", label: "Outline ready" };
  if (p.stage === "writing") return { tone: "neutral", label: "Writing" };
  if (p.stage === "failed") return { tone: "bad", label: "Needs a retry" };
  if (p.status !== "published") return { tone: "warn", label: "Draft" };
  return p.settings.verifiedLiveAt ? { tone: "good", label: "Published" } : { tone: "warn", label: "Verify link" };
}

export function StagePill({ piece }: { piece: Pick<ContentPiece, "stage" | "status" | "settings"> }) {
  const s = stageLabel(piece);
  return <StatusPill tone={s.tone}>{s.label}</StatusPill>;
}

export function scoreWord(score: number): string {
  return score >= 85 ? "Strong" : score >= 70 ? "Good" : score >= 50 ? "Needs work" : "Weak";
}

/** A small ring for the AI-readiness score. */
export function ScoreRing({ score, size = 44 }: { score: number; size?: number }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  const tone = score >= 85 ? "var(--accent)" : score >= 70 ? "var(--spot)" : "rgb(255 255 255 / 0.45)";
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={`AI readiness ${score} of 100`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth={4} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={`${(c * Math.max(0, Math.min(100, score))) / 100} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dasharray 500ms ease" }}
        />
      </svg>
      <span className="numeric absolute text-[12px] font-[600] text-ink">{score}</span>
    </span>
  );
}
