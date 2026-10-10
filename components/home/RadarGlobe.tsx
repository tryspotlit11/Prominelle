"use client";

import { useEffect, useRef } from "react";
import { addTick, now, removeTick } from "@/lib/ticker";

/* The homepage's one 3D moment: the top of a dotted planet, seen from above,
   with a radar sweep turning around its pole.

   It is the product in one picture. Dots are the web's pages; the sweep is a
   scan; the few nodes that ping when the beam crosses them are the sources an
   AI answer actually gets built from, and their signal arcs up toward the
   report. Nothing here is decoration for its own sake, so it can stay quiet.

   Canvas 2D rather than WebGL: ~2k points is nothing for a 2D context, it has
   no context-loss edge cases, and it degrades to a single still frame for
   reduced motion. Static layers (planet body, rim light, horizon glow, radar
   rings) are painted once per resize into an offscreen canvas; each frame
   only draws the dots, pings and arcs on top of it. Drawing stops whenever
   the canvas is off screen. */

const POINTS = 2200;
const TILT = 0.56; // how far the pole leans toward the viewer (radians)
const SPIN = 0.018; // planet rotation, rad/s
const SWEEP = 0.55; // radar beam, rad/s
const TRAIL = 1.35; // how long the beam's phosphor lingers, in radians
const DPR_CAP = 2;

type Props = {
  className?: string;
  /** Distance in CSS px from the canvas top to the planet's horizon. */
  horizon?: number;
  /** Planet radius as a fraction of canvas width (clamped). */
  scale?: number;
  /** Arcs from pinged sources up to this point above the horizon (px). */
  arcLift?: number;
  /** Paint one frame and stop (phones, Save-Data) — same look, no loop. */
  still?: boolean;
};

type Arc = { x0: number; y0: number; born: number };

