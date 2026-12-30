import Reveal from "@/components/motion/Reveal";
import { AiLogoStack } from "@/components/app/AiLogo";

/* Who it is for, shown with the question their own buyer types (25 Dec).
   Replaces Outcomes, whose four cards said the same thing as the product
   cards below it. Example questions only: no customer or result is claimed. */
const FOR: { who: string; question: string; line: string }[] = [
  {
    who: "SaaS",
    question: "Best CRM for a 10-person sales team?",
    line: "Buyers build their shortlist in AI before they book a demo. See if you are on it.",
  },
  {
    who: "Web apps",
    question: "Which invoicing app is best for freelancers?",
    line: "People ask for an app that does one job well. See which ones AI hands them.",
  },
  {
    who: "B2B products",
    question: "Cheapest SOC 2 tool for a startup?",
    line: "AI compares you on price and features. Catch it when the facts are wrong.",
  },
  {
    who: "Online businesses",
    question: "Best online coding course for beginners?",
    line: "Stores, courses, marketplaces and services: see who AI sends your customers to.",
  },
];

/* Who opens it (founder, 31 Dec: name marketers and marketing teams next to
   the business types; agencies stay out). Each line is something the app does
   today. Team seats are not built, so nothing here promises them. */
const USERS: { who: string; line: string }[] = [
  { who: "Founders", line: "No SEO person? Start with the top fix. We draft it for you." },
  { who: "Marketers", line: "See who AI picks over you, and what changed after each fix." },
  { who: "Small marketing teams", line: "One list of what to write and fix, and a report link to share." },
];

export default function BuiltFor() {
  return (
    <section id="built-for" aria-labelledby="built-for-title" className="px-4 sm:px-6">
      <div className="rails px-5 py-24 sm:px-10 sm:py-32">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Who it&apos;s for</p>
          <h2 id="built-for-title" className="head-fade mt-3 pb-1 text-display-64">
            Made for businesses that sell online.
          </h2>
          <p className="mx-auto mt-4 max-w-[44ch] text-body-17 text-ink-secondary">
            Your next customer is asking AI what to choose. Prominelle works on the exact questions they ask.
          </p>
        </Reveal>

        <ul className="mt-14 grid gap-4 md:grid-cols-2">
          {FOR.map((f) => (
            <li key={f.who} className="h-full">
              <Reveal className="h-full">
                <div className="surface-premium flex h-full flex-col rounded-[22px] p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-title-24 text-ink">{f.who}</h3>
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
          <ul className="grid gap-8 border-t border-white/[0.07] pt-10 md:grid-cols-3 md:gap-6">
            {USERS.map((u) => (
              <li key={u.who}>
                <h3 className="text-title-20 text-ink">{u.who}</h3>
                <p className="mt-2 max-w-[34ch] text-body-15 text-ink-secondary">{u.line}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
