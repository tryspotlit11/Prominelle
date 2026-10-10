import type { Metadata } from "next";
import Link from "next/link";
import { IconTile } from "@/components/site/SiteIcon";
import SiteIcon from "@/components/site/SiteIcon";
import { AnswerFragment } from "@/components/site/fragments";
import SearchTrigger from "@/components/docs/SearchTrigger";
import { DOCS, DOC_GROUPS, getDoc } from "@/lib/docs";
import { readingMinutes, SUPPORT_EMAIL } from "@/lib/docs/meta";
import { FACTS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Docs · Spotlit",
  description:
    "How to use Spotlit: run your first scan, read your visibility, find the pages AI trusts, and fix the gaps. Plain English, step by step.",
};

const GROUP_DESC: Record<string, string> = {
  start: "Set up your first brand and learn the few words we use.",
  visibility: "Where you stand in AI answers, and why.",
  improve: "What to fix first, and whether it worked.",
  manage: "Brands, weekly tracking and your account.",
  reference: "How answers are made, every term, quick answers.",
};

const START = ["quick-start", "core-concepts", "overview", "faq"];
const CAPABILITIES = ["overview", "prompts", "sources", "competitors", "fan-outs", "recommendations"];

/* Docs home, after Trakkr's: the product in plain English first, then a
   short "start here" path with honest reading times, then every guide
   grouped the way the app's own sidebar is. */
export default function DocsHome() {
  const caps = CAPABILITIES.map(getDoc).filter(Boolean) as NonNullable<ReturnType<typeof getDoc>>[];
  const start = START.map(getDoc).filter(Boolean) as NonNullable<ReturnType<typeof getDoc>>[];

  return (
    <main id="main" className="px-5 pb-24 pt-10 sm:px-10 lg:pt-14">
      <div className="mx-auto max-w-[64rem]">
        {/* hero */}
        <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
          <div>
            <p className="eyebrow">Documentation</p>
            <h1 className="mt-3 text-display-48 text-ink">Spotlit docs</h1>
            <p className="mt-4 max-w-[52ch] text-body-17 leading-[1.7] text-ink-secondary">
              Everything you need to see why AI recommends your competitors, and to change it.
              Start with the Quick start, then open a guide when you need it.
            </p>
            <div className="mt-7">
              <SearchTrigger />
            </div>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-body-13 text-ink-muted">
              <span>{FACTS.price}</span>
              <span aria-hidden>·</span>
              <span>A scan takes {FACTS.scanTime}</span>
              <span aria-hidden>·</span>
              <span>{FACTS.engineShort}</span>
            </p>
          </div>
          <div className="relative hidden lg:block">
            <div aria-hidden className="pointer-events-none absolute -inset-8 rounded-full bg-[rgb(214_227_255/0.05)] blur-[70px]" />
            <div className="lean-3d relative">
              <AnswerFragment />
            </div>
          </div>
        </section>

        {/* the product in plain English */}
        <section aria-labelledby="caps" className="mt-20">
          <h2 id="caps" className="text-title-24 text-ink">The product, in plain English</h2>
          <p className="mt-2 text-body-15 text-ink-muted">What each part of the app measures, and the job it does for you.</p>
          <div className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-3">
            {caps.map((d) => (
              <Link key={d.slug} href={`/docs/${d.slug}`} className="group bg-bg p-5 transition-colors hover:bg-[#101010] sm:p-6">
                <IconTile name={d.icon} size={34} />
                <p className="mt-4 flex items-center gap-1.5 text-body-17 font-[550] text-ink">
                  {d.title}
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-ink-faint transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink-muted" aria-hidden>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </p>
                <p className="mt-1.5 text-body-15 leading-[1.6] text-ink-secondary">{d.lead}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* start here */}
        <section aria-labelledby="start" className="mt-20">
          <h2 id="start" className="text-[11px] font-[550] uppercase tracking-[0.08em] text-ink-muted">Start here</h2>
          <ul className="mt-4 border-t border-white/[0.07]">
            {start.map((d) => (
              <li key={d.slug} className="border-b border-white/[0.07]">
                <Link href={`/docs/${d.slug}`} className="group flex items-center gap-4 py-4 transition-colors hover:bg-white/[0.02] sm:px-2">
                  <span className="min-w-0 flex-1">
                    <span className="block text-body-17 font-[500] text-ink">{d.title}</span>
                    <span className="mt-0.5 block text-body-15 text-ink-muted">{d.lead}</span>
                  </span>
                  <span className="numeric shrink-0 text-body-13 text-ink-faint">{readingMinutes(d.sections, d.lead)} min</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-ink-faint transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* every guide, grouped like the app */}
        <section aria-labelledby="all" className="mt-20">
          <h2 id="all" className="text-[11px] font-[550] uppercase tracking-[0.08em] text-ink-muted">All guides</h2>
          <div className="mt-2">
            {DOC_GROUPS.filter((g) => g.id !== "start").map((g) => {
              const items = DOCS.filter((d) => d.group === g.id);
              if (!items.length) return null;
              return (
                <div key={g.id} className="grid gap-4 border-t border-white/[0.07] py-8 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10">
                  <div>
                    <h3 className="text-title-20 text-ink">{g.label}</h3>
                    <p className="mt-1.5 text-body-15 text-ink-muted">{GROUP_DESC[g.id]}</p>
                  </div>
                  <ul className="flex flex-col">
                    {items.map((d) => (
                      <li key={d.slug}>
                        <Link href={`/docs/${d.slug}`} className="group flex gap-3.5 rounded-xl px-3 py-3 transition-colors hover:bg-white/[0.03]">
                          <SiteIcon name={d.icon} size={17} className="mt-1 shrink-0 text-accent" />
                          <span>
                            <span className="block text-body-17 font-[500] text-ink">{d.title}</span>
                            <span className="mt-0.5 block text-body-15 text-ink-muted">{d.lead}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* help */}
        <section aria-labelledby="help" className="mt-12 grid gap-3 sm:grid-cols-2">
          <h2 id="help" className="sr-only">More help</h2>
          <Link href="/blog" className="group rounded-2xl border border-white/[0.07] p-6 transition-colors hover:border-white/[0.14]">
            <SiteIcon name="guide" size={20} className="text-accent" />
            <p className="mt-4 text-body-17 font-[550] text-ink">Read the blog</p>
            <p className="mt-1 text-body-15 text-ink-muted">Plain explainers on how AI picks brands and what to do about it.</p>
          </Link>
          <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Question about Spotlit")}`} className="group rounded-2xl border border-white/[0.07] p-6 transition-colors hover:border-white/[0.14]">
            <SiteIcon name="agency" size={20} className="text-accent" />
            <p className="mt-4 text-body-17 font-[550] text-ink">Ask a person</p>
            <p className="mt-1 text-body-15 text-ink-muted">Email {SUPPORT_EMAIL}. A real person reads every message.</p>
          </a>
        </section>
      </div>
    </main>
  );
}
