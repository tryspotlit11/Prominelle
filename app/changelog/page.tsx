import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Section from "@/components/site/Section";
import Reveal from "@/components/motion/Reveal";
import { CHANGELOG, changelogByDate, formatChangeDate, type ChangeTag } from "@/lib/changelog";
import { DateStamp, HeroActions } from "@/components/site/pages/trust/ui";

export const metadata: Metadata = {
  title: "Changelog — what Prominelle shipped, dated",
  description:
    "Every Prominelle release, newest first: new features, improvements and fixes, each dated. Only what exists in the product.",
};

const TAG_STYLE: Record<ChangeTag, string> = {
  New: "border-accent/30 bg-accent/10 text-accent",
  Improved: "border-white/[0.12] bg-white/[0.05] text-ink",
  Fixed: "border-[#7fd1a6]/25 bg-[#7fd1a6]/10 text-[#9fdcbc]",
};

export default function ChangelogPage() {
  const groups = changelogByDate();
  const first = CHANGELOG.reduce((min, e) => (e.date < min ? e.date : min), CHANGELOG[0].date);
  const counts = (["New", "Improved", "Fixed"] as ChangeTag[]).map((t) => ({
    tag: t,
    n: CHANGELOG.filter((e) => e.tag === t).length,
  }));

  return (
    <PageShell
      eyebrow="changelog"
      title="What we shipped, dated."
      subtitle="Every change that made it into the product, newest first. Plans and ideas don't go here."
      actions={<HeroActions />}
      wide
      closingTitle="See the latest version on your own site."
    >
      <Section index="01" label="Releases" note={`${CHANGELOG.length} changes since ${formatChangeDate(first)}`} flush>
        <Reveal className="mb-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-white/[0.06] pb-8">
          <DateStamp label="Latest" date={formatChangeDate(groups[0].date)} />
          <ul className="flex flex-wrap gap-2" aria-label="Changes by type">
            {counts.map((c) => (
              <li key={c.tag} className={`rounded-full border px-2.5 py-0.5 text-[12px] font-[500] ${TAG_STYLE[c.tag]}`}>
                {c.tag} <span className="numeric opacity-75">{c.n}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <ol className="relative">
          {groups.map((g, gi) => (
            <li key={g.date} className="relative grid gap-5 pb-14 last:pb-0 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10">
              {/* the time rail */}
              <span aria-hidden className="absolute bottom-0 left-[5px] top-3 hidden w-px bg-white/[0.07] md:block" />
              <div className="relative md:sticky md:top-28 md:self-start">
                <h2 className="flex items-center gap-3 md:pl-0">
                  <span
                    aria-hidden
                    className={`relative z-10 hidden h-[11px] w-[11px] shrink-0 rounded-full border md:block ${
                      gi === 0 ? "border-accent bg-accent shadow-[0_0_0_4px_rgb(255_255_255/0.15)]" : "border-white/25 bg-bg"
                    }`}
                  />
                  <time dateTime={g.date} className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-secondary">
                    {formatChangeDate(g.date)}
                  </time>
                </h2>
                {gi === 0 && <p className="mt-1.5 text-[12px] text-accent md:pl-[23px]">Latest</p>}
              </div>

              <Reveal>
                <ul className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.015]">
                  {g.entries.map((e) => (
                    <li key={e.title} className="grid gap-2 px-5 py-4 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-4 sm:px-6 sm:py-5">
                      <span className="sm:pt-0.5">
                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-[550] ${TAG_STYLE[e.tag]}`}>{e.tag}</span>
                      </span>
                      <div>
                        <h3 className="text-body-17 font-[500] text-ink">{e.title}</h3>
                        <p className="mt-1 text-body-15 text-ink-muted">{e.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="mt-16 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-5 text-body-13 text-ink-muted sm:px-6">
          <p>
            <span className="font-[500] text-ink-secondary">How this list is kept.</span> An entry goes here only once it is in the
            product&apos;s code. Dates come from our commit history and build notes. How answers are made is on the{" "}
            <Link href="/method" className="text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">
              method page
            </Link>
            .
          </p>
        </Reveal>
      </Section>
    </PageShell>
  );
}
