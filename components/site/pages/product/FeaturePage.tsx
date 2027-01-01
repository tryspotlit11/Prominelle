import type { ReactNode } from "react";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import Section, { SectionHeader } from "@/components/site/Section";
import Shot, { ShotNote } from "@/components/site/Shot";
import { BreadcrumbSchema } from "@/components/site/Breadcrumbs";
import { CrossSell, FaqBlock, HeroActions } from "@/components/site/pages/product/ProductTemplate";
import type { FaqItem } from "@/components/marketing/Faq";
import type { ShotName } from "@/lib/shots";

/* One layout for every product page (2 Jan 2027, from the Profound, Peec and
   Otterly study: marketing/competitors/2027-01-02-ui-ux-study):

     hero + the real screen → jump links → "What is …?" in plain words with
     checkable facts → one card per feature, each with its own real picture →
     small things also included → next pages → FAQ.

   The "What is" block and the FAQ are written so a person, Google or an AI
   can lift one paragraph and it still makes sense on its own. */

export interface Feature {
  /** anchor, used by the jump links and the homepage */
  id: string;
  /** short name for the jump links */
  nav: string;
  title: string;
  text: string;
  /** up to three short facts */
  points?: string[];
  link?: { href: string; label: string };
  /** full = the whole row, wide screen under the words; half = two in a row */
  size: "full" | "half";
  /** left out when the app has no screen worth showing for it */
  shot?: ShotName;
}

export default function FeaturePage({
  path,
  name,
  title,
  subtitle,
  hero,
  what,
  featuresTitle,
  features,
  also,
  faq,
  closingTitle,
  children,
}: {
  path: string;
  name: string;
  title: string;
  subtitle: string;
  hero: ShotName;
  what: { title: string; text: string[]; facts: [string, string][] };
  featuresTitle: string;
  features: Feature[];
  also: [string, string][];
  faq: FaqItem[];
  closingTitle: string;
  children?: ReactNode;
}) {
  return (
    <PageShell
      eyebrow={name}
      title={title}
      subtitle={subtitle}
      actions={<HeroActions />}
      visual={
        <>
          <Shot name={hero} priority fade />
          <ShotNote className="mt-2 text-center" />
        </>
      }
      closingTitle={closingTitle}
      wide
    >
      <BreadcrumbSchema trail={[{ label: name, href: path }]} />

      <Section flush className="[&>.rails]:!pt-4">
        <nav aria-label="Features on this page">
          <ul className="flex flex-wrap justify-center gap-2">
            {features.map((f) => (
              <li key={f.id}>
                <a href={`#${f.id}`} className="inline-flex min-h-10 items-center rounded-full border border-white/[0.09] bg-white/[0.02] px-4 text-body-13 font-[500] text-ink-secondary transition-colors duration-200 hover:border-white/20 hover:text-ink">
                  {f.nav}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <Reveal className="mt-20 grid gap-10 sm:mt-28 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-20">
          <div>
            <h2 className="head-fade max-w-[18ch] pb-1 text-display-48">{what.title}</h2>
            <div className="mt-6 space-y-4">
              {what.text.map((t) => (
                <p key={t} className="max-w-[54ch] text-body-17 text-ink-secondary">{t}</p>
              ))}
            </div>
          </div>
          <dl className="self-start border-t border-white/[0.08]">
            {what.facts.map(([k, v]) => (
              <div key={k} className="grid gap-1 border-b border-white/[0.08] py-4 sm:grid-cols-[9.5rem_1fr] sm:gap-4">
                <dt className="text-body-15 text-ink-muted">{k}</dt>
                <dd className="text-body-15 text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Section>

      <Section>
        <SectionHeader align="center" title={featuresTitle} />
        <div className="mt-14 grid gap-4 lg:grid-cols-2">
          {features.map((f) => (f.size === "full" ? <FullCard key={f.id} f={f} /> : <HalfCard key={f.id} f={f} />))}
        </div>

        <Reveal className="mt-16">
          <h2 id="included" className="scroll-mt-28 text-title-24 text-ink">Also included</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {also.map(([t, x]) => (
              <li key={t} className="border-t border-white/[0.08] pt-4">
                <h3 className="text-body-17 font-[550] text-ink">{t}</h3>
                <p className="mt-1 max-w-[40ch] text-body-15 text-ink-secondary">{x}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </Section>

      {children}

      <Section>
        <CrossSell current={path} title="See the other parts." />
      </Section>
      <Section>
        <FaqBlock items={faq} />
      </Section>
    </PageShell>
  );
}

function Lead({ f }: { f: Feature }) {
  return (
    <>
      <h3 className="text-title-24 text-ink">{f.title}</h3>
      <p className="mt-2 max-w-[50ch] text-body-15 text-ink-secondary">{f.text}</p>
    </>
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((p) => (
        <li key={p} className="flex gap-2.5 text-body-15 text-ink-secondary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="mt-[3px] shrink-0 text-ink">
            <path d="M20 6L9 17l-5-5" />
          </svg>
          <span>{p}</span>
        </li>
      ))}
    </ul>
  );
}

function More({ link }: { link: NonNullable<Feature["link"]> }) {
  return (
    <Link href={link.href} className="group mt-3 inline-flex min-h-10 items-center gap-1.5 text-body-15 font-[500] text-ink">
      {link.label}
      <span aria-hidden className="text-ink-faint transition-transform duration-200 group-hover:translate-x-0.5">→</span>
    </Link>
  );
}

/* Words on top, the screen under them at its real size: beside the words it
   shrank until nobody could read it (first version, 2 Jan). */
function FullCard({ f }: { f: Feature }) {
  return (
    <Reveal className="lg:col-span-2">
      <article id={f.id} className="surface-premium scroll-mt-28 overflow-hidden rounded-[22px]">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
          <div>
            <Lead f={f} />
            {f.link && <More link={f.link} />}
          </div>
          {f.points && <Points items={f.points} />}
        </div>
        {f.shot && (
          <div className="px-4 sm:px-8">
            <div className="shot-fade overflow-hidden rounded-t-[16px] border border-b-0 border-white/[0.08] sm:max-h-[480px]">
              <Shot name={f.shot} look="card" sizes="(min-width: 1200px) 1020px, 100vw" className="!rounded-none !border-0" />
            </div>
          </div>
        )}
      </article>
    </Reveal>
  );
}

/* The picture runs out of the card's floor, so two cards in a row always end
   on the same line whatever their screens show. */
function HalfCard({ f }: { f: Feature }) {
  return (
    <Reveal className="h-full">
      <article id={f.id} className="surface-premium flex h-full scroll-mt-28 flex-col overflow-hidden rounded-[22px]">
        <div className={`p-6 sm:p-8 ${f.shot ? "!pb-0" : ""}`}>
          <Lead f={f} />
          {f.points && <div className="mt-5"><Points items={f.points} /></div>}
          {f.link && <More link={f.link} />}
        </div>
        {f.shot && (
          <div className="mt-7 flex flex-1 items-end justify-center px-4 sm:px-8">
            <div className="shot-fade h-[380px] w-full max-w-[430px] overflow-hidden rounded-t-[16px] border border-b-0 border-white/[0.08] sm:h-[420px]">
              <Shot name={f.shot} compact look="card" className="!rounded-none !border-0" />
            </div>
          </div>
        )}
      </article>
    </Reveal>
  );
}
