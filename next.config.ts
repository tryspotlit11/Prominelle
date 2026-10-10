import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Lets a production build (NEXT_DIST_DIR=.next-prod) run beside a live
     `next dev` without clobbering its .next folder. */
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
