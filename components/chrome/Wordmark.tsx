/* Type-only wordmark. The icon is intentionally absent: the mark and even
   the product name are still unsettled, and a placeholder glyph would leak
   into screenshots, favicons and OG images long before it's earned.

   A wordmark set with real intent — tight tracking, a non-round weight, a
   tonal break between the two halves — reads deliberate rather than
   unfinished, and it costs nothing to replace later. */
export default function Wordmark({
  className = "",
  size = "text-[17px]",
}: {
  className?: string;
  size?: string;
}) {
  return (
    <a
      href="/"
      aria-label="ReachRadar home"
      className={`inline-flex items-baseline font-[590] tracking-[-0.03em] text-ink transition-opacity hover:opacity-80 ${size} ${className}`}
    >
      Reach
      <span className="text-ink-muted">Radar</span>
    </a>
  );
}
