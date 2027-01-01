import Favicon from "@/components/home/Favicon";
import Fragment from "@/components/docs/Fragment";
import type { FragmentName } from "@/lib/docs/types";

/* Newer posts: the tools' logos and a real screenshot from the article. */
export const COVER_SHOTS: Record<string, { image: string; title: string; label: string; brands?: string[] }> = {
  "what-is-geo": { image: "geo-how-ai-answers", title: "What is GEO?", label: "A simple guide" },
  "how-to-show-up-in-google-ai-mode": { image: "ai-mode-top-sites", title: "Show up in Google AI Mode", label: "145 answers studied", brands: ["google.com"] },
  "how-to-get-recommended-by-gemini": { image: "gemini-top-sites", title: "Get recommended by Gemini", label: "148 answers studied", brands: ["gemini.google.com"] },
  "query-fan-out": { image: "query-fan-out", title: "What is query fan-out?", label: "With real examples" },
  "how-often-to-check-ai-visibility": { image: "same-question-again", title: "How often to check AI visibility", label: "464 answers compared" },
  "measure-customers-from-chatgpt": { image: "measure-two-ways", title: "See customers from ChatGPT", label: "Free, 30 minutes" },
  "do-llms-txt-and-schema-help": { image: "google-on-llms-txt", title: "Do llms.txt and schema help?", label: "What the tests found" },
  "searchable-alternatives": { image: "searchable-dashboard", title: "Searchable alternatives", label: "7 tools compared", brands: ["searchable.com", "prominelle.com", "otterly.ai", "peec.ai"] },
  "profound-alternatives": { image: "profound-dashboard", title: "Profound alternatives", label: "7 tools with public prices", brands: ["tryprofound.com", "prominelle.com", "peec.ai", "scrunch.com"] },
  "peec-vs-otterly-vs-profound": { image: "peec-dashboard", title: "Peec vs Otterly vs Profound", label: "Three-way comparison", brands: ["peec.ai", "otterly.ai", "tryprofound.com"] },
  "affordable-ai-visibility-tools": { image: "chatgpt-budget-tools", title: "AI visibility tools for startups", label: "From $0 to $100 a month" },
  "ai-visibility-tool-pricing": { image: "otterly-pricing", title: "AI visibility tool prices", label: "18 tools, one table", brands: ["peec.ai", "otterly.ai", "searchable.com", "semrush.com"] },
  "fix-wrong-chatgpt-facts": { image: "chatgpt-about-prominelle", title: "Fix wrong facts in ChatGPT", label: "Step by step" },
  "why-chatgpt-is-not-recommending-your-software": { image: "chatgpt-why-not-recommended", title: "Why ChatGPT skips your software", label: "Find the real reason" },
  "track-brand-mentions-in-ai-search": { image: "prominelle-ranking", title: "Track brand mentions in AI search", label: "By hand or with a tool" },
  "see-which-websites-chatgpt-cites": { image: "chatgpt-sources-panel", title: "See which websites ChatGPT cites", label: "Four ways to check" },
  "get-your-saas-recommended-by-chatgpt": { image: "chatgpt-b2b-saas-tools", title: "Get your SaaS recommended by ChatGPT", label: "A 30-day plan" },
  "check-if-chatgpt-recommends-your-saas": { image: "chatgpt-peec-otterly-profound", title: "Does ChatGPT recommend your SaaS?", label: "A repeatable check" },
  "how-ai-picks-brands": { image: "prominelle-who-gets-named", title: "How AI picks brands", label: "Who gets named, and why" },
  "mentions-vs-citations": { image: "openai-search-ranking", title: "Mentions and citations", label: "Understand your visibility" },
  "get-on-the-pages-ai-cites": { image: "prominelle-sources", title: "Get on the pages AI cites", label: "Find your next opportunity" },
  peec: { image: "peec-dashboard", title: "Prominelle vs Peec AI", label: "Head to head", brands: ["prominelle.com", "peec.ai"] },
  otterly: { image: "otterly-dashboard", title: "Prominelle vs OtterlyAI", label: "Head to head", brands: ["prominelle.com", "otterly.ai"] },
  "ai-visibility-tools-for-small-businesses": { image: "prominelle-dashboard", title: "AI visibility tools for small businesses", label: "6 tools, one hour a week" },
  "ai-visibility-tools-that-give-fixes": { image: "prominelle-fixes", title: "Tools that tell you what to fix", label: "7 fix lists compared" },
  "track-gemini-and-perplexity-mentions": { image: "gemini-sources-help", title: "Track mentions in Gemini and Perplexity", label: "A free weekly method", brands: ["gemini.google.com", "perplexity.ai"] },
  "semrush-ai-toolkit-alternatives": { image: "semrush-visibility", title: "Semrush AI Toolkit alternatives", label: "7 tools compared", brands: ["semrush.com", "prominelle.com", "ahrefs.com", "peec.ai"] },
  "ahrefs-brand-radar-alternatives": { image: "ahrefs-brand-radar", title: "Ahrefs Brand Radar alternatives", label: "Sorted by reason", brands: ["ahrefs.com", "prominelle.com", "ziptie.ai", "semrush.com"] },
  "scrunch-alternatives": { image: "scrunch-monitoring", title: "Scrunch alternatives", label: "7 tools compared", brands: ["scrunch.com", "prominelle.com", "peec.ai", "rankscale.ai"] },
  "otterly-ai-alternatives": { image: "otterly-dashboard", title: "OtterlyAI alternatives", label: "8 tools compared", brands: ["otterly.ai", "prominelle.com", "peec.ai", "ziptie.ai"] },
  "peec-alternatives": { image: "peec-dashboard", title: "Peec AI alternatives", label: "8 tools compared", brands: ["peec.ai", "prominelle.com", "otterly.ai", "rankscale.ai"] },
  searchable: { image: "searchable-dashboard", title: "Prominelle vs Searchable", label: "Head to head", brands: ["prominelle.com", "searchable.com"] },
  semrush: { image: "semrush-competitors", title: "Prominelle vs Semrush", label: "Head to head", brands: ["prominelle.com", "semrush.com"] },
  "ahrefs-brand-radar": { image: "ahrefs-brand-radar", title: "Prominelle vs Ahrefs Brand Radar", label: "Head to head", brands: ["prominelle.com", "ahrefs.com"] },
  scrunch: { image: "scrunch-monitoring", title: "Prominelle vs Scrunch", label: "Head to head", brands: ["prominelle.com", "scrunch.com"] },
  ziptie: { image: "ziptie-overview", title: "Prominelle vs ZipTie", label: "Head to head", brands: ["prominelle.com", "ziptie.ai"] },
  rankscale: { image: "rankscale-dashboard", title: "Prominelle vs Rankscale", label: "Head to head", brands: ["prominelle.com", "rankscale.ai"] },
  "se-visible": { image: "se-visible-sources", title: "Prominelle vs SE Visible", label: "Head to head", brands: ["prominelle.com", "seranking.com"] },
  athenahq: { image: "athenahq-competitors", title: "Prominelle vs AthenaHQ", label: "Head to head", brands: ["prominelle.com", "athenahq.ai"] },
  "hubspot-aeo": { image: "hubspot-aeo", title: "Prominelle vs HubSpot AEO", label: "Head to head", brands: ["prominelle.com", "hubspot.com"] },
};

