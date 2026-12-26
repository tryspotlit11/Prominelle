import type { IconName } from "./icons";

/* The app's information architecture. Page titles on each route use these
   exact labels, so the sidebar and the page header always agree.

   Three groups, in the order of the job (80/20, 1 Oct):
     · Visibility: where you stand (Overview · Prompts · Sources ·
       Competitors · Fan-outs), the RadarKit/Peec core
     · Improve: what to do and whether it worked, site checks included
       (one "do" group instead of two)
     · Tracking alone, pinned to the foot of the sidebar (founder, 26 Dec:
       the list felt crowded). Settings and Sign out are in the account
       menu below it; Scan history and Brands open from Settings */

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Match only this exact path (used by Overview, whose href prefixes everything). */
  exact?: boolean;
}

export interface NavGroup {
  /** null = no heading (Tracking sits alone at the foot). */
  label: string | null;
  /** Pinned to the foot of the sidebar (housekeeping, like Peec and Profound settings). */
  bottom?: boolean;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    label: "Visibility",
    items: [
      { href: "/app", label: "Overview", icon: "overview", exact: true },
      { href: "/app/prompts", label: "Prompts", icon: "answers" },
      { href: "/app/sources", label: "Sources", icon: "sources" },
      { href: "/app/competitors", label: "Competitors", icon: "competitors" },
      { href: "/app/traffic", label: "AI traffic", icon: "traffic" },
      { href: "/app/sentiment", label: "Sentiment", icon: "sentiment" },
      { href: "/app/fan-outs", label: "AI searches", icon: "searchMap" },
    ],
  },
  {
    label: "Improve",
    items: [
      { href: "/app/moves", label: "Recommendations", icon: "sparkle" },
      { href: "/app/content", label: "Content", icon: "pen" },
      { href: "/app/site", label: "Site check", icon: "access" },
      { href: "/app/agent", label: "Ask AI", icon: "agent" },
      { href: "/app/record", label: "Results", icon: "results" },
    ],
  },
  {
    label: null,
    bottom: true,
    items: [
      { href: "/app/schedule", label: "Tracking", icon: "monitoring" },
    ],
  },
];

/* The single active item is the LONGEST matching href, so /app/prompts/x
   lights "Prompts" and nothing else. Overview only matches
   /app itself; /app/upgrade lights nothing in the nav. */
export function activeNavHref(pathname: string): string | null {
  let best: string | null = null;
  for (const group of NAV) {
    for (const item of group.items) {
      const hit = item.exact
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`);
      if (hit && (!best || item.href.length > best.length)) best = item.href;
    }
  }
  return best;
}
