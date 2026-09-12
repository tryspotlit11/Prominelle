"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import Wordmark from "@/components/chrome/Wordmark";
import ClientSwitcher from "@/components/app/ClientSwitcher";
import type { ClientOption } from "@/components/app/ClientSwitcher";
import { signOutAction } from "@/app/auth/actions";

/* ── Nav definition ─────────────────────────────────────────────────────── */

const NAV = [
  {
    group: "overview",
    items: [{ href: "/app", label: "Dashboard", exact: true }],
  },
  {
    group: "intelligence",
    items: [
      { href: "/app/reports", label: "Your visibility" },
      { href: "/app/prompts", label: "What AI says" },
      { href: "/app/sources", label: "Where AI cites" },
    ],
  },
  {
    group: "reach",
    items: [
      { href: "/app/audit", label: "Can AI reach you" },
      { href: "/app/audit/pages", label: "Can AI read you" },
      { href: "/app/audit/fan-out", label: "What AI asks" },
    ],
  },
  {
    group: "act",
    items: [
      { href: "/app/fix", label: "Your next fix" },
    ],
  },
  {
    group: "record",
    items: [
      { href: "/app/record", label: "What changed after" },
    ],
  },
  {
    group: "monitor",
    items: [
      { href: "/app/schedule", label: "What we watch" },
      { href: "/app/clients", label: "Your brands" },
    ],
  },
];

/* ── Sub-components ─────────────────────────────────────────────────────── */

function LockIcon() {
  return (
    <svg
      width="9"
      height="9"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      aria-hidden
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function NavLink({
  href,
  label,
  exact = false,
  locked = false,
}: {
  href: string;
  label: string;
  exact?: boolean;
  locked?: boolean;
}) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={[
        "flex items-center gap-2 rounded-sm px-3 py-2 text-body-13 transition-colors duration-150",
        locked
          ? "text-ink-faint hover:bg-surface-raised hover:text-ink-muted"
          : active
            ? "bg-accent/10 font-[510] text-accent"
            : "text-ink-secondary hover:bg-surface-raised hover:text-ink",
      ].join(" ")}
    >
      {locked && <LockIcon />}
      {label}
      {locked && (
        <span className="label-mono ml-auto text-ink-faint/60">soon</span>
      )}
    </Link>
  );
}

/* First letter of name; fallback to email initial */
function Avatar({ name, email }: { name?: string | null; email: string }) {
  const letter = (name?.trim() || email).charAt(0).toUpperCase();
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-[650] uppercase tracking-wide text-white">
      {letter}
    </span>
  );
}

/* ── Main component ─────────────────────────────────────────────────────── */

export default function AppChrome({
  email,
  fullName,
  clients,
  activeClientId,
  children,
}: {
  email: string;
  fullName?: string | null;
  clients?: ClientOption[];
  activeClientId?: string | null;
  children: ReactNode;
}) {
  const displayName = fullName?.trim() || null;

  return (
    <div className="min-h-screen bg-bg">
      <div className="grid min-h-screen lg:grid-cols-[248px_minmax(0,1fr)]">

        {/* ── Sidebar ──────────────────────────────────────────────────── */}
        <aside className="hidden border-r border-hairline lg:flex lg:flex-col">
          <div className="sticky top-0 flex h-screen flex-col">

            {/* Logo */}
            <div className="shrink-0 border-b border-hairline px-5 py-5">
              <Wordmark />
            </div>

            {/* Client switcher — above the nav, visible only with 2+ brands */}
            {clients && clients.length > 1 && (
              <div className="shrink-0 border-b border-hairline pt-3">
                <ClientSwitcher
                  clients={clients}
                  activeId={activeClientId ?? null}
                />
              </div>
            )}

            {/* Nav — fills remaining space, scrollable if overflow */}
            <nav className="flex-1 overflow-y-auto px-3 py-4">
              <div className="flex flex-col gap-5">
                {NAV.map((section) => (
                  <div key={section.group}>
                    <p className="label-mono mb-1 px-3 text-ink-faint">
                      {section.group}
                    </p>
                    <div className="flex flex-col gap-0.5">
                      {section.items.map((item) => (
                        <NavLink key={item.href} {...item} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </nav>

            {/* Bottom: settings + user — always pinned */}
            <div className="shrink-0 border-t border-hairline">
              {/* Settings row */}
              <div className="px-3 pt-2 pb-1">
                <NavLink href="/app/account" label="Settings" />
              </div>

              {/* User row */}
              <div className="flex items-center gap-2.5 px-4 py-3">
                <Avatar name={displayName} email={email} />

                <div className="min-w-0 flex-1">
                  {displayName && (
                    <p className="truncate text-body-13 font-[510] text-ink leading-tight">
                      {displayName}
                    </p>
                  )}
                  <p className="truncate text-body-13 text-ink-muted leading-tight">
                    {email}
                  </p>
                </div>

                <form action={signOutAction} className="shrink-0">
                  <button
                    type="submit"
                    className="label-mono cursor-pointer text-ink-faint transition-colors hover:text-ink"
                    title="Sign out"
                  >
                    sign out
                  </button>
                </form>
              </div>
            </div>

          </div>
        </aside>

        {/* ── Main content ─────────────────────────────────────────────── */}
        <main className="min-w-0 px-4 py-6 sm:px-5 lg:px-8 lg:py-8">
          {children}
        </main>

      </div>
    </div>
  );
}