/* A post's cover image: a real, coded piece of the product (Peec's blog
   pattern) on a lit dot-grid panel, instead of stock art. `card` scales it
   down into a fixed-height window that fades out at the bottom. */
export default function Cover({
  name,
  slug,
  size = "card",
  className = "",
}: {
  name: FragmentName;
  slug?: string;
  size?: "card" | "feature" | "hero";
  className?: string;
}) {
  const s = slug ? COVER_SHOTS[slug] : undefined;
  /* On a card the post title sits right below, so the picture gets the room. */
  if (s && size === "card")
    return (
      <div className={`flex h-[230px] flex-col gap-4 overflow-hidden bg-[radial-gradient(90%_120%_at_0%_0%,rgb(214_227_255/0.09),transparent_60%),#0f1113] p-5 ${className}`}>
        <div className="flex h-6 shrink-0 items-center justify-between gap-3">
          <span className="truncate text-[11px] font-medium text-[#c5b281]">{s.label}</span>
          {s.brands && (
            <span className="flex shrink-0 items-center gap-1.5">
              {s.brands.map((d) => (
                <Favicon key={d} domain={d} size={20} className="rounded-[6px]" />
              ))}
            </span>
          )}
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/guides/${s.image}.webp`}
            alt=""
            className="max-h-full max-w-full rounded-lg border border-white/[0.12] object-contain shadow-[0_12px_40px_rgb(0_0_0/0.45)]"
            loading="lazy"
          />
        </div>
      </div>
    );
  if (s) {
    /* The screenshot is always shown whole (object-contain), never cropped. */
    const box = size === "feature" ? "flex-col sm:h-[400px] sm:flex-row" : "flex-col sm:h-[440px] sm:flex-row";
    return (
      <div className={`relative flex overflow-hidden bg-[radial-gradient(90%_120%_at_0%_0%,rgb(214_227_255/0.09),transparent_60%),#0f1113] ${box} ${className}`}>
        <div className={`relative z-10 flex shrink-0 flex-col justify-between ${size === "feature" ? "gap-6 p-6 sm:w-[42%] sm:p-10" : "gap-8 p-6 sm:w-[40%] sm:p-10"}`}>
          <span className="text-[11px] font-medium leading-snug text-[#c5b281]">{s.label}</span>
          <div>
            {s.brands && (
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {s.brands.map((d) => (
                  <Favicon key={d} domain={d} size={36} className="rounded-[8px]" />
                ))}
              </div>
            )}
            <p className="text-balance break-words text-2xl font-semibold leading-tight tracking-tight text-white sm:text-[2.25rem]">{s.title}</p>
          </div>
        </div>
        <div className={`flex min-w-0 flex-1 items-center justify-center ${size === "feature" ? "px-6 pb-6 sm:py-10 sm:pl-0 sm:pr-10" : "px-6 pb-6 sm:py-10 sm:pl-0 sm:pr-10"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/guides/${s.image}.webp`}
            alt=""
            className="max-h-full max-w-full rounded-lg border border-white/[0.12] object-contain shadow-[0_20px_60px_rgb(0_0_0/0.45)]"
            loading={size === "hero" ? "eager" : "lazy"}
          />
        </div>
      </div>
    );
  }
  const frame =
    size === "card"
      ? "h-[230px] px-6 pt-6"
      : size === "feature"
        ? "h-[340px] px-8 pt-9 sm:h-[400px]"
        : "px-4 pb-6 pt-6 sm:px-14 sm:pb-12 sm:pt-12";

  return (
    <div
      aria-hidden
      className={`relative overflow-hidden bg-[radial-gradient(75%_80%_at_50%_0%,rgb(214_227_255/0.065),transparent_70%)] ${frame} ${className}`}
    >
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-70" />
      {size === "hero" ? (
        <div className="relative mx-auto max-w-2xl">
          <Fragment name={name} />
        </div>
      ) : (
        <>
          <div
            className={`relative mx-auto origin-top transition-transform duration-500 ease-out group-hover:-translate-y-1 ${
              size === "card" ? "w-[150%] -ml-[25%] scale-[0.66]" : "max-w-xl"
            }`}
          >
            <Fragment name={name} />
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-bg to-transparent" />
        </>
      )}
    </div>
  );
}
