import Link from "next/link";
import Favicon from "@/components/home/Favicon";
import type { LedgerStats } from "@/lib/store";

/* The honest version of a customer logo wall (Profound's hairline logo grid,
   Peec's "trusted by" band). We have no customers to show yet, so the wall
   shows something real instead: the sites ChatGPT cited most across our own
   scans, each with its own mark and the count. Every cell is live data from
   the scans table (lib/store getLedgerStats). Hidden until there's enough. */
export default function SourceWall({ stats }: { stats: LedgerStats | null }) {
  if (!stats || stats.platforms.length < 8) return null;
  /* full rows only: 8 or 12 cells */
  const cells = stats.platforms.slice(0, stats.platforms.length >= 12 ? 12 : 8);

  return (
    <section aria-labelledby="source-wall-title" className="px-4 sm:px-6">
      <div className="rails px-5 pb-6 pt-16 sm:px-10 sm:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="source-wall-title" className="text-body-15 font-[500] text-ink">
            Where AI looks before it recommends anyone
          </h2>
          <Link
            href="/method"
            className="group inline-flex items-center gap-1.5 text-body-13 text-ink-muted transition-colors hover:text-ink"
          >
            Live from real answers
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[16px] border border-white/[0.07] bg-white/[0.06] sm:grid-cols-3 lg:grid-cols-4">
          {cells.map((d, k) => (
            <li
              key={d.domain}
              className={`group flex items-center gap-2 bg-bg px-3 py-4 transition-colors duration-300 hover:bg-white/[0.025] sm:gap-3 sm:px-5 sm:py-5 ${
                k >= 8 ? "hidden sm:flex" : "flex"
              }`}
            >
              <Favicon
                domain={d.domain}
                size={22}
                className="opacity-80 grayscale transition-[filter,opacity] duration-300 group-hover:opacity-100 group-hover:grayscale-0"
              />
              <span className="min-w-0 flex-1 truncate text-body-13 font-[500] text-ink-secondary transition-colors group-hover:text-ink">
                {d.domain}
              </span>
              <span className="numeric hidden shrink-0 text-[12px] text-ink-faint sm:inline">{d.citationCount}×</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[12px] text-ink-faint">
          Third-party sites cited most often in real ChatGPT answers across our latest scans. Your scan shows the list for
          your own category.
        </p>
      </div>
    </section>
  );
}
