import ReachRadarMark from "@/components/chrome/ReachRadarMark";

/* The evidence-window mark represents two independent source frames aligning
   around one detected signal. Keeping it in this shared component updates the
   public site, authenticated app, auth screens and footer together. */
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
      className={`inline-flex items-center gap-[0.48em] font-[590] tracking-[-0.03em] text-ink transition-opacity hover:opacity-80 ${size} ${className}`}
    >
      <ReachRadarMark className="h-[1.18em] w-[1.18em] shrink-0" />
      <span className="inline-flex items-baseline">
        Reach
        <span className="text-ink-muted">Radar</span>
      </span>
    </a>
  );
}
