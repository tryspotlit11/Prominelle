import Marquee from "@/components/ui/Marquee";
import type { LedgerStats } from "@/lib/store";

/* The old version of this band scrolled 20 hardcoded brand names (Notion,
   Figma, Stripe…) under a "brands scanned" counter — implied social proof
   from companies that were never customers. This scrolls the domains our
   own scans actually found citations on, which is both true and a
   three-second explanation of what the product measures. */
export default function Ledger({ stats }: { stats: LedgerStats | null }) {
  if (!stats || stats.topDomains.length < 6) return null;

  return (
    <section className="plate border-y border-hairline py-5">
      <p className="label-mono mb-4 text-center text-ink-faint">
        most-cited sources across every scan we&apos;ve run
      </p>
      <Marquee>
        {stats.topDomains.map((d) => (
          <span
            key={d.domain}
            className="mx-5 flex items-center gap-2 whitespace-nowrap"
          >
            <span className="text-body-15 font-[510] text-ink-secondary">
              {d.domain}
            </span>
            <span className="label-mono numeric text-ink-faint">
              {d.citationCount}&times;
            </span>
          </span>
        ))}
      </Marquee>
    </section>
  );
}
