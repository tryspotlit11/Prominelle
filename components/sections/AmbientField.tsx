"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import gsap from "gsap";
import { VERT, FRAG } from "@/lib/signal-field.glsl";

/* The page's ambient background — a WebGL signal field. See
   lib/signal-field.glsl.ts for what the shader draws and why.

   Progressive enhancement, decided at runtime with no React state so there is
   no re-render and no hydration mismatch:

     · server / no JS / no WebGL2  → the CSS layers below render (data-field
       is absent or "css"). They are weak, but they are a floor, not the
       design.
     · WebGL2 available            → data-field="gl", CSS hides those layers
       and fades the canvas in.

   The canvas draws on gsap.ticker — the same single RAF that already drives
   Lenis — so the page never runs two animation loops. */

const DPR_CAP = 1.5; // what the award-winning sites in this category ship
const POINTER_EASE = 0.075;
const ENERGY_EASE = 0.05;

export default function AmbientField() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  /* CSS-fallback layer refs — only animated when the shader isn't running */
  const grid = useRef<HTMLDivElement>(null);
  const gridFine = useRef<HTMLDivElement>(null);
  const rake = useRef<HTMLDivElement>(null);
  const bloom = useRef<HTMLDivElement>(null);

  const velocity = useRef(0);
  const scroll = useRef(0);

  useLenis((lenis) => {
    velocity.current = lenis.velocity;
    scroll.current = lenis.scroll;
  });

  useEffect(() => {
    const cv = canvas.current;
    const host = wrap.current;
    if (!cv || !host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const gl = cv.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });

    /* No WebGL2 — hand over to the CSS layers explicitly. They start hidden
       so that a reload never flashes the fallback before the shader's first
       frame; nothing shows them unless this attribute says so. */
    const fallBackToCss = () => host.setAttribute("data-field", "css");

    if (!gl) {
      fallBackToCss();
      return;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn("[AmbientField]", gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      fallBackToCss();
      return;
    }

    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("[AmbientField]", gl.getProgramInfoLog(prog));
      fallBackToCss();
      return;
    }
    gl.useProgram(prog);

    const u = {
      res: gl.getUniformLocation(prog, "uRes"),
      time: gl.getUniformLocation(prog, "uTime"),
      pointer: gl.getUniformLocation(prog, "uPointer"),
      pointerAmp: gl.getUniformLocation(prog, "uPointerAmp"),
      energy: gl.getUniformLocation(prog, "uEnergy"),
      scroll: gl.getUniformLocation(prog, "uScroll"),
    };

    /* ── sizing ─────────────────────────────────────────────────────────
       A fullscreen fragment shader costs per device pixel, so uncapped DPR
       on a 3x phone is 9x the work for no visible gain at these amplitudes. */
    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      const nw = Math.max(1, Math.round(host.clientWidth * dpr));
      const nh = Math.max(1, Math.round(host.clientHeight * dpr));
      if (nw === w && nh === h) return;
      w = nw;
      h = nh;
      cv.width = w;
      cv.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.res, w, h);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    /* ── pointer ────────────────────────────────────────────────────────
       Eased toward the target rather than snapped, so the probe feels like it
       has weight instead of being glued to the cursor. uPointerAmp keeps it
       fully absent until the pointer is actually seen — otherwise a phantom
       bloom sits at the origin on load. */
    let px = w * 0.5;
    let py = h * 0.62;
    let tx = px;
    let ty = py;
    let amp = 0;
    let targetAmp = 0;

    const fine = window.matchMedia("(pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      tx = e.clientX * dpr;
      ty = h - e.clientY * dpr; // gl_FragCoord is y-up
      targetAmp = 1;
    };
    const onLeave = () => {
      targetAmp = 0;
    };
    if (fine && !reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }

    let energy = 0;

    const draw = (time: number) => {
      px += (tx - px) * POINTER_EASE;
      py += (ty - py) * POINTER_EASE;
      amp += (targetAmp - amp) * 0.05;

      const target = Math.min(Math.abs(velocity.current) / 26, 1);
      energy += (target - energy) * ENERGY_EASE;

      gl.uniform1f(u.time, time);
      gl.uniform2f(u.pointer, px, py);
      gl.uniform1f(u.pointerAmp, amp);
      gl.uniform1f(u.energy, energy);
      gl.uniform1f(u.scroll, scroll.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    /* Reduced motion: draw exactly one frame. The surface still has grain,
       depth and the lattice — it just doesn't move. */
    if (reduced) {
      gl.uniform1f(u.pointerAmp, 0);
      gl.uniform1f(u.energy, 0);
      gl.uniform1f(u.scroll, 0);
      gl.uniform1f(u.time, 0);
      gl.uniform2f(u.pointer, w * 0.5, h * 0.62);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      gsap.ticker.add(draw);
    }

    /* A lost context would otherwise leave a permanently black canvas over
       the page; hand back to the CSS layers instead. */
    const onLost = (e: Event) => {
      e.preventDefault();
      gsap.ticker.remove(draw);
      fallBackToCss();
    };
    cv.addEventListener("webglcontextlost", onLost);

    host.setAttribute("data-field", "gl");

    return () => {
      gsap.ticker.remove(draw);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      cv.removeEventListener("webglcontextlost", onLost);
      gl.deleteProgram(prog);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      host.removeAttribute("data-field");
    };
  }, []);

  /* ── CSS fallback drift ───────────────────────────────────────────────
     Only meaningful when the shader never started; when it did, these nodes
     are display:none and moving them is harmless but pointless, so bail. */
  useEffect(() => {
    const host = wrap.current;
    if (!host || host.getAttribute("data-field") === "gl") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let progress = 0;
    const tick = (_t: number, deltaMs: number) => {
      const dt = Math.min(deltaMs, 50) / 1000;
      progress = (progress + dt * 0.028) % 1;

      if (rake.current) {
        rake.current.style.transform = `translate3d(${(-130 + progress * 260).toFixed(2)}%, 0, 0)`;
      }
      const y = scroll.current;
      if (grid.current) {
        grid.current.style.transform = `translate3d(0, ${(-y * 0.045).toFixed(1)}px, 0)`;
      }
      if (gridFine.current) {
        gridFine.current.style.transform = `translate3d(0, ${(y * 0.022).toFixed(1)}px, 0)`;
      }
    };

    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  useEffect(() => {
    const el = bloom.current;
    const host = wrap.current;
    if (!el || !host || host.getAttribute("data-field") === "gl") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let frame = 0;
    const onMove = (e: MouseEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        el.style.setProperty("--bx", `${e.clientX}px`);
        el.style.setProperty("--by", `${e.clientY}px`);
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={wrap}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <canvas ref={canvas} className="field-canvas absolute inset-0 h-full w-full" />

      {/* CSS floor — only ever shown when the shader could not start. It is
          hidden by default rather than shown-then-replaced, because the
          swap was visible as a flash of a different background on every
          reload. The page now opens on the flat ground colour, which is
          already correct, and the field fades in over it. */}
      <div className="field-css absolute inset-0">
        <div ref={grid} className="field-grid absolute inset-x-0 -inset-y-[12%]" />
        <div ref={gridFine} className="field-grid-fine absolute inset-x-0 -inset-y-[8%]" />
        <div className="absolute inset-y-0 left-0 w-full overflow-hidden">
          <div ref={rake} className="field-rake absolute inset-y-0 -left-1/2 w-[200%]" />
        </div>
        <div className="field-horizon absolute left-1/2 top-[-22vh] h-[66vh] w-[126vw] -translate-x-1/2 blur-[140px]" />
        <div ref={bloom} className="field-bloom absolute inset-0" />
        <div className="field-vignette absolute inset-0" />
      </div>
    </div>
  );
}
