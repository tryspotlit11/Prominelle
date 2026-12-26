import Link from "next/link";

/* The founder's note, in the founder's voice (RadarKit's lesson: a solo
   builder is a strength, so say it plainly). No photo by design; the
   Prominelle mark stands in. Every claim here is about the method, not
   about results we haven't measured. */
export default function FounderNote() {
  return (
    <figure className="relative mx-auto max-w-3xl">
      <div className="rounded-[24px] bg-bg">
        <div className="surface-premium relative overflow-hidden rounded-[24px] px-6 py-8 sm:px-12 sm:py-12">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(60% 50% at 15% 0%, rgb(214 227 255 / 0.07), transparent 70%)" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute left-10 right-10 top-0 h-px"
            style={{ background: "linear-gradient(90deg, transparent, rgb(214 227 255 / 0.51), transparent)" }}
          />
          <div className="relative">
            <p className="index-label">
              <b>[Note]</b> From the founder
            </p>
            <blockquote className="mt-6 flex flex-col gap-5 text-left text-body-17 text-ink-secondary">
              <p className="text-title-24 text-ink">
                Ask AI which tool to buy and you get a confident short list. It looks like a verdict. It isn&apos;t.
              </p>
              <p>
                It&apos;s a summary of the few pages the AI read a moment earlier: a review site, a roundup, a forum
                thread. If those pages skip your brand, the answer usually does too, and more posts on your own site
                won&apos;t change that.
              </p>
              <p>
                So I built Prominelle to show you those pages. It asks the questions your buyers ask, links every page
                each answer was built from, and ranks where to get listed first. You can open and check every finding
                yourself.
              </p>
              <p>It&apos;s early, your first scan is free, and I read every email.</p>
            </blockquote>
            <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-6">
              <span className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-accent shadow-[inset_0_0_0_1px_rgb(255_255_255/0.3)]"
                >
                  <svg width="16" height="16" viewBox="0 0 64 64">
                    <path fill="currentColor" d="M8 8h31v8l-6 6H21v18l-6 7H8V8Z" />
                    <path fill="currentColor" d="M44 21h12v35H26v-7l7-7h10V28l7-7h-6Z" />
                  </svg>
                </span>
                <span>
                  <span className="block text-body-15 font-[500] text-ink">Founder, Prominelle</span>
                  <span className="block text-body-13 text-ink-muted">Builds it, answers the inbox</span>
                </span>
              </span>
              <Link
                href="/contact"
                className="btn-ghost inline-flex min-h-10 items-center rounded-[10px] px-4 text-body-13 font-[500]"
              >
                Write to me
              </Link>
            </figcaption>
          </div>
        </div>
      </div>
    </figure>
  );
}
