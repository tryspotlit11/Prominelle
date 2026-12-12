import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Lets a production build (NEXT_DIST_DIR=.next-prod) run beside a live
     `next dev` without clobbering its .next folder. */
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  /* Pull only the used icons/helpers out of these instead of whole packages. */
  experimental: { optimizePackageImports: ["motion", "@tiptap/react", "@floating-ui/dom"] },
  /* 12 Dec 2026 (founder): Spotlit is for B2B SaaS and app teams only;
     the agencies page is retired. */
  async redirects() {
    return [{ source: "/agencies", destination: "/", permanent: true }];
  },
};

export default nextConfig;
