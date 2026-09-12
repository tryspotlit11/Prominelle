"use client";

import { useEffect, useState } from "react";
import { useLenis } from "lenis/react";
import Wordmark from "@/components/chrome/Wordmark";
import AvatarMenu from "@/components/chrome/AvatarMenu";

const NAV_LINKS = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Sample report", href: "/report/demo" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
];

export default function NavbarClient({
  isAuthenticated,
  profileName,
  email,
  whitelabelName,
  whitelabelLogo,
}: {
  isAuthenticated: boolean;
  profileName?: string | null;
  email?: string | null;
  whitelabelName?: string | null;
  whitelabelLogo?: string | null;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useLenis(({ scroll }) => setScrolled(scroll > 8));

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 640) setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const solid = scrolled || menuOpen;
  const primaryHref = isAuthenticated ? "/app" : "/auth/sign-up";
  const primaryLabel = isAuthenticated ? "Dashboard" : "Create account";
  const secondaryHref = isAuthenticated ? "/app/account" : "/auth/sign-in";
  const secondaryLabel = isAuthenticated ? "Account" : "Sign in";
  const visibleLinks = isAuthenticated ? NAV_LINKS.slice(0, 2) : NAV_LINKS;

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        solid
          ? "border-b border-hairline bg-bg/72 [backdrop-filter:saturate(1.6)_blur(20px)]"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        {whitelabelName ? (
          <span className="flex items-center gap-2.5">
            {whitelabelLogo && (
              <img
                src={whitelabelLogo}
                alt=""
                className="h-6 w-auto"
              />
            )}
            <span className="text-body-15 font-[650] tracking-tight text-ink">
              {whitelabelName}
            </span>
          </span>
        ) : (
          <Wordmark />
        )}

        <div className="hidden items-center gap-8 sm:flex">
          {visibleLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="nav-link text-body-13 text-ink-secondary transition-colors duration-200 hover:text-ink"
            >
              {link.label}
            </a>
          ))}
          <a
            href={primaryHref}
            className="btn-primary px-4 py-1.5 text-body-13 font-[510]"
          >
            {primaryLabel}
          </a>
          {isAuthenticated ? (
            <AvatarMenu name={profileName} email={email} />
          ) : (
            <a
              href={secondaryHref}
              className="text-body-13 font-[510] text-ink-secondary transition-colors hover:text-ink"
            >
              {secondaryLabel}
            </a>
          )}
        </div>

        <div className="flex items-center gap-2.5 sm:hidden">
          <a
            href={primaryHref}
            className="btn-primary px-3.5 py-1.5 text-body-13 font-[510]"
          >
            {primaryLabel}
          </a>
          <button
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-field border border-hairline-strong text-ink-secondary transition-colors hover:text-ink"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {menuOpen ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <path d="M4 7h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <div
        className="grid overflow-hidden transition-[grid-template-rows] duration-300 ease-signal sm:hidden"
        style={{ gridTemplateRows: menuOpen ? "1fr" : "0fr" }}
      >
        <div className="min-h-0">
          <div className="px-6 pb-4">
            {visibleLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center border-b border-hairline py-3 text-body-15 text-ink-secondary transition-colors last:border-0 hover:text-ink"
              >
                {link.label}
              </a>
            ))}
            {!isAuthenticated && (
              <a
                href={secondaryHref}
                onClick={() => setMenuOpen(false)}
                className="flex items-center border-b border-hairline py-3 text-body-15 text-ink-secondary transition-colors hover:text-ink"
              >
                {secondaryLabel}
              </a>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
