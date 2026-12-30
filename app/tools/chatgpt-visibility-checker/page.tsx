import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Section, { SectionHeader } from "@/components/site/Section";
import Faq, { type FaqItem } from "@/components/marketing/Faq";
import { BreadcrumbSchema } from "@/components/site/Breadcrumbs";
import ScanForm from "@/components/sections/ScanForm";
import { PRICING, getPlan } from "@/lib/plans";
import { shotFile } from "@/lib/guides/shots";
import InstantCheck from "@/components/shortlists/InstantCheck";
import { instantTopics } from "@/lib/shortlists/instant";

const FREE = getPlan("free");
const PATH = "/tools/chatgpt-visibility-checker";

export const metadata: Metadata = {
  title: "Free ChatGPT Visibility Checker: Does ChatGPT Name You?",
  description: `Enter your website to see if ChatGPT recommends you, who it names instead and which pages it reads. Up to ${FREE.questions} buyer questions in your first free scan. No card.`,
  alternates: { canonical: PATH },
};

const FREE_SCAN = [
  ["Buyer questions", `Up to ${FREE.questions}, written from your website. You can edit them before the scan.`],
  ["AI apps", "ChatGPT, Google AI Mode and Gemini"],
  ["Brands", "Whether you are named, and every competitor named on the same questions"],
  ["Sources", "The pages each answer cited, linked"],
  ["What you need", "A free account to run the scan. No card."],
  ["Not included", `Repeat checks. Weekly tracking is on Pro, $${PRICING.monthly} a month.`],
];

const EXAMPLE = shotFile("prominelle-who-gets-named", "", "");
const SOURCES = shotFile("prominelle-sources", "", "");

/* Other free ways to check. Facts read on each page, 30 December 2026. */
const OTHER_WAYS = [
  ["By hand", "Ask ten buyer questions in a new, logged-out chat and write down who is named. Best for a first feeling. It takes about 30 minutes."],
  ["HubSpot AEO Grader", "A free one-time report for ChatGPT, Perplexity and Gemini. Pick it if you want Perplexity in the first look."],
  ["This checker", `Up to ${FREE.questions} questions from your own website in three AI apps, with the full answers and their sources saved. Pick it if you want to see why.`],
];

const NEXT = [
  ["Named often", "Keep your pages up to date and check again each month."],
  ["Named sometimes", "Look at the pages ChatGPT cited for that question. Ask the ones that leave you out to add you."],
  ["Never named", "Start with one question. Publish a page that answers it clearly, then get listed on the pages ChatGPT already reads."],
  ["Named with wrong facts", "Correct your own site first, then the profiles and lists that repeat the mistake."],
];

/* The last two are buyer questions from our own tracking (Improve, 20 Dec). */
const QUESTIONS: FaqItem[] = [
  {
    q: "How do I check if ChatGPT recommends my business?",
    a: "Ask ChatGPT the questions a buyer would ask, without typing your brand name, and see if you are in the answer. Repeat each one in a new chat, because answers change. Prominelle does this for you across many questions at once.",
    link: { href: "/blog/check-if-chatgpt-recommends-your-saas", label: "How to do it by hand" },
  },
  {
    q: "Is the checker really free?",
    a: `Yes. Your first scan is free, with no card. You need a free account to run it. Repeat checks are on Pro, $${PRICING.monthly} a month.`,
    link: { href: "/pricing", label: "See pricing" },
  },
  {
    q: "Why does ChatGPT give a different answer each time?",
    a: "It writes a new answer for every chat and may read different pages. One scan is a snapshot. Look at how many questions name you, not at a single answer.",
  },
  {
    q: "Do the answers come from the ChatGPT app or the API?",
    a: "From the real ChatGPT app, asked as a new visitor. API answers can name different brands, so we do not use them for scans.",
    link: { href: "/method", label: "How we collect answers" },
  },
  {
    q: "What should an AI visibility checker for brand monitoring show you?",
    a: "Real answers, not estimates: who ChatGPT names, how often, and every page it read. Prominelle collects answers from the real ChatGPT app and links each source, so you can check it yourself.",
  },
  {
    q: "Which AI visibility checker suits an early-stage software founder?",
    a: `One you can try before paying and act on without an SEO team. Prominelle's first scan is free with no card. Pro is $${PRICING.monthly} a month and adds weekly tracking and drafted fixes.`,
  },
];

