"use client";

import * as m from "motion/react-m";
import { ToolIconTile } from "@/components/resources/ToolIcon";
import type { ToolId } from "@/lib/tools";
import { CTA } from "@/lib/site-data";

type Step = {
  icon: ToolId | "scan";
  title: string;
  body: string;
  links: { label: string; href: string }[];
  highlight?: boolean;
};

/* The order that matters: access, then rules, then description, then the
   question none of the files can answer. The rail draws itself in once. */
const STEPS: Step[] = [
  {
    icon: "ai-crawler-check",
    title: "Check access",
    body: "Make sure AI crawlers can reach your pages at all.",
    links: [{ label: "AI crawler check", href: "/tools/ai-crawler-check" }],
  },
  {
    icon: "robots-txt",
    title: "Fix the rules",
    body: "Let back in any crawler your robots.txt shuts out.",
    links: [{ label: "robots.txt for AI", href: "/tools/robots-txt" }],
  },
  {
    icon: "llms-txt",
    title: "Describe your brand",
    body: "Publish a clean summary and structured data about who you are.",
    links: [
      { label: "llms.txt", href: "/tools/llms-txt" },
      { label: "Schema", href: "/tools/schema-generator" },
    ],
  },
  {
    icon: "scan",
    title: "See what AI says",
    body: "Ask your buyers' questions and see every page behind the answers.",
    links: [{ label: CTA.primary, href: CTA.primaryHref }],
    highlight: true,
  },
];

const EASE = [0.16, 1, 0.3, 1] as const;

export default function ToolPath() {
  return (
    <div className="relative">
      {/* the rail that joins the four steps (desktop) */}
      <div aria-hidden className="absolute left-[12.5%] right-[12.5%] top-[22px] hidden h-px bg-white/[0.07] md:block">
        <m.div
          className="h-full origin-left bg-gradient-to-r from-accent/70 via-accent/40 to-accent/80"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.4, ease: EASE }}
        />
      </div>

      <ol className="relative grid grid-cols-1 gap-3 md:grid-cols-4 md:gap-4">
        {STEPS.map((s, i) => (
          <m.li
            key={s.title}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, delay: 0.12 + i * 0.12, ease: EASE }}
            className="flex flex-col md:items-center md:text-center"
          >
            {/* on the rail (desktop) */}
            <div className="hidden flex-col items-center md:flex">
              <span className="relative rounded-[14px] bg-bg p-0.5">
                <ToolIconTile name={s.icon} />
              </span>
              <p className="numeric mt-4 text-body-13 font-[500] text-ink-muted">
                Step {i + 1}
              </p>
            </div>

            <div
              className={`flex flex-1 flex-col rounded-[18px] p-5 md:mt-4 md:w-full ${
                s.highlight
                  ? "surface-premium bg-accent/[0.05]"
                  : "border border-white/[0.07] bg-white/[0.02]"
              }`}
            >
              {/* inside the card (phones) */}
              <div className="mb-4 flex items-center gap-3 md:hidden">
                <ToolIconTile name={s.icon} size="sm" />
                <p className="numeric text-body-13 font-[500] text-ink-muted">Step {i + 1}</p>
              </div>
              <h3 className="text-title-20 text-ink">{s.title}</h3>
              <p className="mt-2 flex-1 text-body-15 text-ink-secondary">{s.body}</p>
              <div className="mt-4 flex flex-wrap gap-2 md:justify-center">
                {s.links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    className={`group inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-body-13 font-[500] transition-colors duration-200 ${
                      s.highlight
                        ? "btn-primary"
                        : "bg-white/[0.05] text-ink hover:bg-white/[0.09]"
                    }`}
                  >
                    {l.label}
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden>
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          </m.li>
        ))}
      </ol>
    </div>
  );
}
