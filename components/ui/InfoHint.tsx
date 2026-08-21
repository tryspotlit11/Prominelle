/* Every metric on the dashboard names something the user has no reason to
   already know ("owned coverage", "rank pressure"). A label alone forces them
   to guess; this puts the plain-English meaning one hover away without
   spending a line of layout on it.

   CSS-only so it works inside server components — no state, no client bundle.
   The tooltip needs font-sans/normal-case explicitly because it usually sits
   inside a .label-mono parent, which is uppercase and letter-spaced. */
export default function InfoHint({
  text,
  align = "left",
}: {
  text: string;
  align?: "left" | "right";
}) {
  return (
    <span className="group/hint relative inline-flex align-middle">
      <svg
        width="11"
        height="11"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="cursor-help text-ink-faint transition-colors duration-150 group-hover/hint:text-ink-secondary"
        aria-hidden
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16.5v-5M12 7.8h.01" />
      </svg>
      <span
        role="tooltip"
        className={`pointer-events-none absolute top-[calc(100%+7px)] z-40 w-52 border border-hairline-strong bg-surface-raised px-3 py-2 text-left font-sans text-body-13 normal-case leading-snug tracking-normal text-ink-secondary opacity-0 shadow-float transition-opacity duration-150 group-hover/hint:opacity-100 ${
          align === "right" ? "right-0" : "left-0"
        }`}
      >
        {text}
      </span>
    </span>
  );
}
