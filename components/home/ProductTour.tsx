import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import Shot, { ShotNote } from "@/components/site/Shot";
import StepBar from "@/components/home/StepBar";
import type { ShotName } from "@/lib/shots";

/* The product in four steps (homepage v4, 2 Jan 2027, after the Profound,
   Peec and Otterly study: marketing/competitors/2027-01-02-ui-ux-study).
   Every step has the same shape, so it is learned once: promise left, one
   short paragraph right, the real screen, then what is in it. Replaces the
   pinned story and the four drawn cards.

   Only what the app does today. Keep id="how-it-works": every "See how it
   works" button on the site points here. */

type Point = { title: string; text: string; href: string };
type Step = { id: string; label: string; title: string; text: string; shot: ShotName; href: string; cta: string; points: Point[] };

const STEPS: Step[] = [
  {
    id: "track",
    label: "Track",
    title: "See who AI recommends",
    text: "We ask ChatGPT, Google AI Mode and Gemini the questions your buyers ask. You see how often they name you, and who they name instead.",
    shot: "competitors",
    href: "/product/visibility",
    cta: "Explore Visibility",
    points: [
      { title: "Your questions", text: "Up to 25 per scan, written for you from your website. Change any of them.", href: "/product/visibility#questions" },
      { title: "Your competitors", text: "Rank, share of voice and position, side by side.", href: "/product/visibility#competitors" },
      { title: "How AI talks about you", text: "The praise and the complaints, in AI's own words.", href: "/product/visibility#sentiment" },
    ],
  },
  {
    id: "understand",
    label: "Understand",
    title: "Find out why",
    text: "Open any answer and read it in full. You see which brands it ranked, and every page it used to decide.",
    shot: "answer",
    href: "/product/sources",
    cta: "Explore Sources",
    points: [
      { title: "Every page AI read", text: "Your site, rival sites, lists, reviews and Reddit, sorted.", href: "/product/sources#pages" },
      { title: "The gaps", text: "Pages that name your rivals and leave you out.", href: "/product/sources#gaps" },
      { title: "AI searches", text: "What AI likely searches before it answers, and which ones you have no page for.", href: "/product/sources#searches" },
    ],
  },
  {
    id: "improve",
    label: "Improve",
    title: "Get the fix, already written",
    text: "Start at the top of one list. AI writes the page, the email or the reply. You check it and approve it.",
    shot: "improve",
    href: "/product/fix",
    cta: "Explore Improve",
    points: [
      { title: "Write pages", text: "Comparisons, guides and better versions of pages you have. Sent to your site as drafts.", href: "/product/content" },
      { title: "Get listed", text: "The pages AI trusts that skip you, with the email to send.", href: "/product/fix#get-listed" },
      { title: "Join conversations", text: "Reddit and LinkedIn threads AI reads, with a reply drafted.", href: "/product/fix#conversations" },
      { title: "Fix AI's mistakes", text: "What AI gets wrong about you, and how to correct it.", href: "/product/fix#mistakes" },
      { title: "Site check", text: "Can AI open and read your pages? See what to change.", href: "/product/fix#site-check" },
      { title: "Ask AI", text: "Ask what to do next. It knows your data and can start the work.", href: "/product/fix#ask-ai" },
    ],
  },
  {
    id: "prove",
    label: "Prove",
    title: "Check if it worked",
    text: "After a fix goes live, we ask the same questions again and compare the answers. If nothing changed, we say so.",
    shot: "card-trend",
    href: "/product/fix#results",
    cta: "See how results work",
    points: [
      { title: "Before and after", text: "The same questions, before and after each fix, with dates.", href: "/product/fix#results" },
      { title: "Weekly or daily checks", text: "Every week on Pro, every day on Growth. We email you what moved.", href: "/pricing" },
{ title: "Share the report", text: "Send one link. Anyone can open it, no login needed.", href: "/product/visibility#included" },
    ],
  },
];

export default function ProductTour() {
  return (
    <section id="how-it-works" aria-labelledby="tour-title" className="relative scroll-mt-8 px-4 sm:px-6">
      <div className="rails px-1 pb-24 pt-24 sm:px-10 sm:pb-32 sm:pt-32">
        <Reveal className="mx-auto max-w-2xl px-4 text-center">
          <p className="eyebrow">How it works</p>
          <h2 id="tour-title" className="head-fade mt-3 pb-1 text-display-64">
            Track. Understand. Improve. Prove.
          </h2>
          <p className="mx-auto mt-4 max-w-[52ch] text-body-17 text-ink-secondary">
            One simple loop, in one app. You always know what to do next.
          </p>
        </Reveal>

        <div className="mt-2">
          <StepBar steps={STEPS.map(({ id, label }) => ({ id, label }))} />
          {STEPS.map((s) => (
            <article key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-20 pt-20 first-of-type:pt-10 sm:pt-28 sm:first-of-type:pt-12">
              <Reveal className="grid gap-5 px-4 sm:px-0 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16">
                <h3 id={`${s.id}-title`} className="head-fade max-w-[14ch] pb-1 text-display-48">{s.title}</h3>
                <p className="max-w-[48ch] text-body-17 text-ink-secondary lg:pb-2">{s.text}</p>
              </Reveal>

              <Reveal className="mt-10">
                <Shot name={s.shot} fade={s.shot !== "card-trend"} />
              </Reveal>

              <ul className="mt-8 grid gap-x-10 gap-y-8 px-4 sm:grid-cols-2 sm:px-0 lg:grid-cols-3">
                {s.points.map((p) => (
                  <li key={p.title} className="border-t border-white/[0.08] pt-5">
                    <h4 className="text-title-20 text-ink">
                      <Link href={p.href} className="group">
                        {p.title}{" "}
                        <span aria-hidden className="inline-block text-ink-faint transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-ink">→</span>
                      </Link>
                    </h4>
                    <p className="mt-1.5 max-w-[38ch] text-body-15 text-ink-secondary">{p.text}</p>
                  </li>
                ))}
              </ul>

              <Link href={s.href} className="btn-ghost ml-4 mt-9 inline-flex min-h-11 items-center rounded-full px-5 text-body-15 font-[500] sm:ml-0">
                {s.cta}
              </Link>
            </article>
          ))}
        </div>
        <ShotNote className="mt-16 px-4 text-center" />
      </div>
    </section>
  );
}
