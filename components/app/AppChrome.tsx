import type { ReactNode } from "react";
import Link from "next/link";
import Wordmark from "@/components/chrome/Wordmark";
import Card from "@/components/ui/Card";
import { signOutAction } from "@/app/auth/actions";

const NAV_ITEMS = [
  { href: "/app", label: "Reports" },
  { href: "/app/account", label: "Account" },
];

export default function AppChrome({
  email,
  children,
}: {
  email: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen px-5 pb-10 sm:px-6">
      <div className="mx-auto max-w-6xl pt-5">
        <Card
          variant="raised"
          className="mb-5 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div className="flex items-center gap-4">
            <Wordmark />
            <div className="hidden h-5 w-px bg-hairline sm:block" />
            <p className="label-mono hidden text-ink-faint sm:block">app shell</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="btn-ghost rounded-field px-3.5 py-2 text-body-13 font-[510]"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-3 border border-hairline px-3 py-2">
              <div className="min-w-0">
                <p className="label-mono text-ink-faint">signed in</p>
                <p className="truncate text-body-13 text-ink-secondary">{email}</p>
              </div>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="label-mono cursor-pointer text-ink-faint transition-colors hover:text-ink"
                >
                  sign out
                </button>
              </form>
            </div>
          </div>
        </Card>

        {children}
      </div>
    </div>
  );
}
