import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";

export const metadata: Metadata = {
  title: "Page not found · Prominelle",
  alternates: { canonical: null },
  robots: { index: false },
};

const PLACES = [
  { href: "/", label: "Home", desc: "What Prominelle does" },
  { href: "/tools", label: "Free tools", desc: "Four checks, no signup" },
  { href: "/shortlists", label: "ChatGPT Shortlists", desc: "The tools ChatGPT recommends" },
  { href: "/docs", label: "Docs", desc: "How to use Prominelle" },
];

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto min-h-[70vh] max-w-3xl px-5 pb-24 pt-36 sm:px-6 sm:pt-44">
        <p className="text-body-15 text-ink-muted">Error 404</p>
        <h1 className="mt-3 text-display-64">This page doesn&apos;t exist.</h1>
        <p className="mt-5 max-w-[52ch] text-body-17 text-ink-secondary">The link may be old or mistyped. Try one of these instead.</p>
        <ul className="mt-10 grid gap-x-8 sm:grid-cols-2">
          {PLACES.map((p) => (
            <li key={p.href} className="border-b border-white/[0.07]">
              <Link href={p.href} className="group block py-4">
                <span className="block text-body-17 font-[500] text-ink group-hover:text-accent">{p.label}</span>
                <span className="mt-0.5 block text-body-15 text-ink-muted">{p.desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  );
}
