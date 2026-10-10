import type { ReactNode } from "react";
import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import Section, { SectionHeader, SpecRows, SampleTag } from "@/components/site/Section";
import { IconTile } from "@/components/site/SiteIcon";
import Faq, { type FaqItem } from "@/components/marketing/Faq";
import { ArrowIcon } from "@/components/marketing/icons";
import { CTA, PRODUCT_NAV, type IconName } from "@/lib/site-data";

/* The one layout the product pages (Visibility, Sources, Fix & Prove) and
   /agencies are built from — RadarKit's feature template + Peec's bento,
   in our dark kit (marketing/competitors/2026-10-01-website-teardown):
   hero + product → [01] three-beat H2 + bento of 4 → [02] alternating
   feature rows with spec rows → [03] cross-sell → [04] FAQ → closing band
   (PageShell). Every coded visual is the fictional demo brand, labelled. */

/* ── hero ──────────────────────────────────────────────────────── */

export function HeroActions() {
  return (
    <>
      <Link
        href={CTA.primaryHref}
        className="btn-primary group inline-flex items-center gap-2 rounded-full px-6 py-3 text-body-15 font-[500]"
      >
        {CTA.primary}
        <ArrowIcon className="transition-transform duration-200 group-hover:translate-x-0.5" />
      </Link>
      <Link href={CTA.secondaryHref} className="btn-ghost inline-flex items-center rounded-full px-6 py-3 text-body-15 font-[500]">
        {CTA.secondary}
      </Link>
    </>
  );
}

/* Two product windows side by side under the hero: the main one wide, the
   second offset and hidden on phones so the first screen stays short. */
export function HeroStage({ main, side, note }: { main: ReactNode; side?: ReactNode; note?: ReactNode }) {
  return (
    <div className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-10 bottom-0 rounded-[40px]"
        style={{ background: "radial-gradient(60% 55% at 50% 30%, rgb(214 227 255 / 0.05), transparent 75%)" }}
      />
      <div className={`relative grid items-start gap-5 ${side ? "md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : ""}`}>
        <div className="min-w-0">{main}</div>
        {side && <div className="hidden min-w-0 md:block md:pt-14">{side}</div>}
      </div>
      {note && <div className="relative mt-10 flex justify-center">{note}</div>}
    </div>
  );
}

/* ── [01] bento ────────────────────────────────────────────────── */

export type BentoItem = {
  title: string;
  line: string;
  /** small caption above the mini UI */
  caption: string;
  ui: ReactNode;
};

/* 2×2, wide/narrow alternating (RadarKit's Local Radar page). */
const SPANS = ["md:col-span-3", "md:col-span-2", "md:col-span-2", "md:col-span-3"];

