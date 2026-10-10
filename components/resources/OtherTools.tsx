import Link from "next/link";
import type { ToolId } from "@/lib/tools";
import Reveal from "@/components/motion/Reveal";
import { TOOLS } from "@/components/resources/tools";
import { ToolIconTile } from "@/components/resources/ToolIcon";
import { TextLink } from "@/components/site/pages/existing/kit";

/* The quiet row at the foot of each tool page: the other three tools, so a
   visitor who arrived from search for one file finds the rest of the set. */
export default function OtherTools({ current }: { current: ToolId }) {
  const others = TOOLS.filter((t) => t.id !== current);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="more-tools" className="head-fade text-title-32">
          More free tools
        </h2>
        <TextLink href="/tools">All free tools</TextLink>
      </div>

      <Reveal className="mt-8 grid gap-3 md:grid-cols-3">
        {others.map((t) => (
          <Link
            key={t.id}
            href={t.href}
            className="group flex h-full items-start gap-4 rounded-[18px] border border-white/[0.07] bg-white/[0.02] p-5 transition-colors duration-200 hover:border-white/[0.13] hover:bg-white/[0.035]"
          >
            <ToolIconTile name={t.id} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="text-body-15 font-[550] text-ink">{t.name}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-ink-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden>
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
              <span className="mt-1 block text-body-13 text-ink-secondary">{t.line}</span>
            </span>
          </Link>
        ))}
      </Reveal>
    </div>
  );
}
