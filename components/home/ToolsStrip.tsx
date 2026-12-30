import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/site/Section";
import SiteIcon from "@/components/site/SiteIcon";
import { CrawlerFragment } from "@/components/site/fragments";

/* Free tools as the low-commitment door (every competitor runs one). */
const TOOLS = [
  { href: "/tools/ai-crawler-check", t: "AI crawler check", d: "Can GPTBot, ClaudeBot and others reach your site?" },
  { href: "/tools/buyer-question-finder", t: "Buyer question finder", d: "Find what buyers may ask AI about a product like yours." },
  { href: "/tools/llms-txt", t: "llms.txt checker", d: "Check your llms.txt and draft a new one." },
  { href: "/tools/ai-visibility-cost-calculator", t: "Cost calculator", d: "Compare what AI visibility tools charge for your need." },
];

export default function ToolsStrip() {
  return (
    <div className="grid items-center gap-12 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
      <div>
        <SectionHeader title="Start with a free check." sub="Quick tools. No account, results in seconds." />
        <div className="mt-10 grid gap-2 sm:grid-cols-2">
          {TOOLS.map((tool, k) => (
            <Reveal key={tool.href} delay={k * 60}>
                <Link href={tool.href} className="group flex h-full flex-col rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition-colors hover:border-white/15 hover:bg-white/[0.04]">
                  <span className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-body-15 font-[500] text-ink">
                      <SiteIcon name="check" size={16} className="text-accent" />
                      {tool.t}
                    </span>
                    <span className="rounded-full bg-accent/15 px-1.5 py-px text-[10px] font-[550] text-accent">Free</span>
                  </span>
                  <span className="mt-2 text-body-13 text-ink-muted">{tool.d}</span>
                </Link>
            </Reveal>
          ))}
        </div>
        <Link href="/tools" className="group mt-6 inline-flex items-center gap-2 text-body-15 font-[500] text-ink hover:text-accent">
          All free tools <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      </div>
      <div className="relative">
        <div aria-hidden className="pointer-events-none absolute inset-[10%] rounded-full bg-[rgb(214_227_255/0.065)] blur-[90px]" />
        <div className="lean-3d relative">
          <CrawlerFragment />
        </div>
      </div>
    </div>
  );
}
