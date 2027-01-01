import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/site/Section";
import { IconTile } from "@/components/site/SiteIcon";
import { ArrowIcon } from "@/components/marketing/icons";
import { AUDIENCES, type Audience } from "@/lib/audiences";

/* The pieces of a /for page. Same kit as the product pages; the order is
   different, because the reader asks "is this for me?" before "what does it
   do?": their questions → what they get → their week → fit → reading → FAQ. */

/* The buyer's question as a chat bubble, and what the answer tells you. */
export function QuestionCards({ data }: { data: Audience["questions"] }) {
  return (
    <>
      <SectionHeader align="center" title={data.title} sub={data.sub} />
      <ul className="mt-14 grid gap-4 md:grid-cols-2">
        {data.items.map((it) => (
          <li key={it.q} className="h-full">
            <Reveal className="surface-premium flex h-full flex-col rounded-[20px] p-6 sm:p-7">
              <p className="text-body-13 font-[500] text-ink-muted">{it.kind}</p>
              <p className="mt-4 self-end rounded-2xl rounded-br-md bg-white/[0.07] px-4 py-3 text-body-17 text-ink">{it.q}</p>
              <p className="mt-6 max-w-[42ch] text-body-15 text-ink-secondary">{it.learn}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </>
  );
}

export function WeekSteps({ data }: { data: Audience["week"] }) {
  return (
    <>
      <SectionHeader title={data.title} aside={data.sub} />
      <Reveal className="mt-14">
        <ol className="grid gap-px overflow-hidden rounded-[20px] border border-white/[0.07] bg-white/[0.06] md:grid-cols-3">
          {data.steps.map((s) => (
            <li key={s.title} className="bg-bg p-6 sm:p-7">
              <p className="text-body-13 font-[500] text-accent">{s.when}</p>
              <h3 className="mt-4 text-title-20 text-ink">{s.title}</h3>
              <p className="mt-2 text-body-15 text-ink-secondary">{s.text}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </>
  );
}

/* Who should use it, and who should not. The second list is what makes the
   first one believable, so it is never left out. */
export function FitLists({ name, data }: { name: string; data: Audience["fit"] }) {
  const cols = [
    { title: "A good fit if", items: data.yes, ok: true },
    { title: "Pick something else if", items: data.no, ok: false },
  ];
  return (
    <>
      <SectionHeader title="Is it for you?" aside={`Prominelle is made for people who look after their own brand. Here is where it fits ${name === "SaaS" ? "SaaS" : name.toLowerCase()}, and where it doesn't.`} />
      <div className="mt-14 grid gap-4 md:grid-cols-2">
        {cols.map((c) => (
          <Reveal key={c.title} className={`h-full rounded-[20px] p-6 sm:p-7 ${c.ok ? "surface-premium" : "border border-white/[0.07] bg-white/[0.02]"}`}>
            <h3 className="text-title-20 text-ink">{c.title}</h3>
            <ul className="mt-5 space-y-3.5">
              {c.items.map((t) => (
                <li key={t} className="flex gap-3 text-body-15 text-ink-secondary">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`mt-[3px] shrink-0 ${c.ok ? "text-accent" : "text-ink-faint"}`}>
                    {c.ok ? <path d="M20 6L9 17l-5-5" /> : <path d="M6 12h12" />}
                  </svg>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </>
  );
}

export function ReadNext({ items }: { items: Audience["read"] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-3">
      {items.map((l) => (
        <li key={l.href}>
          <Link
            href={l.href}
            className="group flex h-full flex-col justify-between gap-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-white/[0.16] hover:bg-white/[0.04]"
          >
            <span>
              <span className="block text-title-20 text-ink">{l.label}</span>
              <span className="mt-1.5 block text-body-15 text-ink-muted">{l.desc}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-body-13 font-[500] text-accent">
              Open <ArrowIcon size={12} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const ONE_LINE: Record<string, string> = {
  saas: "Get on the shortlist before the trial.",
  "online-businesses": "Courses, marketplaces, memberships and services.",
  "online-brands": "Your own products, sold online.",
  founders: "One fix at a time, already drafted.",
  marketers: "This week's plan, then proof of what changed.",
  "seo-teams": "Citations, source gaps and crawler access.",
};

/* All audiences as cards: the /for page, and the foot of each audience page. */
export function AudienceCards({ group, not }: { group?: Audience["group"]; not?: string }) {
  const list = AUDIENCES.filter((a) => (!group || a.group === group) && a.slug !== not);
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((a) => (
        <li key={a.slug}>
          <Link
            href={`/for/${a.slug}`}
            className="group flex h-full flex-col rounded-[20px] border border-white/[0.07] bg-white/[0.02] p-6 transition-colors duration-200 hover:border-white/[0.14] hover:bg-white/[0.04]"
          >
            <IconTile name={a.icon} />
            <span className="mt-5 text-title-20 text-ink">{a.name}</span>
            <span className="mt-1.5 text-body-15 text-ink-secondary">{ONE_LINE[a.slug]}</span>
            <span className="mt-6 inline-flex items-center gap-1.5 text-body-13 font-[500] text-accent">
              See how it fits <ArrowIcon size={12} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
