import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { AiLogoStack } from "@/components/app/AiLogo";

/* Who it is for (founder, 31 Dec): three kinds of business, shown with the
   question their own buyer types, then the people who open the app. Marketing
   teams get the big panel (founder, 2 Jan 2027: make them sharp and strong). Each links to its own page (lib/audiences.ts). Example questions only:
   no customer or result is claimed. Agencies stay out. */
const FOR: { who: string; href: string; question: string; line: string }[] = [
  {
    who: "SaaS",
    href: "/for/saas",
    question: "Best CRM for a 10-person sales team?",
    line: "Buyers build their shortlist in AI before they start a trial. See if you are on it.",
  },
  {
    who: "Online businesses",
    href: "/for/online-businesses",
    question: "Best online coding course for beginners?",
    line: "Courses, marketplaces and services: see who AI sends your customers to.",
  },
  {
    who: "Online brands",
    href: "/for/online-brands",
    question: "White sneakers for standing all day?",
    line: "Shoppers describe a need and AI names a brand. See which ones it picks.",
  },
];

/* Each line is something the app does today. Team seats are not built, so
   nothing here promises them. */
const USERS: { who: string; href: string; line: string }[] = [
  { who: "Founders", href: "/for/founders", line: "No SEO person? Start with the top fix. We draft it for you." },
  { who: "SEO teams", href: "/for/seo-teams", line: "See the pages AI cites, and the lists that leave you out." },
];

/* What a marketer gets asked, and what the app answers with today. */
const MEETING: { q: string; a: string }[] = [
  { q: "Are we in the answer?", a: "How often AI names you, on the same questions every time." },
  { q: "Why them and not us?", a: "The pages AI used that name them and leave you out." },
  { q: "What do we do this week?", a: "One ranked list. Each fix starts with a draft." },
  { q: "Did it work?", a: "The same questions asked again, with dates. Even when nothing moved." },
];

export default function BuiltFor() {
  return (
    <section id="built-for" aria-labelledby="built-for-title" className="px-4 sm:px-6">
      <div className="rails border-t border-white/[0.06] px-5 py-24 sm:px-10 sm:py-32">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Who it&apos;s for</p>
          <h2 id="built-for-title" className="head-fade mt-3 pb-1 text-display-64">
            Made for SaaS, online businesses and brands.
          </h2>
          <p className="mx-auto mt-4 max-w-[44ch] text-body-17 text-ink-secondary">
            Your next customer is asking AI what to choose. Prominelle works on the exact questions they ask.
          </p>
        </Reveal>

        <ul className="mt-14 grid gap-4 lg:grid-cols-3">
          {FOR.map((f) => (
            <li key={f.who} className="h-full">
              <Reveal className="h-full">
                <div className="surface-premium relative flex h-full flex-col rounded-[22px] p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-title-24 text-ink">
                      <Link href={f.href} className="after:absolute after:inset-0 after:rounded-[22px]">{f.who}</Link>
                    </h3>
                    <AiLogoStack size={18} />
                  </div>
                  <p className="mt-2 max-w-[44ch] text-body-15 text-ink-secondary">{f.line}</p>
                  <div className="mt-auto flex justify-end pt-7">
                    <p className="rounded-2xl rounded-br-md bg-white/[0.07] px-4 py-3 text-body-15 text-ink">{f.question}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-[12px] text-ink-faint">Example buyer questions. Your scan writes the ones for your business.</p>

        <Reveal className="mt-14">
          <div className="surface-premium grid gap-10 rounded-[22px] p-6 sm:p-9 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
            <div className="flex flex-col items-start">
              <p className="text-body-15 text-ink-muted">Marketers and marketing teams</p>
              <h3 className="mt-3 max-w-[16ch] text-title-32 text-ink">Bring the answer to Monday&apos;s meeting.</h3>
              <p className="mt-4 max-w-[40ch] text-body-15 text-ink-secondary">
                A plan for this week, then proof of what changed. For the brand you grow, not for clients.
              </p>
              <Link href="/for/marketers" className="btn-ghost mt-7 inline-flex min-h-11 items-center gap-2 rounded-[10px] px-5 text-body-15 font-[500]">
                See it for marketing teams <span aria-hidden>→</span>
              </Link>
            </div>
            <dl className="divide-y divide-white/[0.07]">
              {MEETING.map((m) => (
                <div key={m.q} className="grid gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[13rem_1fr] sm:gap-6">
                  <dt className="text-body-17 font-[500] text-ink">{m.q}</dt>
                  <dd className="text-body-15 text-ink-secondary">{m.a}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ul className="mt-10 grid gap-8 md:grid-cols-2 md:gap-6">
            {USERS.map((u) => (
              <li key={u.who}>
                <h3 className="text-title-20 text-ink">
                  <Link href={u.href} className="underline-offset-4 hover:underline">
                    {u.who} <span aria-hidden className="text-ink-faint">→</span>
                  </Link>
                </h3>
                <p className="mt-2 max-w-[34ch] text-body-15 text-ink-secondary">{u.line}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
