import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Providers from "./providers";
import GoogleAnalytics from "@/components/site/GoogleAnalytics";
import Clarity from "@/components/site/Clarity";
import { VIEWER_HINT_SCRIPT } from "@/lib/viewer-hint";
import { siteOrigin } from "@/lib/site-url";
import { siteSchema } from "@/lib/org-schema";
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

const TITLE = "Prominelle — AI Visibility for SaaS and Online Businesses";
const DESCRIPTION =
  "Get AI to recommend your SaaS, web app or online business. See what ChatGPT, Google AI Mode and Gemini say, fix it, and check if it worked. First scan free.";

/* metadataBase makes every relative canonical / social image absolute.
   The share image comes from app/opengraph-image.tsx. */
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  /* "./" resolves to each page's own URL; pages that set `alternates`
     themselves replace this object, so they repeat their canonical. */
  alternates: { canonical: "./" },
  title: TITLE,
  description: DESCRIPTION,
  /* let Google show long text and large images from our pages */
  /* proves to Ahrefs (free site audit and backlinks) that the site is ours */
  verification: { other: { "ahrefs-site-verification": "5775d367c3c08fc5034a9d6f231a089607e80b42d45df4a2c3044a144831973d" } },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  openGraph: { type: "website", siteName: "Prominelle", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema(siteOrigin())) }} />
      </head>
      <body className="bg-bg text-ink antialiased">
        <Providers>{children}</Providers>
        <GoogleAnalytics />
        <Clarity />
      </body>
    </html>
  );
}
