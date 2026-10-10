"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";

/* Both renderers are code-split: neither the 2D canvas nor three.js (~320kB)
   is in any page's first-load bundle. Nothing renders until the page has
   finished loading and the main thread is idle — the hero's CSS light is
   already there, and the planet rises in (.globe-gl) when its first frame
   is drawn. So the globe never competes with the headline, the input or
   hydration for the CPU.

   WebGL only where it pays off: `gl` pages, a wide viewport, a fine pointer,
   no Save-Data, no reduced-motion. Everyone else — phones included — gets
   the Canvas 2D globe with the same framing, which also takes over if the
   WebGL context is lost. */
const GlobeGL = dynamic(() => import("@/components/home/GlobeGL"), { ssr: false });
const RadarGlobe = dynamic(() => import("@/components/home/RadarGlobe"), { ssr: false });

type Props = {
  className?: string;
  horizon?: number;
  scale?: number;
  arcLift?: number;
  /** Allow the three.js planet (homepage). Otherwise always Canvas 2D. */
  gl?: boolean;
};

type Nav = Navigator & { connection?: { saveData?: boolean } };

function canUseGL() {
  if (window.innerWidth < 900) return false;
  if (!window.matchMedia("(pointer: fine)").matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if ((navigator as Nav).connection?.saveData) return false;
  try {
    const probe = document.createElement("canvas");
    const ctx = probe.getContext("webgl2") || probe.getContext("webgl");
    (ctx as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(ctx);
  } catch {
    return false;
  }
}

/* after `load`, then the next idle slot (with a ceiling so it still shows) */
function whenIdle(cb: () => void) {
  let cancel = () => {};
  const idle = () => {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(cb, { timeout: 2500 });
      cancel = () => window.cancelIdleCallback(id);
    } else {
      const id = window.setTimeout(cb, 300);
      cancel = () => window.clearTimeout(id);
    }
  };
  if (document.readyState === "complete") idle();
  else {
    window.addEventListener("load", idle, { once: true });
    cancel = () => window.removeEventListener("load", idle);
  }
  return () => cancel();
}

/* Phones get one painted frame instead of a 60fps loop over a canvas taller
   than their screen: identical composition, no battery drain, no jank while
   the reader scrolls. */
function shouldStill() {
  return (
    window.innerWidth < 900 ||
    !window.matchMedia("(pointer: fine)").matches ||
    Boolean((navigator as Nav).connection?.saveData)
  );
}

export default function HeroGlobe({ gl = false, ...props }: Props) {
  const [mode, setMode] = useState<"pending" | "gl" | "2d" | "still">("pending");
  const fail = useCallback(() => setMode("2d"), []);

  useEffect(
    () => whenIdle(() => setMode(gl && canUseGL() ? "gl" : shouldStill() ? "still" : "2d")),
    [gl],
  );

  if (mode === "gl") return <GlobeGL {...props} onFail={fail} />;
  if (mode === "pending") return null;
  return <RadarGlobe {...props} still={mode === "still"} />;
}
