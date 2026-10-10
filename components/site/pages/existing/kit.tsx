import Link from "next/link";
import type { ReactNode } from "react";
import Reveal from "@/components/motion/Reveal";
import Faq, { type FaqItem } from "@/components/marketing/Faq";
import { CTA } from "@/lib/site-data";

/* Small building blocks shared by the upgraded existing pages (pricing,
   about, contact, tools, research). Server components only, so the pages
   stay static. Buttons follow the site kit: 44px tall, 10px radius. */

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`transition-transform duration-200 group-hover:translate-x-0.5 ${className}`}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function PrimaryButton({
  href = CTA.primaryHref,
  children = CTA.primary,
  className = "",
}: {
  href?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`btn-primary group inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-5 text-body-15 font-[500] ${className}`}
    >
      {children}
      <Arrow />
    </Link>
  );
}

export function GhostButton({
  href = CTA.secondaryHref,
  children = CTA.secondary,
  className = "",
}: {
  href?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`btn-ghost inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-5 text-body-15 font-[500] ${className}`}
    >
      {children}
    </Link>
  );
}

/* The two site-wide actions, in the one order they always appear. */
export function HeroActions() {
  return (
    <>
      <PrimaryButton />
      <GhostButton />
    </>
  );
}

/* A quiet text link with an arrow, for "read more" moments. */
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1.5 rounded text-body-15 font-[500] text-accent transition-colors hover:text-accent-hover"
    >
      {children}
      <Arrow />
    </Link>
  );
}

export function CheckMark({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent ${className}`}
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 6L9 17l-5-5" />
      </svg>
    </span>
  );
}

export function PlannedMark({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border border-dashed border-white/25 ${className}`}
    >
      <span className="h-1 w-1 rounded-full bg-white/40" />
    </span>
  );
}

/* Small rounded label: "Live", "Planned", "Free"… */
export function Chip({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: "accent" | "neutral" | "dashed";
  className?: string;
}) {
  const tones = {
    accent: "bg-accent/15 text-accent",
    neutral: "bg-white/[0.06] text-ink-secondary",
    dashed: "border border-dashed border-white/20 text-ink-secondary",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-[500] ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

/* FAQ block: split header on the left, accordion on the right. */
export function FaqBlock({
  id,
  title,
  sub,
  items,
  schema = false,
}: {
  id: string;
  title: ReactNode;
  sub?: ReactNode;
  items: FaqItem[];
  schema?: boolean;
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,19rem)_1fr] lg:gap-20">
      <Reveal>
        <h2 id={id} className="head-fade text-display-48">
          {title}
        </h2>
        {sub && <p className="mt-5 max-w-[34ch] text-body-15 text-ink-secondary">{sub}</p>}
      </Reveal>
      <Reveal delay={80}>
        <Faq items={items} schema={schema} />
      </Reveal>
    </div>
  );
}
