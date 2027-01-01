import type { ReactNode } from "react";
import type { ToolId } from "@/lib/tools";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import Section, { SectionHeader } from "@/components/site/Section";
import { type FaqItem } from "@/components/marketing/Faq";
import { BreadcrumbSchema } from "@/components/site/Breadcrumbs";
import { HandGuide, handFaq } from "@/components/free-tools/Guide";
import OtherTools from "@/components/resources/OtherTools";
import { CodeSample, CrawlerSample } from "@/components/resources/ToolPreview";
import { FaqBlock, PrimaryButton } from "@/components/site/pages/existing/kit";

/* Shared template for every free tool (Trakkr's and RadarKit's free-tool
   pages, Otterly's "result → next step"). The tool itself is the hero
   object — the visitor came for it. Underneath: a labelled sample of what
   it hands back with the next step beside it, what it checks and why it
   matters (with its limits), an FAQ, and the other tools. The closing scan
   band answers the question no file can: does AI actually name you? */

export type ToolStep = { title: string; body: ReactNode };

export default function ToolPage({
  tool,
  eyebrow = "Free tool",
  title,
  lede,
  steps,
  whyTitle,
  why,
  honesty,
  copyStep,
  faq,
  cta,
  children,
}: {
  tool: ToolId;
  eyebrow?: string;
  title: ReactNode;
  lede: ReactNode;
  /** "What it checks": three short steps. */
  steps: ToolStep[];
  whyTitle: string;
  why: ReactNode;
  /** What the result does and doesn't prove. */
  honesty: ReactNode;
  /** Step two of "result → next step": what to do with the output. */
  copyStep: { title: string; body: ReactNode };
  faq: FaqItem[];
  /** Title and line for the closing scan band. */
  cta: { title: ReactNode; body: ReactNode };
  /** The ToolRunner. */
  children: ReactNode;
}) {
  const sample = tool === "ai-crawler-check" ? <CrawlerSample /> : <CodeSample id={tool} />;

  return (
    <PageShell
      eyebrow={eyebrow}
      title={title}
      subtitle={lede}
      actions={children}
      closingTitle={cta.title}
      closingSub={cta.body}
      closingId={`domain-${tool}`}
      wide
    >
      <BreadcrumbSchema trail={[{ label: "Free tools", href: "/tools" }, { label: typeof title === "string" ? title : "Tool", href: `/tools/${tool}` }]} />
      <Section index="01" label="What you get" note="sample result">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
          <div className="lean-3d mx-auto w-full max-w-[34rem]">{sample}</div>
          <div>
            <SectionHeader title="From result to next step." />
            <Reveal className="mt-10">
            <ol className="flex flex-col gap-4">
                <li className="flex gap-4">
                  <span className="numeric flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-body-13 font-[550] text-ink">
                    1
                  </span>
                  <div>
                    <h3 className="text-body-17 font-[500] text-ink">Run it on your domain</h3>
                    <p className="mt-1 text-body-15 text-ink-secondary">Type it in the box above. Results in seconds.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="numeric flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-body-13 font-[550] text-ink">
                    2
                  </span>
                  <div>
                    <h3 className="text-body-17 font-[500] text-ink">{copyStep.title}</h3>
                    <p className="mt-1 text-body-15 text-ink-secondary">{copyStep.body}</p>
                  </div>
                </li>
                <li className="surface-premium relative flex gap-4 overflow-hidden rounded-[18px] p-5">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0"
                    style={{ background: "radial-gradient(70% 80% at 0% 0%, rgb(214 227 255 / 0.07), transparent 70%)" }}
                  />
                  <span className="numeric relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-body-13 font-[550] text-accent-ink">
                    3
                  </span>
                  <div className="relative">
                    <h3 className="text-body-17 font-[500] text-ink">Track this every week</h3>
                    <p className="mt-1 text-body-15 text-ink-secondary">
                      First scan free, no card. It shows whether AI names you, with every page behind each answer.
                      Pro re-checks your site weekly.
                    </p>
                    <PrimaryButton className="mt-5" />
                  </div>
                </li>
            </ol>
            </Reveal>
          </div>
        </div>
      </Section>

      <Section index="02" label="How it works" note="and its limits">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <Reveal className="surface-premium rounded-[20px] p-6 sm:p-8">
            <h2 className="text-title-24 text-ink">What this checks</h2>
            <ol className="mt-7 flex flex-col divide-y divide-white/[0.06]">
              {steps.map((s, k) => (
                <li key={s.title} className="flex gap-4 py-5 first:pt-0 last:pb-0">
                  <span className="numeric flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/[0.12] text-body-13 font-[550] text-accent">
                    {k + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-body-17 font-[500] text-ink">{s.title}</h3>
                    <p className="mt-1 text-body-15 text-ink-secondary">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal delay={80} className="flex flex-col rounded-[20px] border border-white/[0.07] bg-white/[0.02] p-6 sm:p-8">
            <h2 className="text-title-24 text-ink">{whyTitle}</h2>
            <p className="mt-4 text-body-15 text-ink-secondary">{why}</p>

            <div className="mt-8 border-t border-white/[0.07] pt-6">
              <h3 className="flex items-center gap-2 text-body-15 font-[550] text-ink">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="text-ink-muted" aria-hidden>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5M12 7.5v.5" />
                </svg>
                What it doesn&apos;t tell you
              </h3>
              <p className="mt-2 text-body-15 text-ink-secondary">{honesty}</p>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section index="03" label="Good to know">
        <HandGuide slug={tool} />
      </Section>

      <Section index="04" label="Questions" note="about this tool">
        <FaqBlock id={`${tool}-faq`} title="Questions people ask" items={[...faq, ...handFaq(tool)]} schema />
      </Section>

      <Section index="05" label="More tools" note="free, no signup">
        <OtherTools current={tool} />
      </Section>
    </PageShell>
  );
}
