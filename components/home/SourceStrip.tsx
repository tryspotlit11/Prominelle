import Marquee from "@/components/ui/Marquee";
import Favicon from "@/components/home/Favicon";
import type { LedgerStats } from "@/lib/store";

/* Real proof only: the domains our own scans found AI citing most. Shown
   with each site's own icon so it reads as recognition, not a list. Hidden
   until there's enough data to be worth showing. */
export default function SourceStrip({ stats }: { stats: LedgerStats | null }) {
  if (!stats || stats.topDomains.length < 6) return null;

  return (
    <section className="border-y border-white/[0.06] py-7">
      <p className="mb-5 text-center text-body-13 text-ink-muted">
        The sources AI cited most across every scan we&apos;ve run
      </p>
      <Marquee>
        {stats.topDomains.map((d) => (
          <span
            key={d.domain}
            className="mx-6 flex items-center gap-2.5 whitespace-nowrap"
          >
            <Favicon domain={d.domain} size={20} />
            <span className="text-body-15 font-[500] text-ink-secondary">
              {d.domain}
            </span>
            <span className="numeric text-body-13 text-ink-faint">
              {d.citationCount}×
            </span>
          </span>
        ))}
      </Marquee>
    </section>
  );
}
