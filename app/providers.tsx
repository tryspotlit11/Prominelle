"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { ReactLenis, type LenisRef } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AmbientField from "@/components/sections/AmbientField";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

/* Header height — anchor links land below the fixed navbar. */
const ANCHOR_OFFSET = -84;

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<LenisRef>(null);
  const pathname = usePathname();

  /* One RAF loop for the whole page: gsap.ticker drives Lenis, then
     immediately updates ScrollTrigger so scrub animations see the new
     scroll position in the same frame.

     Requires autoRaf:false below — otherwise Lenis also runs its own loop
     and every frame gets stepped twice (twitchy scroll).

     Calling ScrollTrigger.update() here (every frame) is more reliable than
     lenis.on("scroll", ...) because the Lenis scroll event fires inside
     lenis.raf(), while ST tween advancement has already happened for this
     frame. Doing it in the ticker callback ensures the order is always:
     advance Lenis → update ST targets → advance ST tweens (next frame). */
  useEffect(() => {
    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
      ScrollTrigger.update();
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(update);
    };
  }, []);

  /* Webfont swap re-flows every line box; remeasure once when it lands. */
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /* App Router keeps the old offset across navigations, and cross-page
     /#checker links need scrolling after the target page mounts. */
  useEffect(() => {
    const lenis = lenisRef.current?.lenis;
    if (!lenis) return;
    const { hash } = window.location;
    if (hash) {
      requestAnimationFrame(() =>
        lenis.scrollTo(hash, { offset: ANCHOR_OFFSET }),
      );
    } else {
      lenis.scrollTo(0, { immediate: true });
    }
    ScrollTrigger.refresh();
  }, [pathname]);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        duration: 1.05,
        smoothWheel: true,
        syncTouch: false,
        touchMultiplier: 1.4,
        anchors: { offset: ANCHOR_OFFSET },
      }}
    >
      <MotionConfig reducedMotion="user">
        {/* domAnimation (~19kB) covers whileInView/gestures but NOT layout
            animations — nothing in this app uses <m.div layout>. */}
        <LazyMotion features={domAnimation} strict>
          {/* inside ReactLenis so useLenis() can read scroll + velocity */}
          <AmbientField />
          {children}
        </LazyMotion>
      </MotionConfig>
    </ReactLenis>
  );
}
