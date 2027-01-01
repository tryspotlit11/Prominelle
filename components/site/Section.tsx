import type { ReactNode } from "react";
import Reveal from "@/components/motion/Reveal";

/* One section frame for every marketing page (site kit, website v2).
   Blueprint rails on both sides of a ~1120px column, a hairline on top,
   and an indexed label — "[01] How it works / the five moments" — the
   precise-instrument rhythm Trakkr and Profound use. */
export default function Section({
  id,
  index,
  label,
  note,
  children,
  className = "",
  flush = false,
}: {
  id?: string;
  /** "01", "02"… */
  index?: string;
  label?: string;
  note?: string;
  children: ReactNode;
  className?: string;
  /** no top hairline (first section after a hero) */
  flush?: boolean;
}) {
  return (
    <section id={id} className={`relative px-4 sm:px-6 ${className}`}>
      <div className={`rails px-5 py-20 sm:px-10 sm:py-28 ${flush ? "" : "border-t border-white/[0.06]"}`}>
        {(index || label) && (
          <p className="index-label mb-8 flex flex-wrap items-baseline gap-x-2">
            {index && <b>[{index}]</b>}
            {label && <span>{label}</span>}
            {note && <span className="normal-case tracking-normal text-ink-faint">/ {note}</span>}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}

/* Heading block: title (head-fade), optional sub, optional right-side
   aside for split headers (Peec's eyebrow + split header pattern). */
export function SectionHeader({
  title,
  sub,
  aside,
  align = "left",
  as: Tag = "h2",
  className = "",
}: {
  title: ReactNode;
  sub?: ReactNode;
  aside?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  const centered = align === "center";
  if (aside) {
    return (
      <Reveal className={`grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end ${className}`}>
        <Tag className="head-fade max-w-[20ch] text-display-48">{title}</Tag>
        <div className="text-body-17 text-ink-secondary lg:pb-2">{aside}</div>
      </Reveal>
    );
  }
  return (
    <Reveal className={`${centered ? "mx-auto text-center" : ""} ${className}`}>
      <Tag className={`head-fade text-display-48 ${centered ? "mx-auto max-w-[20ch]" : "max-w-[22ch]"}`}>{title}</Tag>
      {sub && (
        <p className={`mt-5 max-w-[56ch] text-body-17 text-ink-secondary ${centered ? "mx-auto" : ""}`}>{sub}</p>
      )}
    </Reveal>
  );
}

/* RadarKit's "spec rows": two or three checkable facts under a feature. */
export function SpecRows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="mt-6 divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-white/[0.02]">
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 px-4 py-3 text-body-13">
          <dt className="text-ink-muted">{k}</dt>
          <dd className="text-ink-secondary">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* Says what a drawing is made of: a real scan, or an example situation. */
export function SampleTag({ className = "", example = false }: { className?: string; example?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.08] bg-black/30 px-2 py-0.5 text-[11px] text-ink-muted ${className}`}
    >
      <span className={`h-1 w-1 rounded-full ${example ? "bg-ink-faint" : "bg-[#4fd1a5]"}`} aria-hidden />
      {example ? "Example" : "Real scan · Jan 2027"}
    </span>
  );
}
