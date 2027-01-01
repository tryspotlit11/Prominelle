"use client";

import Link from "next/link";
import { useId, useState } from "react";
import MoreList from "@/components/site/MoreList";

type Card = { slug: string; name: string; line: string; category: string };
type Group = { id: string; label: string; intro: string };

const cls = "group flex h-full min-h-[5.5rem] flex-col justify-center rounded-[16px] border border-white/[0.07] bg-white/[0.02] px-5 py-4 transition-colors hover:border-white/[0.16] hover:bg-white/[0.045]";
const grid = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3";

const One = ({ t }: { t: Card }) => (
  <Link href={`/tools/${t.slug}`} className={cls}>
    <span className="text-body-17 font-[500] text-ink group-hover:text-accent">{t.name}</span>
    <span className="mt-1 text-body-15 text-ink-secondary">{t.line}</span>
  </Link>
);

/* All tools on one page: type to find one, or jump to a group. Every link is
   in the HTML from the start. */
export default function ToolsHub({ tools, groups }: { tools: Card[]; groups: Group[] }) {
  const [q, setQ] = useState("");
  const id = useId();
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const label = new Map(groups.map((g) => [g.id, g.label.toLowerCase()]));
  const hits = words.length ? tools.filter((t) => words.every((w) => `${t.name} ${t.line} ${label.get(t.category)}`.toLowerCase().includes(w))) : [];
  return (
    <div className="text-left">
      <div className="mx-auto max-w-2xl">
        <label htmlFor={id} className="sr-only">Find a tool</label>
        <input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${tools.length} tools, like "keyword" or "title"`} className="min-h-14 w-full rounded-[14px] bg-white/[0.045] px-5 text-[17px] text-ink shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)] placeholder:text-ink-muted focus:shadow-[inset_0_0_0_1px_rgb(236_208_140/0.6),0_0_0_3px_rgb(236_208_140/0.1)] focus:outline-none" />
      </div>
      <p className="sr-only" aria-live="polite">{words.length ? `${hits.length} tools found` : ""}</p>

      {words.length > 0 && (
        <div className="mt-8">
          {hits.length ? (
            <ul className={grid}>{hits.map((t) => <li key={t.slug}><One t={t} /></li>)}</ul>
          ) : (
            <p className="text-center text-body-17 text-ink-secondary">No tool for that. Try a shorter word.</p>
          )}
        </div>
      )}

      <div className={words.length ? "hidden" : ""}>
        <nav aria-label="Kinds of tools" className="mt-6 flex flex-wrap justify-center gap-2">
          {groups.map((g) => (
            <a key={g.id} href={`#${g.id}`} className="inline-flex min-h-11 items-center rounded-full border border-white/[0.1] bg-white/[0.02] px-4 text-body-15 text-ink-secondary transition-colors hover:border-white/25 hover:text-ink">{g.label}</a>
          ))}
        </nav>
        {groups.map((g) => {
          const list = tools.filter((t) => t.category === g.id);
          return (
            <section key={g.id} id={g.id} className="scroll-mt-28 pt-16">
              <h2 className="text-title-32 text-ink">{g.label}</h2>
              <p className="mt-2 text-body-17 text-ink-secondary">{g.intro}</p>
              <div className="mt-6">
                <MoreList items={list.map((t) => <One key={t.slug} t={t} />)} first={9} noun="tools" className={grid} />
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
