import type { ReactNode } from "react";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Favicon from "@/components/home/Favicon";
import Faq, { type FaqItem } from "@/components/marketing/Faq";
import ScanForm from "@/components/sections/ScanForm";
import { BreadcrumbSchema } from "@/components/site/Breadcrumbs";
import Section, { SectionHeader } from "@/components/site/Section";
import { GhostButton } from "@/components/site/pages/existing/kit";
import { Bar } from "@/components/research/Study";
import { EngineName, EngineTable, TopSites } from "@/components/research/EngineParts";
import { ENGINE_LABEL, ENGINE_STUDY as d, ENGINE_STUDY_PATH, TOOL, engineData, type EngineKey } from "@/lib/engine-study";
import { PLAN_PRICING, getPlan } from "@/lib/plans";
import { longDate } from "@/lib/shortlists";

/* One page per AI app we read, for people who search "Gemini visibility
   tracker" and the like. The words, the numbers and the FAQ are different on
   every page: all figures come from our own saved answers of that app
   (lib/engine-study.ts), plan facts from lib/plans.ts. */

const PRO = getPlan("pro");
const GROWTH = getPlan("growth");
const link = "text-accent underline underline-offset-4 hover:text-accent-hover";

/** Real counts from one app: who it named, what it linked to. */
export function EngineSnapshot({ k }: { k: EngineKey }) {
  const e = engineData(k);
  const tools = e.topTools.filter((t) => TOOL[t.name]).slice(0, 6);
  return (
    <div className="window text-left">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4 sm:px-7">
        <p className="text-body-15 font-[500] text-ink"><EngineName k={k} /></p>
        <p className="text-body-13 text-ink-muted">{e.answers} real answers about AI visibility tools</p>
      </div>
      <div className="grid gap-px bg-white/[0.07] md:grid-cols-2">
        <div className="bg-[#0e0e0e] p-5 sm:p-7">
          <h2 className="text-body-15 font-[500] text-ink">Who it named</h2>
          <ol className="mt-5 flex flex-col gap-3">
            {tools.map((t, i) => (
              <li key={t.name} className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] items-center gap-4">
                <span className="flex items-center gap-2.5 text-body-15 text-ink-secondary">
                  <Favicon domain={TOOL[t.name].domain} size={18} className="rounded-[4px]" /> {TOOL[t.name].label}
                </span>
                <Bar pct={t.pct} strong={i === 0} />
              </li>
            ))}
          </ol>
        </div>
        <div className="bg-[#0e0e0e] p-5 sm:p-7">
          <h2 className="text-body-15 font-[500] text-ink">Which sites it linked to</h2>
          <div className="mt-5"><TopSites k={k} n={6} /></div>
        </div>
      </div>
      <p className="border-t border-white/[0.07] px-5 py-3.5 text-body-13 text-ink-muted sm:px-7">
        Share of answers, {longDate(d.from)} to {longDate(d.to)}. <Link href={ENGINE_STUDY_PATH} className="underline decoration-white/25 underline-offset-4 hover:text-ink">See the study</Link>
      </p>
    </div>
  );
}

