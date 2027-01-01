import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import ClosingBand from "@/components/site/ClosingBand";
import { COVER_SHOTS } from "@/components/blog/Cover";
import PostCard, { PostMeta } from "@/components/blog/PostCard";
import BlogArchive from "@/components/blog/BlogArchive";
import { GUIDES, getGuide } from "@/lib/guides";
import { guideHref, readingMinutes } from "@/lib/docs/meta";
import type { Guide } from "@/lib/docs/types";

export const metadata: Metadata = {
  title: "AI Visibility Blog: Guides, Research and Tool Comparisons",
  description:
    "Simple guides and our own research on how ChatGPT, Gemini and Google AI Mode pick brands. Learn how to get named, how to measure it and which tool fits.",
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } },
};

/* One big story, a short "Start here" list for new readers, then everything
   else behind a search box and four plain topics. Change the two lists below
   to choose what readers see first. */
const LEAD = "how-to-show-up-in-google-ai-mode";
const START = ["what-is-geo", "how-ai-picks-brands", "check-if-chatgpt-recommends-your-saas", "get-on-the-pages-ai-cites", "how-often-to-check-ai-visibility"];

const TOPIC: Record<Guide["category"], string> = {
  Explainer: "Learn the basics",
  "How-to": "Get named by AI",
  Research: "Research",
  Comparison: "Choose a tool",
  Alternatives: "Choose a tool",
  "Buyer's guide": "Choose a tool",
};
const TOPICS = ["Learn the basics", "Get named by AI", "Research", "Choose a tool"];

export default function BlogPage() {
  const lead = getGuide(LEAD) ?? GUIDES[0];
  const start = START.map((s) => getGuide(s)).filter((g): g is Guide => Boolean(g));
  const image = COVER_SHOTS[lead.slug]?.image;

  return (
    <>
      <Navbar />
      <main id="main">
        <header className="relative px-5 pt-32 sm:px-6 sm:pt-40">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
            style={{ background: "radial-gradient(55% 60% at 50% 0%, rgb(214 227 255 / 0.06), transparent 72%)" }}
          />
          <div className="relative mx-auto max-w-[1120px]">
            <h1 className="head-fade text-display-64">Blog</h1>
            <p className="mt-4 max-w-[54ch] text-body-17 text-ink-secondary">
              How ChatGPT, Gemini and Google AI Mode choose brands, and what you can do about it. In plain words, with sources.
            </p>
          </div>
        </header>

        <div className="px-5 pt-12 sm:px-6 sm:pt-16">
          <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-16">
            <Link href={guideHref(lead)} className="group block">
              {image && (
                <span className="flex aspect-[16/9] items-center justify-center overflow-hidden rounded-[20px] border border-white/[0.08] bg-[radial-gradient(90%_120%_at_0%_0%,rgb(214_227_255/0.1),transparent_60%),#0f1113] p-5 transition-colors duration-300 group-hover:border-white/[0.18] sm:p-9">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/images/guides/${image}.webp`} alt="" className="max-h-full max-w-full rounded-lg border border-white/[0.12] object-contain" />
                </span>
              )}
              <span className="mt-6 block"><PostMeta post={lead} /></span>
              <h2 className="mt-3 text-balance text-title-32 text-ink">{lead.title}</h2>
              <p className="mt-3 line-clamp-3 max-w-[62ch] text-body-17 text-ink-secondary">{lead.excerpt}</p>
            </Link>

            <section aria-labelledby="start">
              <h2 id="start" className="text-title-20 text-ink">New here? Start with these</h2>
              <ol className="mt-4">
                {start.map((g, i) => (
                  <li key={g.slug} className="border-t border-white/[0.08]">
                    <Link href={guideHref(g)} className="group grid grid-cols-[1.75rem_1fr] py-4">
                      <span className="numeric pt-0.5 text-body-13 text-ink-muted">{i + 1}</span>
                      <span>
                        <span className="block text-body-17 font-[500] leading-snug text-ink underline-offset-4 group-hover:underline">{g.title}</span>
                        <span className="mt-1.5 block text-body-13 text-ink-muted">{readingMinutes(g.sections, g.excerpt)} min read</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>

        <section aria-labelledby="all" className="px-5 pb-20 pt-20 sm:px-6 sm:pb-28 sm:pt-28">
          <div className="mx-auto max-w-[1120px]">
            <h2 id="all" className="text-title-32 text-ink">All articles</h2>
            <BlogArchive
              topics={TOPICS}
              items={GUIDES.map((p) => ({
                slug: p.slug,
                topic: TOPIC[p.category],
                text: `${p.title} ${p.description} ${p.excerpt}`.toLowerCase(),
                card: <PostCard post={p} />,
              }))}
            />
            <p className="mt-14 border-t border-white/[0.08] pt-6 text-body-15 text-ink-secondary">
              Want numbers only? See <Link href="/research" className="text-ink underline decoration-white/30 underline-offset-4 hover:decoration-white">our research</Link>.
              Using a feed reader? Here is the <Link href="/blog/rss.xml" className="text-ink underline decoration-white/30 underline-offset-4 hover:decoration-white">RSS feed</Link>.
            </p>
          </div>
        </section>

        <ClosingBand
          inputId="domain-blog"
          title="See how AI talks about your brand."
          sub="One free scan shows who AI names for your buyers’ questions, and which pages it reads."
        />
      </main>
      <Footer />
    </>
  );
}
