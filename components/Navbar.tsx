"use client";

import { useEffect, useState } from "react";
import Logo from "@/components/Logo";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-lg shadow-[var(--shadow-sm)]"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <a href="/" className="flex items-center gap-2.5 font-bold text-[17px] tracking-[-0.02em] text-[var(--ink)]">
          <Logo size={26} />
          ReachRadar
        </a>
        <div className="flex items-center gap-7 text-sm text-[var(--ink-secondary)]">
          <a href="#how-it-works" className="nav-link hover:text-[var(--ink)] transition-colors duration-200">
            How it works
          </a>
          <a
            href="#checker"
            className="btn-gradient rounded-full px-5 py-2 text-white font-medium text-sm active:scale-[0.97]"
          >
            Check Now
          </a>
        </div>
      </div>
    </nav>
  );
}
