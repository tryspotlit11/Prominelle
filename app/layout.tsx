import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Providers from "./providers";
import "./globals.css";

/* `axes: ["opsz"]` is load-bearing — next/font drops every non-wght axis
   unless it's listed explicitly, which makes font-optical-sizing a no-op. */
const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-var",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ReachRadar — See Which Sources Control Your AI Visibility",
  description:
    "AI answers are built from a handful of sources. See which domains control your category, where you're missing, and what to fix. Free scan.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="bg-bg text-ink antialiased">
        {/* If JS never arrives: motion's initial={{opacity:0}} would strand
            content, and the ambient field — which now starts hidden so a
            reload can't flash the wrong background — would never be shown
            by the script that normally reveals it. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;visibility:visible!important;transform:none!important;filter:none!important}.field-css{opacity:1!important}`}</style>
        </noscript>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
