import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { SectionHeader, SpecRows } from "@/components/site/Section";
import { IconTile } from "@/components/site/SiteIcon";
import { RankFragment, SourcesFragment, FixFragment, ProveFragment } from "@/components/site/fragments";
import type { IconName } from "@/lib/site-data";

/* The platform in four rows — Track → Sources → Fix → Prove — each with its
   real product view beside it (Trakkr's [02] Platform rhythm, RadarKit's
   feature rows with spec facts). Rows alternate sides and lean in 3D. */
const ROWS: {
  icon: IconName;
  label: string;
  title: string;
  body: string;
  spec: [string, string][];
  href: string;
  cta: string;
  visual: React.ReactNode;
}[] = [
  {
    icon: "radar",
    label: "Visibility",
    title: "See who AI names, and where you rank.",
    body: "Every buying question, every answer, every brand it names. Your score sits next to your competitors', with the change since your last scan.",
    spec: [
      ["How we check", "The real ChatGPT app answers your buying questions, collected live"],
      ["You get", "Visibility score, rank vs competitors, trend over time"],
    ],
    href: "/product/visibility",
    cta: "Explore Visibility",
    visual: <RankFragment />,
  },
  {
    icon: "sources",
    label: "Sources",
    title: "Find the pages AI trusts in your category.",
    body: "AI builds answers from a short list of review sites, roundups and forums. See every page it cited, how often, and whether it mentions you.",
    spec: [
      ["How we check", "Every cited URL is saved, so you can open it yourself"],
      ["You get", "Cited pages ranked by weight, with gaps marked"],
    ],
    href: "/product/sources",
    cta: "Explore Sources",
    visual: <SourcesFragment limit={5} />,
  },
  {
    icon: "fix",
    label: "Fix",
    title: "Know exactly what to fix first.",
    body: "Your worklist is ranked by how often AI cites each page you're missing from, so the first fix is the one most likely to move you.",
    spec: [
      ["How it ranks", "Citation weight across your buying questions"],
      ["You get", "A ranked worklist with a playbook per page type"],
    ],
    href: "/product/fix",
    cta: "Explore Fix & Prove",
    visual: <FixFragment />,
  },
  {
    icon: "report",
    label: "Prove",
    title: "Prove the fix worked.",
    body: "Re-scan the same frozen questions after each fix and see the before and after, dated, so a client or a boss can check it.",
    spec: [
      ["How we compare", "Same questions, same method, dated re-scans"],
      ["You get", "Before/after record per fix"],
    ],
    href: "/product/fix",
    cta: "See how proof works",
    visual: <ProveFragment />,
  },
];

export default function Pillars() {
  return (
    <>
      <SectionHeader
        title="Track. Understand. Fix. Prove."
        aside="Most tools stop at a dashboard. Prominelle shows you why AI picks your competitors, what to change, and whether it worked."
      />
      <div className="mt-16 space-y-24 sm:mt-20 sm:space-y-32">
        {ROWS.map((r, k) => {
          const flip = k % 2 === 1;
          return (
            <div key={r.label} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <Reveal className={flip ? "lg:order-2" : ""}>
                <div className="flex items-center gap-3">
                  <IconTile name={r.icon} />
                  <span className="index-label">
                    <b>0{k + 1}</b> {r.label}
                  </span>
                </div>
                <h3 className="mt-5 max-w-[18ch] text-title-32 text-ink">{r.title}</h3>
                <p className="mt-4 max-w-[46ch] text-body-17 text-ink-secondary">{r.body}</p>
                <SpecRows rows={r.spec} />
                <Link href={r.href} className="group mt-6 inline-flex items-center gap-2 text-body-15 font-[500] text-ink hover:text-accent">
                  {r.cta}
                  <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
                </Link>
              </Reveal>
              <div className={`relative ${flip ? "lg:order-1" : ""}`}>
                <div aria-hidden className="pointer-events-none absolute inset-[8%] rounded-full bg-[rgb(214_227_255/0.065)] blur-[90px]" />
                <div className={`relative ${flip ? "lean-3d-r" : "lean-3d"}`}>{r.visual}</div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
