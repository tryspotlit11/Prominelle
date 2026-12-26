"use client";

import Link from "next/link";
import { useEffect, useId, useState, type FocusEvent, type MouseEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Wordmark from "@/components/chrome/Wordmark";
import ProminelleMark from "@/components/chrome/ProminelleMark";
import ClientSwitcher, { type ClientOption } from "@/components/app/ClientSwitcher";
import AccountMenu from "./AccountMenu";
import StartHere from "./StartHere";
import { Icon } from "./icons";
import { NAV, activeNavHref, type NavItem } from "./nav";
import { focusRing } from "./styles";

/* The sidebar body. Rendered twice by AppChrome — once as the desktop
   column, once inside the mobile drawer — so every id comes from useId().

   Desktop can fold it to an icon rail (`compact`): labels move into
   tooltips, the brand switcher and account menu shrink to their logo and
   avatar, and the Start here card waits until the sidebar opens again. */
const FOLD_KEY = "rr_nav_folded";

export default function Sidebar({
  email,
  fullName,
  avatarUrl,
  clients,
  activeClientId,
  onNavigate,
  closeButton,
  compact = false,
  onToggle,
  activePath,
}: {
  email: string;
  fullName?: string | null;
  avatarUrl?: string | null;
  clients: ClientOption[];
  activeClientId: string | null;
  /** Drawer only: close it after a link is followed. */
  onNavigate?: () => void;
  /** Drawer only: the close button, placed beside the logo. */
  closeButton?: ReactNode;
  /** Desktop: icon rail instead of the full column. */
  compact?: boolean;
  /** Desktop: fold / unfold the sidebar. */
  onToggle?: () => void;
  /** Light the nav as if on this path (the homepage sample lives at /demo). */
  activePath?: string;
}) {
  const pathname = usePathname();
  const current = activeNavHref(activePath ?? pathname);
  const uid = useId();
  const [tip, setTip] = useState<{ label: string; top: number; left: number } | null>(null);

  /* Folded nav groups, remembered in this browser (a convenience only). */
  const [closed, setClosed] = useState<Set<string>>(new Set());
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(FOLD_KEY);
      if (raw) setClosed(new Set(JSON.parse(raw) as string[]));
    } catch {
      /* storage blocked: every group starts open */
    }
  }, []);
  const toggleGroup = (label: string) =>
    setClosed((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      try {
        window.localStorage.setItem(FOLD_KEY, JSON.stringify([...next]));
      } catch {
        /* storage blocked: the fold just isn't remembered */
      }
      return next;
    });

  const showTip = (label: string) => (e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>) => {
    if (!compact) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ label, top: r.top + r.height / 2, left: r.right + 10 });
  };
  const hideTip = () => setTip(null);
  const tipProps = (label: string) => ({
    onMouseEnter: showTip(label),
    onFocus: showTip(label),
    onMouseLeave: hideTip,
    onBlur: hideTip,
  });

  const toggle = onToggle && (
    <button
      type="button"
      onClick={() => (hideTip(), onToggle())}
      aria-label={compact ? "Open sidebar" : "Close sidebar"}
      aria-keyshortcuts="Control+B Meta+B"
      {...tipProps(compact ? "Open sidebar  (Ctrl B)" : "")}
      className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors duration-150 hover:bg-white/[0.06] hover:text-ink ${focusRing}`}
    >
      <Icon name="panelLeft" size={18} />
    </button>
  );

  /* Track | Improve (RadarKit's mode switch, 12 Dec): the full sidebar
     shows one top group at a time, picked by the page you're on. The
     icon rail keeps both. */
  const improveGroup = NAV.find((g) => g.label === "Improve");
  const mode: "track" | "improve" = improveGroup?.items.some((i) => i.href === current) ? "improve" : "track";
  const inMode = (g: (typeof NAV)[number]) => compact || g.bottom || (mode === "improve" ? g.label === "Improve" : g.label !== "Improve");

  const groups = (bottom: boolean) =>
    NAV.filter((g) => Boolean(g.bottom) === bottom && inMode(g)).map((group, gi) => {
      const labelId = `${uid}-${bottom ? "b" : "t"}-${gi}`;
      const listId = `${labelId}-list`;
      /* Top groups (Visibility, Improve) fold on a click of their heading;
         Manage at the foot always stays open. */
      const foldable = !bottom && !compact && Boolean(group.label);
      const isClosed = foldable && closed.has(group.label!);
      const holdsCurrent = group.items.some((i) => i.href === current);
      return (
        <div key={group.label ?? "top"} className={gi === 0 ? "" : compact ? "mt-3" : "mt-5"}>
          {group.label &&
            (compact ? (
              <span aria-hidden className="mx-auto mb-2 block h-px w-6 bg-white/[0.08]" />
            ) : foldable ? (
              <button
                id={labelId}
                type="button"
                aria-expanded={!isClosed}
                aria-controls={listId}
                onClick={() => toggleGroup(group.label!)}
                className={`group/head mb-1 flex min-h-7 w-full cursor-pointer items-center justify-between rounded-md px-3 text-left text-[12px] font-[500] leading-5 text-ink-muted transition-colors duration-150 hover:text-ink ${focusRing}`}
              >
                <span className="flex items-center gap-2">
                  {group.label}
                  {isClosed && holdsCurrent && <span aria-label="(current page inside)" className="h-1.5 w-1.5 rounded-full bg-accent" />}
                </span>
                <svg
                  width={12}
                  height={12}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  className={`opacity-60 transition-transform duration-200 group-hover/head:opacity-100 ${isClosed ? "-rotate-90" : ""}`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            ) : (
              <p id={labelId} className="mb-1 px-3 text-[12px] font-[500] leading-5 text-ink-muted">
                {group.label}
              </p>
            ))}
          <ul
            id={listId}
            role="list"
            hidden={isClosed}
            aria-label={compact ? (group.label ?? undefined) : undefined}
            aria-labelledby={group.label && !compact ? labelId : undefined}
            className="flex flex-col gap-0.5"
          >
            {group.items.map((item) => (
              <li key={item.href}>
                <NavLink item={item} active={current === item.href} onNavigate={onNavigate} compact={compact} tip={tipProps(item.label)} />
              </li>
            ))}
          </ul>
        </div>
      );
    });

  return (
    <div className="flex h-full min-h-0 flex-col">
      {compact ? (
        <div className="flex shrink-0 flex-col items-center gap-1 pb-2 pt-4">
          <Link href="/app" aria-label="Prominelle overview" className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink ${focusRing}`}>
            <ProminelleMark className="h-6 w-6" />
          </Link>
          {toggle}
        </div>
      ) : (
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 pl-5 pr-3">
          <Wordmark className={`min-h-10 rounded-md ${focusRing}`} />
          {closeButton ?? toggle}
        </div>
      )}

      <div className={`shrink-0 pb-3 ${compact ? "px-2.5" : "px-3"}`}>
        <ClientSwitcher clients={clients} activeId={activeClientId} onSelect={onNavigate} compact={compact} />
      </div>

      {!compact && (
        <div className="shrink-0 px-3 pb-3">
          <div role="group" aria-label="Mode" className="grid grid-cols-2 gap-0.5 rounded-[10px] border border-white/[0.07] bg-white/[0.02] p-0.5">
            {([
              ["track", "Track", "/app"],
              ["improve", "Improve", "/app/moves"],
            ] as const).map(([id, label, href]) => (
              <Link
                key={id}
                href={href}
                onClick={onNavigate}
                aria-current={mode === id ? "page" : undefined}
                className={`flex min-h-8 items-center justify-center rounded-[8px] text-[12.5px] font-[500] transition-colors ${mode === id ? "bg-white/[0.09] text-ink shadow-[inset_0_1px_0_0_rgb(255_255_255/0.06)]" : "text-ink-muted hover:text-ink"} ${focusRing}`}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      )}

      <nav aria-label="Main" className={`flex min-h-0 flex-1 flex-col overflow-y-auto pb-4 pt-1 ${compact ? "px-2.5" : "px-3"}`}>
        {groups(false)}
        <div className={`mt-auto ${compact ? "pt-4" : "pt-6"}`}>{groups(true)}</div>
      </nav>

      {!compact && <StartHere onNavigate={onNavigate} />}

      <div className={`shrink-0 border-t border-white/[0.06] ${compact ? "p-2.5" : "p-3"}`}>
        <AccountMenu email={email} fullName={fullName} avatarUrl={avatarUrl} onNavigate={onNavigate} compact={compact} />
      </div>

      {compact && tip && tip.label && (
        <span
          role="tooltip"
          className="pointer-events-none fixed z-50 -translate-y-1/2 whitespace-pre rounded-[8px] border border-white/[0.1] bg-surface-raised px-2.5 py-1.5 text-[12px] font-[500] text-ink shadow-float"
          style={{ top: tip.top, left: tip.left }}
        >
          {tip.label}
        </span>
      )}
    </div>
  );
}

/* Active = lifted fill + accent bar + accent icon + heavier weight, so the
   state never rests on colour alone. */
function NavLink({
  item,
  active,
  onNavigate,
  compact,
  tip,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
  compact: boolean;
  tip: {
    onMouseEnter: (e: MouseEvent<HTMLElement>) => void;
    onFocus: (e: FocusEvent<HTMLElement>) => void;
    onMouseLeave: () => void;
    onBlur: () => void;
  };
}) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      aria-label={compact ? item.label : undefined}
      onClick={onNavigate}
      {...tip}
      className={`group relative flex min-h-9 items-center rounded-lg py-2 text-body-13 transition-colors duration-150 ${
        compact ? "justify-center px-0" : "gap-3 px-3"
      } ${active ? "bg-white/[0.07] font-[500] text-ink" : "text-ink-secondary hover:bg-white/[0.04] hover:text-ink"} ${focusRing}`}
    >
      {active && <span aria-hidden className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-accent" />}
      <Icon
        name={item.icon}
        size={18}
        className={active ? "text-accent" : "text-ink-muted transition-colors duration-150 group-hover:text-ink-secondary"}
      />
      {!compact && <span className="truncate">{item.label}</span>}
    </Link>
  );
}