/** Links to the three app pages; the current one, if any, is left out. */
export function OtherTrackers({ current }: { current?: EngineKey }) {
  const all: { k: EngineKey; href: string; line: string }[] = [
    { k: "chatgpt", href: "/chatgpt-rank-tracker", line: "Goes to the websites of the tools it names." },
    { k: "google_ai_mode", href: "/google-ai-mode-visibility-tracker", line: "Leans on lists and forums." },
    { k: "gemini", href: "/gemini-visibility-tracker", line: "Reddit first, then long guides." },
  ];
  return (
    <ul className={`grid gap-px overflow-hidden rounded-[20px] border border-white/[0.07] bg-white/[0.06] ${current ? "sm:grid-cols-2" : "lg:grid-cols-3"}`}>
      {all.filter((x) => x.k !== current).map((x) => (
        <li key={x.k} className="bg-bg">
          <Link href={x.href} className="group flex h-full flex-col gap-2 p-6 transition-colors hover:bg-white/[0.02] sm:p-7">
            <span className="text-title-20 text-ink"><EngineName k={x.k} size={22} /></span>
            <span className="text-body-15 text-ink-secondary">{x.line}</span>
            <span className="mt-2 text-body-15 font-[500] text-accent">Open the {ENGINE_LABEL[x.k]} page <span aria-hidden>→</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function EngineTracker({
  k,
  path,
  title,
  subtitle,
  tracks,
  tracksTitle,
  what,
  steps,
  stepsTitle,
  stepsSub,
  faq,
}: {
  k: EngineKey;
  path: string;
  title: string;
  subtitle: string;
  tracksTitle: string;
  tracks: [title: string, body: string][];
  /** what this app is and how it differs, in the page's own words */
  what: { title: string; sub: string; points: [term: string, text: ReactNode][] };
  stepsTitle: string;
  stepsSub: string;
  steps: [title: string, body: ReactNode][];
  faq: FaqItem[];
}) {
  const name = ENGINE_LABEL[k];
  const id = k.replace(/_/g, "-");
  return (
    <PageShell
      eyebrow="First check free"
      title={title}
      subtitle={subtitle}
      actions={<div className="w-full max-w-[480px] text-left"><ScanForm inputId={`domain-${id}`} /></div>}
      visual={<EngineSnapshot k={k} />}
      wide
      closingTitle={`See if ${name} names you.`}
      closingId={`domain-${id}-end`}
    >
      <BreadcrumbSchema trail={[{ label: "Visibility", href: "/product/visibility" }, { label: title, href: path }]} />

      <Section index="01" label="What it tracks">
        <SectionHeader title={tracksTitle} />
        <ul className="mt-10 grid gap-px overflow-hidden rounded-[20px] border border-white/[0.07] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-4">
          {tracks.map(([t, b]) => (
            <li key={t} className="bg-bg p-6 sm:p-7">
              <h3 className="text-title-20 text-ink">{t}</h3>
              <p className="mt-2 text-body-15 text-ink-secondary">{b}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section index="02" label={`How ${name} works`}>
        <SectionHeader title={what.title} sub={what.sub} />
        <dl className="mt-10 max-w-3xl">
          {what.points.map(([t, v]) => (
            <div key={t} className="grid gap-1 border-t border-white/[0.07] py-4 sm:grid-cols-[34%_1fr] sm:gap-6">
              <dt className="text-body-15 font-[500] text-ink">{t}</dt>
              <dd className="text-body-15 text-ink-secondary">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section index="03" label="Our own data" note={`${d.answers} saved answers`}>
        <SectionHeader title={`${name} next to the other two.`} sub={`We asked all three apps the same ${d.questions} buyer questions. This is why one score for “AI” is not enough.`} />
        <div className="mt-10"><EngineTable own={k} /></div>
        <div className="mt-8"><GhostButton href={ENGINE_STUDY_PATH}>Read the study</GhostButton></div>
      </Section>

      <Section index="04" label="Improve">
        <SectionHeader title={stepsTitle} sub={stepsSub} />
        <ol className="mt-10 max-w-3xl">
          {steps.map(([t, b], i) => (
            <li key={t} className="grid grid-cols-[2.25rem_1fr] gap-4 border-t border-white/[0.07] py-5">
              <span className="numeric text-body-15 text-ink-muted">{i + 1}</span>
              <div>
                <h3 className="text-body-17 font-[500] text-ink">{t}</h3>
                <p className="mt-1.5 text-body-15 text-ink-secondary">{b}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section index="05" label="Plans">
        <SectionHeader
          title="One free check, then weekly or daily."
          sub={`Pro is $${PLAN_PRICING.pro.monthly} a month and checks ${PRO.questions} questions every week. Growth is $${PLAN_PRICING.growth.monthly} a month and checks ${GROWTH.questions} every day. Both include ChatGPT, Google AI Mode and Gemini at no extra cost.`}
        />
        <div className="mt-8"><GhostButton href="/pricing">See pricing</GhostButton></div>
      </Section>

      <Section index="06" label="The other apps">
        <SectionHeader title="Same questions, other answers." />
        <div className="mt-10"><OtherTrackers current={k} /></div>
      </Section>

      <Section index="07" label="Questions">
        <SectionHeader title={`${name}: common questions.`} />
        <div className="mt-10 max-w-3xl"><Faq items={faq} schema /></div>
        <p className="mt-8 max-w-[64ch] text-body-15 text-ink-secondary">
          Want to know how we collect answers? Read <Link href="/method" className={link}>our method</Link>.
        </p>
      </Section>
    </PageShell>
  );
}