export default function ChatGPTVisibilityChecker() {
  return (
    <PageShell
      eyebrow="Does ChatGPT recommend you?"
      title="Free ChatGPT visibility checker"
      subtitle="Enter your website. See if ChatGPT recommends your business, which brands it names instead, and the pages it reads."
      actions={<div className="w-full max-w-[480px] text-left"><ScanForm inputId="domain-checker" /></div>}
      visual={
        <div className="rounded-[20px] bg-bg" id="sample">
        <div className="surface-premium rounded-[20px] p-7 sm:p-9">
          <p className="text-body-13 text-ink-muted">Real example · our own tracking · US · 15 to 26 December 2026</p>
          <p className="mt-5 text-title-20 text-ink">ChatGPT named us in</p>
          <p className="mt-2 text-5xl font-semibold text-ink">0 of 160 answers</p>
          <p className="mt-5 text-body-15 text-ink-secondary">We keep asking ChatGPT about AI visibility tools. It named Peec AI in 130 of those answers and OtterlyAI in 122. We are new, so we start at zero too.</p>
          <p className="mt-4 text-body-13 text-ink-muted">Some of the questions name Peec or Otterly, which lifts their counts. Answers vary from run to run.</p>
          <Link href="/research#prominelle-baseline" className="mt-5 inline-block text-body-15 font-medium text-accent">See our first baseline and the method →</Link>
        </div>
        </div>
      }
      closingTitle="See what ChatGPT says about your business."
      closingSub="Start with a free scan and explore the answers and sources."
      wide
    >
      <BreadcrumbSchema trail={[{ label: "Free tools", href: "/tools" }, { label: "ChatGPT visibility checker", href: PATH }]} />
      <Section id="instant" index="01" label="Instant look" className="scroll-mt-16">
        <SectionHeader title="Look up any software now." sub="Pick a category and type a product. You see real ChatGPT answers we already saved. No account and no wait." />
        <div className="mt-10"><InstantCheck topics={instantTopics()} /></div>
      </Section>
      <Section index="02" label="How it works">
        <SectionHeader title="From a buyer question to an answer you can check." />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            ["1. Enter your website", "Tell Prominelle about your business and confirm the questions buyers might ask."],
            ["2. Check the answers", "Prominelle checks real ChatGPT answers and shows the brands mentioned alongside their sources."],
            ["3. Find your next move", "Review the questions and cited pages to find opportunities to improve your visibility."],
          ].map(([title, description]) => (
            <div key={title} className="surface-premium rounded-[20px] p-6">
              <h3 className="text-title-20 text-ink">{title}</h3>
              <p className="mt-3 text-body-15 text-ink-secondary">{description}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section index="03" label="What is free">
        <SectionHeader title="What the free scan gives you." />
        <dl className="mt-10 max-w-3xl">
          {FREE_SCAN.map(([k, v]) => (
            <div key={k} className="grid gap-1 border-t border-white/[0.07] py-4 sm:grid-cols-[30%_1fr] sm:gap-6">
              <dt className="text-body-15 font-[500] text-ink">{k}</dt>
              <dd className="text-body-15 text-ink-secondary">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section index="04" label="What you see">
        <SectionHeader title="Who gets named, and why." sub="Every number opens the saved answer behind it. These screens use sample data for a fictional brand." />
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          {[
            [EXAMPLE, "Prominelle report showing which brands AI names for each buyer question", "Each question, and the brands named in the answer."],
            [SOURCES, "Prominelle sources report with cited pages and ranked gaps", "The pages behind the answers, and the ones that leave you out."],
          ].map(([img, alt, caption]) => {
            const i = img as typeof EXAMPLE;
            return (
              <figure key={i.src}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.src} width={i.w} height={i.h} alt={alt as string} loading="lazy" className="h-auto w-full rounded-2xl border border-white/[0.09]" />
                <figcaption className="mt-3 text-body-13 text-ink-muted">{caption as string}</figcaption>
              </figure>
            );
          })}
        </div>
        <h3 className="mt-14 text-title-24 text-ink">Other free ways to check</h3>
        <dl className="mt-5 max-w-3xl">
          {OTHER_WAYS.map(([k, v]) => (
            <div key={k} className="grid gap-1 border-t border-white/[0.07] py-4 sm:grid-cols-[30%_1fr] sm:gap-6">
              <dt className="text-body-15 font-[500] text-ink">{k}</dt>
              <dd className="text-body-15 text-ink-secondary">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section index="04" label="Reading the result">
        <SectionHeader
          title="A mention is not a citation."
          sub="A mention means ChatGPT names your brand in its answer. A citation means it links to a page as a source. You can have one without the other, so the scan shows both."
        />
        <h3 className="mt-14 text-title-24 text-ink">What to do next</h3>
        <dl className="mt-5 max-w-3xl">
          {NEXT.map(([k, v]) => (
            <div key={k} className="grid gap-1 border-t border-white/[0.07] py-4 sm:grid-cols-[30%_1fr] sm:gap-6">
              <dt className="text-body-15 font-[500] text-ink">{k}</dt>
              <dd className="text-body-15 text-ink-secondary">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-[64ch] text-body-15 text-ink-secondary">
          Read more about{" "}
          <Link href="/blog/mentions-vs-citations" className="text-accent underline underline-offset-4 hover:text-accent-hover">mentions and citations</Link>
          ,{" "}
          <Link href="/blog/get-on-the-pages-ai-cites" className="text-accent underline underline-offset-4 hover:text-accent-hover">how to get on the pages AI cites</Link>
          {" "}or{" "}
          <Link href="/blog/why-chatgpt-is-not-recommending-your-software" className="text-accent underline underline-offset-4 hover:text-accent-hover">why ChatGPT skips your software</Link>
          . To follow the same questions every week, use the{" "}
          <Link href="/chatgpt-rank-tracker" className="text-accent underline underline-offset-4 hover:text-accent-hover">ChatGPT rank tracker</Link>.
        </p>
      </Section>
      <Section index="05" label="Questions">
        <SectionHeader title="Before you check." />
        <div className="mt-10 max-w-3xl">
          <Faq items={QUESTIONS} schema />
        </div>
        <p className="mt-6 text-body-13 text-ink-muted">
          Last updated <time dateTime="2026-12-30">December 30, 2026</time>
        </p>
      </Section>
    </PageShell>
  );
}