export default function RadarGlobe({
  className = "",
  horizon = 120,
  scale = 0.62,
  arcLift = 70,
  still = false,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduced = still || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Fibonacci sphere — even coverage with no visible seams or poles. */
    const base = new Float32Array(POINTS * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < POINTS; i++) {
      const y = 1 - ((i + 0.5) / POINTS) * 2;
      const r = Math.sqrt(1 - y * y);
      base[i * 3] = Math.cos(i * golden) * r;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = Math.sin(i * golden) * r;
    }

    /* Source nodes: a deterministic handful in the visible polar cap. */
    const nodes: number[] = [];
    for (let i = 0; i < POINTS && nodes.length < 16; i += 37) {
      const y = base[i * 3 + 1];
      if (y > 0.5 && y < 0.93) nodes.push(i);
    }
    const lastPing = new Float32Array(nodes.length).fill(-10);
    const lastAz = new Float32Array(nodes.length).fill(NaN);
    let arcs: Arc[] = [];

    let w = 0;
    let h = 0;
    let dpr = 1;
    let R = 0;
    let cx = 0;
    let cy = 0;
    const layer = document.createElement("canvas");
    const lctx = layer.getContext("2d")!;

    const cosT = Math.cos(TILT);
    const sinT = Math.sin(TILT);

    const paintStatic = () => {
      layer.width = cv.width;
      layer.height = cv.height;
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.clearRect(0, 0, w, h);

      /* dawn above the horizon — the light the whole hero sits in */
      const dawn = lctx.createRadialGradient(cx, horizon, 0, cx, horizon, Math.max(w * 0.55, 420));
      dawn.addColorStop(0, "rgba(214,227,255,0.11)");
      dawn.addColorStop(0.35, "rgba(214,227,255,0.04)");
      dawn.addColorStop(1, "rgba(214,227,255,0)");
      lctx.fillStyle = dawn;
      lctx.fillRect(0, 0, w, h);

      /* atmosphere — a thin halo hugging the planet's edge */
      const halo = lctx.createRadialGradient(cx, cy, R * 0.97, cx, cy, R * 1.09);
      halo.addColorStop(0, "rgba(190,210,255,0.2)");
      halo.addColorStop(0.25, "rgba(190,210,255,0.07)");
      halo.addColorStop(1, "rgba(190,210,255,0)");
      lctx.fillStyle = halo;
      lctx.beginPath();
      lctx.arc(cx, cy, R * 1.09, 0, Math.PI * 2);
      lctx.fill();

      /* the body — opaque, so the page behind it reads as horizon */
      const body = lctx.createLinearGradient(0, horizon, 0, horizon + R * 0.7);
      body.addColorStop(0, "#161616");
      body.addColorStop(0.3, "#0d0d0d");
      body.addColorStop(1, "#0a0a0a");
      lctx.fillStyle = body;
      lctx.beginPath();
      lctx.arc(cx, cy, R, 0, Math.PI * 2);
      lctx.fill();

      /* rim light — brightest at the top centre, dying toward the sides */
      const rim = lctx.createLinearGradient(cx - R * 0.8, 0, cx + R * 0.8, 0);
      rim.addColorStop(0, "rgba(214,227,255,0)");
      rim.addColorStop(0.5, "rgba(228,238,255,0.75)");
      rim.addColorStop(1, "rgba(214,227,255,0)");
      lctx.strokeStyle = rim;
      lctx.lineWidth = 1.2;
      lctx.beginPath();
      lctx.arc(cx, cy, R, Math.PI * 1.08, Math.PI * 1.92);
      lctx.stroke();

      /* ...and gold at the very top: the spotlight line */
      const goldRim = lctx.createLinearGradient(cx - R * 0.55, 0, cx + R * 0.55, 0);
      goldRim.addColorStop(0, "rgba(236,208,140,0)");
      goldRim.addColorStop(0.5, "rgba(255,232,170,0.95)");
      goldRim.addColorStop(1, "rgba(236,208,140,0)");
      lctx.strokeStyle = goldRim;
      lctx.lineWidth = 1.5;
      lctx.shadowColor = "rgba(255,214,130,0.5)"; /* a glow that hugs the line, not a blob */
      lctx.shadowBlur = 9;
      lctx.beginPath();
      lctx.arc(cx, cy, R, Math.PI * 1.2, Math.PI * 1.8);
      lctx.stroke();
      lctx.shadowBlur = 0;

      /* radar rings — latitude circles round the tilted pole */
      lctx.lineWidth = 1;
      for (let k = 1; k <= 5; k++) {
        const colat = k * 0.19;
        const ry = Math.cos(colat);
        const rr = Math.sin(colat);
        lctx.strokeStyle = `rgba(255,255,255,${0.09 - k * 0.011})`;
        lctx.beginPath();
        let pen = false;
        for (let s = 0; s <= 128; s++) {
          const a = (s / 128) * Math.PI * 2;
          const x = Math.cos(a) * rr;
          const z = Math.sin(a) * rr;
          const y2 = ry * cosT - z * sinT;
          const z2 = ry * sinT + z * cosT;
          if (z2 <= 0) {
            pen = false;
            continue;
          }
          const sx = cx + x * R;
          const sy = cy - y2 * R;
          if (pen) lctx.lineTo(sx, sy);
          else lctx.moveTo(sx, sy);
          pen = true;
        }
        lctx.stroke();
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      w = cv.clientWidth;
      h = cv.clientHeight;
      if (!w || !h) return;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      R = Math.min(Math.max(w * scale, 420), 1150);
      cx = w / 2;
      cy = horizon + R;
      paintStatic();
      if (!running) draw(reduced ? 6 : now() - start);
    };

    const draw = (t: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(layer, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const spin = t * SPIN;
      const cs = Math.cos(spin);
      const ss = Math.sin(spin);
      const beam = (t * SWEEP) % (Math.PI * 2);

      /* dots */
      ctx.fillStyle = "rgb(190,190,196)";
      for (let i = 0; i < POINTS; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const bz = base[i * 3 + 2];
        const x = bx * cs + bz * ss;
        const z = -bx * ss + bz * cs;
        const y2 = by * cosT - z * sinT;
        const z2 = by * sinT + z * cosT;
        if (z2 <= 0.02) continue;
        const sy = cy - y2 * R;
        if (sy > h + 2) continue;
        const sx = cx + x * R;

        /* phosphor: how recently the beam passed this dot's azimuth */
        let lag = beam - Math.atan2(z, x);
        lag = ((lag % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const glow = lag < TRAIL ? 1 - lag / TRAIL : 0;

        const depth = Math.min(z2 * 1.6, 1);
        ctx.globalAlpha = depth * (0.22 + glow * glow * 0.6);
        const s = 0.9 + depth * 0.7 + glow * 0.4;
        ctx.fillRect(sx - s / 2, sy - s / 2, s, s);
      }

      /* source nodes — ping when the beam crosses them, then send a signal */
      for (let n = 0; n < nodes.length; n++) {
        const i = nodes[n];
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const bz = base[i * 3 + 2];
        const x = bx * cs + bz * ss;
        const z = -bx * ss + bz * cs;
        const y2 = by * cosT - z * sinT;
        const z2 = by * sinT + z * cosT;
        if (z2 <= 0.05) continue;
        const sx = cx + x * R;
        const sy = cy - y2 * R;
        if (sy > h) continue;

        let lag = beam - Math.atan2(z, x);
        lag = ((lag % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        if (!Number.isNaN(lastAz[n]) && lag < lastAz[n] && t - lastPing[n] > 2) {
          lastPing[n] = t;
          if (!reduced && arcs.length < 6) arcs.push({ x0: sx, y0: sy, born: t });
        }
        lastAz[n] = lag;

        const age = t - lastPing[n];
        const lit = age >= 0 && age < 3 ? 1 - age / 3 : 0;
        ctx.globalAlpha = 0.45 + lit * 0.55;
        ctx.fillStyle = "rgb(236,208,140)";
        ctx.beginPath();
        ctx.arc(sx, sy, 1.6 + lit * 0.8, 0, Math.PI * 2);
        ctx.fill();

        if (age >= 0 && age < 1.6) {
          const p = age / 1.6;
          ctx.globalAlpha = (1 - p) * 0.55;
          ctx.strokeStyle = "rgb(236,208,140)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(sx, sy, 3 + p * 16, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      /* signal arcs — a short bright head travelling up to the report */
      const tx = cx;
      const ty = horizon - arcLift;
      arcs = arcs.filter((a) => t - a.born < 2.4);
      for (const a of arcs) {
        const p = Math.min((t - a.born) / 1.8, 1);
        const mx = (a.x0 + tx) / 2;
        const my = Math.min(a.y0, ty) - 90;
        const fade = t - a.born > 1.8 ? 1 - (t - a.born - 1.8) / 0.6 : 1;
        const steps = 22;
        const head = p;
        const tail = Math.max(0, p - 0.35);
        ctx.lineWidth = 1.1;
        for (let s = 0; s < steps; s++) {
          const u0 = tail + ((head - tail) * s) / steps;
          const u1 = tail + ((head - tail) * (s + 1)) / steps;
          const q = (u: number) => [
            (1 - u) * (1 - u) * a.x0 + 2 * (1 - u) * u * mx + u * u * tx,
            (1 - u) * (1 - u) * a.y0 + 2 * (1 - u) * u * my + u * u * ty,
          ];
          const [x0, y0] = q(u0);
          const [x1, y1] = q(u1);
          ctx.globalAlpha = (s / steps) * 0.7 * fade;
          ctx.strokeStyle = "rgb(214,227,255)";
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
    };

    let running = false;
    let visible = false;
    let start = 0;
    const tick = () => draw(now() - start);
    const play = () => {
      if (running || reduced || !visible || document.hidden) return;
      running = true;
      addTick(tick);
    };
    const pause = () => {
      if (!running) return;
      running = false;
      removeTick(tick);
    };

    start = now() - 4; // open mid-sweep, not on an empty frame
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) play();
      else pause();
    });
    io.observe(cv);

    const onVis = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVis);

    if (reduced) draw(6);

    return () => {
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [horizon, scale, arcLift, still]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`globe-gl pointer-events-none block h-full w-full ${className}`}
    />
  );
}