export function Bento({ items }: { items: BentoItem[] }) {
  return (
    <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-5 sm:mt-16">
      {items.map((it, k) => (
        <Reveal key={it.title} className={`surface-premium flex flex-col rounded-[20px] p-6 sm:p-7 ${SPANS[k % 4]}`}>
          <h3 className="text-title-20 text-ink">{it.title}</h3>
          <p className="mt-1.5 max-w-[42ch] text-body-15 text-ink-secondary">{it.line}</p>
          <div className="mt-6 flex flex-1 flex-col rounded-2xl border border-white/[0.06] bg-black/25 p-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] font-[500] text-ink-muted">{it.caption}</span>
              <SampleTag className="shrink-0" />
            </div>
            <div className="flex flex-1 flex-col justify-center">{it.ui}</div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/* ── [02] feature rows ─────────────────────────────────────────── */

export type FeatureRowItem = {
  /** anchor target (e.g. the agencies loop links) */
  id?: string;
  tag: string;
  title: string;
  text: string;
  visual: ReactNode;
  spec: [string, ReactNode][];
};

export function FeatureRows({ rows }: { rows: FeatureRowItem[] }) {
  return (
    <div className="flex flex-col gap-24 sm:gap-32">
      {rows.map((r, k) => {
        const flip = k % 2 === 1;
        return (
          <div key={r.title} id={r.id} className="grid scroll-mt-28 items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal className={flip ? "lg:order-2" : ""}>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">[ {r.tag} ]</p>
              <h3 className="head-fade mt-4 max-w-[18ch] text-title-32">{r.title}</h3>
              <p className="mt-4 max-w-[44ch] text-body-17 text-ink-secondary">{r.text}</p>
              <SpecRows rows={r.spec} />
            </Reveal>
            <div className={`min-w-0 ${flip ? "lg:order-1" : ""}`}>
              <div className={flip ? "lean-3d-r" : "lean-3d"}>{r.visual}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── [03] cross-sell ───────────────────────────────────────────── */

type CrossLink = { label: string; href: string; desc: string; icon: IconName; badge?: string };

export function CrossSell({
  current,
  title = "One loop, three views.",
  extra = [],
}: {
  current?: string;
  title?: string;
  extra?: CrossLink[];
}) {
  const links: CrossLink[] = [
    ...PRODUCT_NAV.filter((p) => p.href !== current && p.href.startsWith("/product/")),
    ...extra,
  ];
  return (
    <Reveal className="surface-premium relative overflow-hidden rounded-[24px] p-6 sm:p-10">
      <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-12">
        <div>
          <h2 className="head-fade max-w-[16ch] text-title-32">{title}</h2>
          <p className="mt-3 max-w-[38ch] text-body-15 text-ink-secondary">
            Scan, fix, prove. Each part feeds the next, in one free account.
          </p>
        </div>
        <ul className={`grid gap-3 ${links.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="group flex h-full flex-col rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors duration-200 hover:border-white/[0.14] hover:bg-white/[0.04]"
              >
                <span className="flex items-center justify-between">
                  <IconTile name={l.icon} />
                  {l.badge && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-[500] text-accent">{l.badge}</span>}
                </span>
                <span className="mt-4 text-title-20 text-ink">{l.label}</span>
                <span className="mt-1 text-body-15 text-ink-secondary">{l.desc}</span>
                <span className="mt-4 inline-flex items-center gap-1.5 text-body-13 font-[500] text-accent">
                  Explore
                  <ArrowIcon size={12} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}

/* ── [04] FAQ ──────────────────────────────────────────────────── */

export function FaqBlock({ title = "Questions", items }: { title?: string; items: FaqItem[] }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,19rem)_1fr] lg:gap-20">
      <Reveal>
        <h2 className="head-fade text-display-48">{title}</h2>
        <p className="mt-5 max-w-[34ch] text-body-15 text-ink-secondary">
          Something else?{" "}
          <Link href="/contact" className="rounded text-accent transition-colors hover:text-accent-hover">
            Ask us directly
          </Link>
          .
        </p>
      </Reveal>
      <Reveal>
        <Faq items={items} schema />
      </Reveal>
    </div>
  );
}

/* ── the page body: sections [01]–[04] ─────────────────────────── */

export function ProductBody({
  beats,
  beatsSub,
  bento,
  rowsTitle,
  rows,
  current,
  faq,
}: {
  beats: ReactNode;
  beatsSub: string;
  bento: BentoItem[];
  rowsTitle: ReactNode;
  rows: FeatureRowItem[];
  current: string;
  faq: FaqItem[];
}) {
  return (
    <>
      <Section index="01" label="What you see" flush>
        <SectionHeader align="center" title={beats} sub={beatsSub} />
        <Bento items={bento} />
      </Section>
      <Section index="02" label="How it works">
        <SectionHeader title={rowsTitle} className="mb-16 sm:mb-24" />
        <FeatureRows rows={rows} />
      </Section>
      <Section index="03" label="Keep going">
        <CrossSell current={current} />
      </Section>
      <Section index="04" label="FAQ">
        <FaqBlock items={faq} />
      </Section>
    </>
  );
}
