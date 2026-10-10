import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Providers from "./providers";
import { VIEWER_HINT_SCRIPT } from "@/lib/viewer-hint";
import "./globals.css";

/* wght axis only. The opsz axis (optical sizing) made the preloaded file
   73kB vs ~48kB and pushed LCP back on slow connections; the display
   tokens' negative tracking already does most of what the display cut did.
   Re-add `axes: ["opsz"]` only with a measured Lighthouse run. */
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-var",
  display: "swap",
  /* only used for small labels and code — not worth competing with Inter
     for bandwidth on first load */
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  title: "Spotlit — See Why AI Recommends Your Competitors",
  description:
    "Free AI visibility scan. See the questions buyers ask AI, every page the answers were built from, and where to get listed first. Free account, no card.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    /* suppressHydrationWarning: the head script below sets data-auth on
       <html> before React loads (lib/viewer-hint.ts) */
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: VIEWER_HINT_SCRIPT }} />
      </head>
      <body className="bg-bg text-ink antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
