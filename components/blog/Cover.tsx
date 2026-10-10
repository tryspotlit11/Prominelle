import Fragment from "@/components/docs/Fragment";
import type { FragmentName } from "@/lib/docs/types";

/* A post's cover image: a real, coded piece of the product (Peec's blog
   pattern) on a lit dot-grid panel, instead of stock art. `card` scales it
   down into a fixed-height window that fades out at the bottom. */
export default function Cover({
  name,
  size = "card",
  className = "",
}: {
  name: FragmentName;
  size?: "card" | "feature" | "hero";
  className?: string;
}) {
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
