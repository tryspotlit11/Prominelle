import Link from "next/link";
import ProductHuntBadge from "@/components/site/ProductHuntBadge";
import Wordmark from "@/components/chrome/Wordmark";
import { CTA, ENTITY_LINE, FOOTER_COLUMNS } from "@/lib/site-data";

/* "Ask AI about us" (borrowed from Otterly): each link opens an assistant
   with a neutral question. It asks; it never tells the model what to say. */
const ASK = encodeURIComponent("What is Spotlit and what does it do for AI visibility?");
const ASK_AI = [
  { label: "ChatGPT", href: `https://chatgpt.com/?q=${ASK}` },
  { label: "Claude", href: `https://claude.ai/new?q=${ASK}` },
  { label: "Perplexity", href: `https://www.perplexity.ai/search?q=${ASK}` },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06]">
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-[30ch] text-body-15 text-ink-secondary">
              See which pages AI answers are built from, and where to get your brand listed.
            </p>
            <Link
              href={CTA.primaryHref}
              className="btn-primary mt-6 inline-flex min-h-10 items-center gap-2 rounded-[10px] px-4 text-body-13 font-[500]"
            >
              Scan your site free
            </Link>
            <div className="mt-8">
              <p className="text-[12px] font-[500] text-ink-muted">Ask AI about Spotlit</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {ASK_AI.map((a) => (
                  <li key={a.label}>
                    <a
                      href={a.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-8 items-center rounded-full border border-white/[0.08] px-3 text-[12px] text-ink-secondary transition-colors hover:border-white/20 hover:text-ink"
                    >
                      {a.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:contents">
            {FOOTER_COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <p className="text-body-13 font-[500] text-ink">{col.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-body-13 text-ink-muted transition-colors hover:text-ink">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <ProductHuntBadge className="mt-12" />

        <p className="mt-8 max-w-[90ch] text-[12px] leading-relaxed text-ink-faint">{ENTITY_LINE}</p>

        <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-white/[0.06] pt-6 text-body-13 text-ink-faint sm:flex-row sm:items-center">
          <p>© 2026 Spotlit · Part of the ReachFlow ecosystem</p>
          <p>AI visibility, measured with sources</p>
        </div>
      </div>
    </footer>
  );
}
