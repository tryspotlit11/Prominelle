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
  const covers: Record<string, { image: string; title: string; label: string }> = {
    "otterly-ai-alternatives": { image: "sources.png", title: "OtterlyAI alternatives", label: "Compare AI visibility tools" },
    "peec-alternatives": { image: "prompts.png", title: "Peec AI alternatives", label: "Compare plans and coverage" },
    "how-ai-picks-brands": { image: "answers.png", title: "How AI picks brands", label: "Inside a real AI answer" },
    "mentions-vs-citations": { image: "ranking.png", title: "Mentions and citations", label: "Understand your visibility" },
    "get-on-the-pages-ai-cites": { image: "opportunities.png", title: "Get on the pages AI cites", label: "Find your next opportunity" },
  };
  const cover = slug ? covers[slug] : undefined;
  if (cover) {
    return (
      <div className={`relative flex overflow-hidden bg-[#111315] ${size === "card" ? "h-[230px]" : size === "feature" ? "h-[340px] sm:h-[400px]" : "h-[340px] sm:h-[430px]"} ${className}`}>
        <div className="relative z-10 flex w-[55%] flex-col justify-between p-6 sm:p-9">
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#c5b281]">Spotlit / {cover.label}</span>
          <div><span className="mb-3 block h-1 w-9 bg-[#d8c18a]" /><p className="max-w-[13ch] text-2xl font-semibold leading-[1.1] tracking-tight text-white sm:text-3xl">{cover.title}</p></div>
          <span className="text-xs text-white/55">Spotlit · historical scan</span>
        </div>
        <div className="absolute inset-y-6 left-[55%] w-[65%] overflow-hidden rounded-l-xl border border-white/10 bg-black shadow-2xl">
          <img src={`/images/blog/${cover.image}`} alt="" className="h-full w-full object-cover object-top" loading={size === "hero" ? "eager" : "lazy"} />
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
