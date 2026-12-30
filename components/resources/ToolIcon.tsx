import type { FreeToolId } from "@/components/resources/tools";

/* Line icons for the free tools and the full scan. One stroke weight, one
   24px grid, drawn in currentColor so the tile decides the colour. */
type IconName = FreeToolId | "scan";

const PATHS: Record<IconName, React.ReactNode> = {
  /* a crawler: a small bot with an antenna */
  "ai-crawler-check": (
    <>
      <path d="M12 3.5V7" />
      <circle cx="12" cy="3" r="0.6" fill="currentColor" />
      <rect x="4.5" y="7" width="15" height="11.5" rx="3.5" />
      <path d="M9.25 12.25v.5M14.75 12.25v.5" strokeWidth="2.2" />
      <path d="M2.5 11.5v3M21.5 11.5v3" />
    </>
  ),
  /* a file with a check: rules that let crawlers in */
  "robots-txt": (
    <>
      <path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 14.25l2.1 2.1L15 12.5" />
    </>
  ),
  /* a text file with a spark: a summary written for models */
  "llms-txt": (
    <>
      <path d="M13 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V11" />
      <path d="M8.5 13.5h7M8.5 17h4.5" />
      <path d="M18 2.5l.75 1.75L20.5 5l-1.75.75L18 7.5l-.75-1.75L15.5 5l1.75-.75z" />
    </>
  ),
  /* braces: structured data */
  "schema-generator": (
    <>
      <path d="M8.5 4H7.75A2.25 2.25 0 0 0 5.5 6.25V9.5A2.5 2.5 0 0 1 3 12a2.5 2.5 0 0 1 2.5 2.5v3.25A2.25 2.25 0 0 0 7.75 20h.75" />
      <path d="M15.5 4h.75a2.25 2.25 0 0 1 2.25 2.25V9.5A2.5 2.5 0 0 0 21 12a2.5 2.5 0 0 0-2.5 2.5v3.25A2.25 2.25 0 0 1 16.25 20h-.75" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </>
  ),
  /* a speech bubble with a question */
  "question-finder": (
    <>
      <path d="M20.5 11.5a7.5 7.5 0 0 1-7.5 7.5H4.5l1.6-2.9A7.5 7.5 0 1 1 20.5 11.5z" />
      <path d="M10.75 9.75a2.25 2.25 0 1 1 3.2 2.05c-.6.3-.95.7-.95 1.2" />
      <circle cx="13" cy="15.25" r="0.6" fill="currentColor" />
    </>
  ),
  /* a page with a spark: instructions for an assistant */
  "claude-skill": (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3.5" />
      <path d="M12 7.75l1.15 3.1L16.25 12l-3.1 1.15L12 16.25l-1.15-3.1L7.75 12l3.1-1.15z" />
    </>
  ),
  /* bars from low to high: prices side by side */
  "cost-calculator": (
    <>
      <path d="M4 20h16" />
      <path d="M7 16.5v-3M12 16.5v-7M17 16.5V5" strokeWidth="2.4" />
    </>
  ),
  /* a payment card */
  "fee-calculator": (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.75" />
      <path d="M3 10h18M6.75 14.75h3.5" />
    </>
  ),
  /* a lens over an answer */
  "visibility-checker": (
    <>
      <circle cx="10.75" cy="10.75" r="6.75" />
      <path d="M15.75 15.75L20.5 20.5M8 9.5h5.5M8 12.25h3.5" />
    </>
  ),
  /* the full scan: a radar sweep */
  scan: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 12l5.5-5.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </>
  ),
};

export default function ToolIcon({
  name,
  size = 20,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {PATHS[name]}
    </svg>
  );
}

/* The icon on its soft accent tile — the one form every tool card uses. */
export function ToolIconTile({
  name,
  size = "md",
}: {
  name: IconName;
  size?: "sm" | "md";
}) {
  const box = size === "sm" ? "h-9 w-9 rounded-[10px]" : "h-11 w-11 rounded-[12px]";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-accent/[0.1] text-accent shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18)] ${box}`}
    >
      <ToolIcon name={name} size={size === "sm" ? 18 : 21} />
    </span>
  );
}
