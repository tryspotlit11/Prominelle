import type { ReactNode } from "react";

/* One stroke-icon family for the app: 24-unit grid, 1.7 stroke, round
   joins. Drawn inline so there is no icon dependency and every glyph shares
   the exact same weight. Always decorative — the label carries the meaning. */

export type IconName =
  | "overview"
  | "visibility"
  | "answers"
  | "sources"
  | "competitors"
  | "access"
  | "pages"
  | "searchMap"
  | "fixes"
  | "results"
  | "monitoring"
  | "brands"
  | "user"
  | "sparkle"
  | "signOut"
  | "menu"
  | "close"
  | "chevronsUpDown"
  | "chevronRight"
  | "check"
  | "plus"
  | "lock"
  | "arrowRight"
  | "layers"
  | "scan"
  | "panelLeft"
  | "settings"
  | "sentiment"
  | "pen"
  | "agent"
  | "listed"
  | "facts"
  | "traffic";

const PATHS: Record<IconName, ReactNode> = {
  pen: (
    <>
      <path d="M14.5 5.5 18.5 9.5" />
      <path d="M4 20l1-4.5L15.8 4.7a1.8 1.8 0 0 1 2.5 0l1 1a1.8 1.8 0 0 1 0 2.5L8.5 19Z" />
      <path d="M13 20h7" />
    </>
  ),
  sentiment: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 14c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2" />
      <path d="M9.25 9.75h.01M14.75 9.75h.01" strokeWidth={2.4} />
    </>
  ),
  settings: (
    <>
      <path d="M12 3.5l1.6 2.2 2.7-.4.9 2.6 2.5 1-.5 2.7 1.6 2.2-2 1.9.2 2.7-2.7.6-1.1 2.5-2.5-1-2.5 1-1.1-2.5-2.7-.6.2-2.7-2-1.9 1.6-2.2-.5-2.7 2.5-1 .9-2.6 2.7.4Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  panelLeft: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="M9.5 4.5v15" />
    </>
  ),
  competitors: (
    <>
      <rect x="3.5" y="12.5" width="5" height="8" rx="1.2" />
      <rect x="9.5" y="5.5" width="5" height="15" rx="1.2" />
      <rect x="15.5" y="9.5" width="5" height="11" rx="1.2" />
    </>
  ),
  overview: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
    </>
  ),
  visibility: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.75" />
    </>
  ),
  agent: (
    <>
      <path d="M12 3.5 13.4 7.6 17.5 9 13.4 10.4 12 14.5 10.6 10.4 6.5 9 10.6 7.6Z" />
      <path d="M18.5 14.5 19.2 16.3 21 17l-1.8.7-.7 1.8-.7-1.8L16 17l1.8-.7Z" />
      <path d="M5.5 15.5 6 17l1.5.5L6 18l-.5 1.5L5 18l-1.5-.5L5 17Z" />
    </>
  ),
  listed: (
    <>
      <path d="M8 6h12M8 12h12M8 18h12" />
      <path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
    </>
  ),
  facts: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6Z" />
      <path d="M12 8v4.5M12 16h.01" />
    </>
  ),
  traffic: (
    <>
      <path d="M4 4.5 10.5 20l2.3-6.7 6.7-2.3Z" />
      <path d="M14.5 4.5h5v5" />
    </>
  ),
  answers: <path d="M7.9 20A9 9 0 1 0 4 16.1L2.5 21.5Z" />,
  sources: (
    <>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </>
  ),
  access: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  pages: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
      <path d="m9.5 14.5 2 2 3.5-3.5" />
    </>
  ),
  searchMap: (
    <>
      <circle cx="5.5" cy="12" r="2.25" />
      <circle cx="18.5" cy="5.5" r="2.25" />
      <circle cx="18.5" cy="12" r="2.25" />
      <circle cx="18.5" cy="18.5" r="2.25" />
      <path d="M7.75 12h8.5M7.5 11l8.9-4.4M7.5 13l8.9 4.4" />
    </>
  ),
  fixes: (
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94Z" />
  ),
  results: (
    <>
      <path d="m3 17 6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </>
  ),
  monitoring: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  brands: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7" />
      <path d="M3 12.5h18" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </>
  ),
  sparkle: <path d="m12 3.5 1.7 5.1 5.3 1.9-5.3 1.9-1.7 5.1-1.7-5.1L5 10.5l5.3-1.9Z" />,
  signOut: (
    <>
      <path d="M9 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3" />
      <path d="m16 16 4-4-4-4" />
      <path d="M20 12H9" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  chevronsUpDown: (
    <>
      <path d="m8 9 4-4 4 4" />
      <path d="m16 15-4 4-4-4" />
    </>
  ),
  chevronRight: <path d="m9 6 6 6-6 6" />,
  check: <path d="M20 6 9 17l-5-5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
      <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </>
  ),
  scan: (
    <>
      <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
};

export function Icon({
  name,
  size = 18,
  className = "",
  strokeWidth = 1.7,
}: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      {PATHS[name]}
    </svg>
  );
}
