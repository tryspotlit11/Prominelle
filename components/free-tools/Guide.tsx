import type { ReactNode } from "react";
import { HAND_GUIDES } from "@/lib/free-tools/guides/hand";

/* Text blocks shared by every free-tool page. Server only: all of it is in
   the HTML, so search engines and AI apps can read it without scripts. */

export const P = ({ children }: { children: ReactNode }) => <p className="mt-4 text-body-17 leading-relaxed text-ink-secondary">{children}</p>;

export const Dots = ({ items }: { items: string[] }) => (
  <ul className="mt-5 grid gap-3">
    {items.map((l) => (
      <li key={l} className="flex gap-3 text-body-17 leading-relaxed text-ink-secondary">
        <span aria-hidden className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
        <span className="min-w-0">{l}</span>
      </li>
    ))}
  </ul>
);

export const H2 = ({ id, children }: { id: string; children: ReactNode }) => <h2 id={id} className="head-fade scroll-mt-28 text-title-32">{children}</h2>;

export const Cards = ({ items, numbered = false }: { items: [string, string][]; numbered?: boolean }) => (
  <ol className={`mt-8 grid gap-4 ${items.length === 4 ? "sm:grid-cols-2" : "md:grid-cols-3"}`}>
    {items.map(([h, b], i) => (
      <li key={h} className="surface-premium rounded-[20px] p-6">
        {numbered && <span className="numeric mb-5 flex h-8 w-8 items-center justify-center rounded-full bg-accent/[0.12] text-body-13 font-[550] text-accent">{i + 1}</span>}
        <h3 className="text-title-20 text-ink">{h}</h3>
        <p className="mt-2 text-body-17 leading-relaxed text-ink-secondary">{b}</p>
      </li>
    ))}
  </ol>
);

export const Words = ({ rows }: { rows: [string, string][] }) => (
  <dl className="mt-8 grid gap-x-10 sm:grid-cols-2">
    {rows.map(([k, v]) => (
      <div key={k} className="border-t border-white/[0.08] py-5">
        <dt className="text-body-17 font-[500] text-ink">{k}</dt>
        <dd className="mt-1 text-body-17 leading-relaxed text-ink-secondary">{v}</dd>
      </div>
    ))}
  </dl>
);

/** The same reading part for the older tools with a page of their own. */
export function HandGuide({ slug }: { slug: string }) {
  const g = HAND_GUIDES[slug];
  if (!g) return null;
  return (
    <div className="grid gap-20">
      <div className="max-w-3xl">
        <H2 id="what">{g.what.h}</H2>
        {g.what.p.map((p) => <P key={p}>{p}</P>)}
      </div>
      {g.read && (
        <div>
          <H2 id="results">What the results mean</H2>
          <Words rows={g.read} />
        </div>
      )}
      <div>
        <H2 id="when">When to use it</H2>
        <Cards items={g.uses} />
      </div>
      <div>
        <H2 id="improve">{g.improve.h}</H2>
        <Cards items={g.improve.items} numbered />
      </div>
      <section className="max-w-3xl">
        <h2 className="text-title-24 text-ink">Mistakes to avoid</h2>
        <Dots items={g.mistakes} />
      </section>
    </div>
  );
}

export const handFaq = (slug: string) => (HAND_GUIDES[slug]?.faq ?? []).map(([q, a]) => ({ q, a }));
