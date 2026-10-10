"use client";

import { usePathname } from "next/navigation";
import { LazyMotion, MotionConfig } from "motion/react";

/* Motion's animation features (~19kB) are fetched after hydration instead of
   riding in every page's first-load bundle. `m.*` components render their
   SSR state until they arrive, which is a fraction of a second.
   domAnimation covers whileInView/gestures but NOT layout animations —
   nothing in this app uses <m.div layout>. */
const loadFeatures = () => import("@/lib/motion-features").then((mod) => mod.default);

/* No smooth-scroll library and no global animation ticker any more (retired
   26 Sep for Lighthouse): native scrolling is the fastest and most
   accessible there is — it respects keyboard, find-in-page, reduced motion
   and OS scroll physics. Anchor offsets and smooth anchor scrolling are CSS
   (scroll-padding-top / scroll-behavior in globals.css). The one pinned
   scroll story (AnswerStory) loads GSAP itself, on desktop only. */
export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  /* The signed-in app is a work tool: reducedMotion="always" makes every
     motion component render its end state immediately. */
  return (
    <MotionConfig reducedMotion={pathname.startsWith("/app") || pathname === "/demo" ? "always" : "user"}>
      <LazyMotion features={loadFeatures} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
