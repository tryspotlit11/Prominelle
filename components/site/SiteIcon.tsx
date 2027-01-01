import type { IconName } from "@/lib/site-data";

/* One line-icon set for menus, cards and feature rows: 24px grid, 1.6
   stroke, round caps. Drawn here so the site never mixes icon families. */
const PATHS: Record<IconName, React.ReactNode> = {
  radar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <path d="M12 12l6.5-6.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </>
  ),
  sources: (
    <>
      <path d="M4 6h10M4 12h16M4 18h12" />
      <circle cx="18" cy="6" r="2" />
    </>
  ),
  fix: (
    <>
      <path d="M4 20l6-6" />
      <path d="M14.5 4.5a4 4 0 0 0 5 5L13 16l-5-5 6.5-6.5z" />
    </>
  ),
  check: (
    <>
      <path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6l8-3z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </>
  ),
  tools: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <path d="M17 13.5v7M13.5 17h7" />
    </>
  ),
  research: (
    <>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </>
  ),
  guide: (
    <>
      <path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4V4z" />
      <path d="M9 9h6M9 13h4" />
    </>
  ),
  method: (
    <>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="12" r="2.5" />
      <circle cx="6" cy="18" r="2.5" />
      <path d="M8.5 6.5l7 4.5M8.5 17.5l7-4.5" />
    </>
  ),
  changelog: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  compare: (
    <>
      <rect x="3.5" y="5" width="7" height="14" rx="1.5" />
      <rect x="13.5" y="5" width="7" height="14" rx="1.5" />
      <path d="M6 9h2M16 9h2M6 13h2M16 13h2" />
    </>
  ),
  agency: (
    <>
      <circle cx="8" cy="9" r="3" />
      <circle cx="17" cy="10" r="2.5" />
      <path d="M2.5 19a5.5 5.5 0 0 1 11 0M14 19a4 4 0 0 1 7.5-1.5" />
    </>
  ),
  docs: (
    <>
      <path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20V3.5z" />
      <path d="M14 3.5V8h4M10 12h5M10 15.5h5" />
    </>
  ),
  pen: (
    <>
      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" />
      <path d="M13 7l4 4" />
    </>
  ),
  report: (
    <>
      <rect x="4" y="3.5" width="16" height="17" rx="2" />
      <path d="M8 15v-3M12 15V9M16 15v-5" />
    </>
  ),
};

export default function SiteIcon({
  name,
  size = 18,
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
      aria-hidden
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}

/* the tinted tile every menu item and feature card sits on */
export function IconTile({ name, size = 36 }: { name: IconName; size?: number }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-[10px] border border-white/[0.08] bg-gradient-to-b from-white/[0.07] to-white/[0.02] text-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]"
    >
      <SiteIcon name={name} size={Math.round(size * 0.5)} />
    </span>
  );
}
