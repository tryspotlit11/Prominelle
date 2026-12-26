"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOutAction } from "@/app/auth/actions";
import { clearViewerHint, saveViewerHint } from "@/lib/viewer-hint";
import { Icon } from "./icons";
import { useMenu } from "./useMenu";
import { focusRing, focusRingInset } from "./styles";

const itemClass = `flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-body-13 text-ink-secondary transition-colors duration-150 hover:bg-white/[0.06] hover:text-ink focus:bg-white/[0.06] focus:text-ink ${focusRingInset}`;

/* Pinned to the bottom of the sidebar. The menu opens upward but follows
   the button in the DOM, so reading order stays button → menu. */
export default function AccountMenu({
  email,
  fullName,
  avatarUrl,
  onNavigate,
  compact = false,
}: {
  email: string;
  fullName?: string | null;
  avatarUrl?: string | null;
  onNavigate?: () => void;
  /** Icon rail: only the avatar shows. */
  compact?: boolean;
}) {
  const menu = useMenu();
  /* signed in here, so the marketing header can show it on first paint */
  useEffect(() => saveViewerHint({ name: fullName ?? null, email }), [fullName, email]);
  const pathname = usePathname();
  const displayName = fullName?.trim() || null;
  const letter = (displayName || email).charAt(0).toUpperCase();
  const onAccountPages =
    pathname.startsWith("/app/settings") || pathname.startsWith("/app/clients") || pathname.startsWith("/app/upgrade");

  const follow = () => {
    menu.close(false);
    onNavigate?.();
  };

  return (
    <div ref={menu.rootRef} className="relative">
      <button
        {...menu.buttonProps}
        title={compact ? (displayName ?? email) : undefined}
        className={`flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-xl py-1.5 text-left ${compact ? "justify-center px-0" : "px-2"} transition-colors duration-150 hover:bg-white/[0.05] ${
          onAccountPages || menu.open ? "bg-white/[0.05]" : ""
        } ${focusRing}`}
      >
        {avatarUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={avatarUrl}
            alt=""
            width={32}
            height={32}
            referrerPolicy="no-referrer"
            className="h-8 w-8 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-[12px] font-[600] text-accent"
          >
            {letter}
          </span>
        )}
        <span className={compact ? "sr-only" : "min-w-0 flex-1"}>
          <span className="sr-only">Account menu: </span>
          <span className="block truncate text-body-13 font-[500] text-ink">
            {displayName ?? email}
          </span>
          {displayName && (
            <span className="block truncate text-[12px] leading-4 text-ink-muted">
              {email}
            </span>
          )}
        </span>
        {!compact && <Icon name="chevronsUpDown" size={16} className="text-ink-muted" />}
      </button>

      {menu.open && (
        <div
          {...menu.menuProps}
          className={`absolute bottom-full z-40 mb-1.5 rounded-xl border border-white/[0.1] bg-surface-raised p-1 shadow-float ${compact ? "left-0 w-56" : "inset-x-0"}`}
        >
          <Link
            href="/app/settings"
            role="menuitem"
            tabIndex={-1}
            onClick={follow}
            className={itemClass}
          >
            <Icon name="settings" size={16} className="text-ink-muted" />
            Settings
          </Link>
          <div role="separator" className="mx-1 my-1 h-px bg-white/[0.07]" />
          <form action={signOutAction} onSubmit={clearViewerHint} role="none">
            <button
              type="submit"
              role="menuitem"
              tabIndex={-1}
              className={itemClass}
            >
              <Icon name="signOut" size={16} className="text-ink-muted" />
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
