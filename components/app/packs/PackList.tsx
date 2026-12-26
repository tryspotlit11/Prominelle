import Link from "next/link";
import TrendLine from "./TrendLine";
import type { ContentPiece } from "@/lib/content/types";
import { CHANNELS, type Pack } from "@/lib/packs/types";

/* The content plan: the unnamed questions grouped, biggest gap first. */
export default function PackList({ packs, versions, pieces }: { packs: Pack[]; versions: { pack: string }[]; pieces: ContentPiece[] }) {
  const open = packs.filter((p) => p.unnamed > 0);
  if (!open.length) return null;
  const total = CHANNELS.length + 1;
  return (
    <section aria-labelledby="plan-title" className="flex flex-col gap-3">
      <div>
        <h2 id="plan-title" className="text-[15px] font-[550] text-ink">
          Your content plan
        </h2>
        <p className="text-body-13 text-ink-muted">The questions where AI doesn’t name you, grouped. Do them top to bottom.</p>
      </div>
      <ul className="overflow-hidden rounded-[18px] border border-white/[0.07] bg-white/[0.012]">
        {open.map((p, i) => {
          const keys = new Set(p.questions.map((q) => q.key));
          const made = versions.filter((v) => v.pack === p.id).length + (pieces.some((c) => c.promptKey && keys.has(c.promptKey)) ? 1 : 0);
          return (
            <li key={p.id} className="border-t border-white/[0.06] first:border-t-0">
              <Link href={`/app/content/pack/${p.id}`} className={`flex items-center gap-4 px-5 py-4 transition-colors hover:bg-white/[0.03] ${i === 0 ? "bg-white/[0.02]" : ""}`}>
                <div className="min-w-0 flex-1">
                  {i === 0 && <span className="mb-1.5 inline-block rounded-full bg-spot/15 px-2 py-px text-[11px] font-[550] text-spot">Start here</span>}
                  <p className="text-body-15 font-[500] text-ink">{p.title}</p>
                  <p className="mt-0.5 text-body-13 text-ink-muted">
                    Not named on {p.unnamed} of {p.questions.length} · {made} of {total} pieces ready
                  </p>
                </div>
                <span className="hidden sm:block">
                  <TrendLine trend={p.trend} />
                </span>
                <span className="text-ink-faint" aria-hidden>
                  →
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
