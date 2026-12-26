import Fragment from "@/components/docs/Fragment";
import type { FragmentName } from "@/lib/docs/types";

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
  const covers: Record<string, { image: string; title: string; label: string; note?: string }> = {
    "check-if-chatgpt-recommends-your-saas": { image: "chatgpt-shortlist.webp", title: "Does ChatGPT recommend your SaaS?", label: "A repeatable check", note: "Real ChatGPT answer · launch research" },
    "otterly-ai-alternatives": { image: "sources.webp", title: "OtterlyAI alternatives", label: "Compare AI visibility tools" },
    "peec-alternatives": { image: "prompts.webp", title: "Peec AI alternatives", label: "Compare plans and coverage" },
    "how-ai-picks-brands": { image: "answers.webp", title: "How AI picks brands", label: "Inside a real AI answer" },
    "mentions-vs-citations": { image: "ranking.webp", title: "Mentions and citations", label: "Understand your visibility" },
    "get-on-the-pages-ai-cites": { image: "opportunities.webp", title: "Get on the pages AI cites", label: "Find your next opportunity" },
  };
  const cover = slug ? covers[slug] : undefined;
  if (cover) {
    return (
      <div className={`flex items-center gap-4 overflow-hidden bg-[#111315] ${size === "card" ? "min-h-[230px] p-5" : size === "feature" ? "min-h-[340px] p-6 sm:p-9" : "min-h-[300px] p-6 sm:min-h-[400px] sm:p-12"} ${className}`}>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-5">
          <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#c5b281]">{cover.label}</span>
          <p className={`max-w-full break-words font-semibold leading-tight tracking-tight text-white ${size === "card" ? "text-xl" : "text-2xl sm:text-3xl"}`}>{cover.title}</p>
          <span className="text-xs leading-relaxed text-white/55">{cover.note ?? "Prominelle · historical scan"}</span>
        </div>
        <div className={`flex min-w-0 flex-1 items-center justify-center rounded-xl border border-white/10 bg-black p-2 ${size === "card" ? "h-36" : "h-52 sm:h-64"}`}>
          <img src={`/images/blog/${cover.image}`} alt="" className="max-h-full max-w-full object-contain" loading={size === "hero" ? "eager" : "lazy"} />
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
