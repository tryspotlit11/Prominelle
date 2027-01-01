import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Lets a production build (NEXT_DIST_DIR=.next-prod) run beside a live
     `next dev` without clobbering its .next folder. */
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  /* the free authority tools read this file at run time */
  outputFileTracingIncludes: { "/api/tools/run": ["./lib/free-tools/data/domains.bin"] },
  /* Pull only the used icons/helpers out of these instead of whole packages. */
  experimental: { optimizePackageImports: ["motion", "@tiptap/react", "@floating-ui/dom"] },
  /* 12 Dec 2026 (founder): Prominelle is for B2B SaaS and app teams only;
     the agencies page is retired. */
  /* the Allow button must never sit inside another site's frame */
  async headers() {
    return [{ source: "/oauth/:path*", headers: [{ key: "X-Frame-Options", value: "DENY" }, { key: "Content-Security-Policy", value: "frame-ancestors 'none'" }] }];
  },
  async redirects() {
    /* Addresses people and AI apps guess. Only ones with a clear match; the
       rest should stay a 404. "/mcp" is the live MCP server, never redirect it. */
    const guesses: [source: string, destination: string][] = [
      ["/features", "/product/visibility"],
      ["/product", "/product/visibility"],
      ["/alternatives", "/compare"],
      ["/guides", "/blog"],
      ["/guides/:slug", "/blog/:slug"],
      ["/statistics", "/research/ai-visibility-statistics"],
      ["/ai-visibility-statistics", "/research/ai-visibility-statistics"],
      ["/chatgpt-visibility-checker", "/tools/chatgpt-visibility-checker"],
      ["/tools/chatgpt-rank-tracker", "/chatgpt-rank-tracker"],
      /* the calculator now lives only inside the payment shortlists (2 Jan 2027) */
      ["/tools/saas-payment-fee-calculator", "/shortlists/best-merchant-of-record-for-saas"],
      ["/docs/mcp", "/docs/connect-ai"],
      ["/signup", "/auth/sign-up"],
      ["/sign-up", "/auth/sign-up"],
      ["/login", "/auth/sign-in"],
      ["/sign-in", "/auth/sign-in"],
    ];
    return [
      /* The old address (Spotlit, until 26 Dec 2026). Needs its DNS record
         back to work. Left out: /api (webhooks don't follow redirects) and
         /auth (sign-in links that were already sent). */
      {
        source: "/:path((?!api/|auth/).*)",
        has: [{ type: "host", value: "(?:www\\.)?tryspotlit\\.com" }],
        destination: "https://prominelle.com/:path",
        permanent: true,
      },
      { source: "/agencies", destination: "/", permanent: true },
      ...guesses.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
};

export default nextConfig;
