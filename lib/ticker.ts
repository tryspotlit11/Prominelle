/* One requestAnimationFrame loop shared by every canvas on the page — the
   tiny slice of gsap.ticker the globes actually used, without shipping GSAP
   to pages that don't otherwise need it. The loop only runs while at least
   one callback is registered. */

type Tick = (time: number) => void;

const subs = new Set<Tick>();
let raf = 0;
const origin = typeof performance !== "undefined" ? performance.now() : 0;

/** Seconds since the module loaded (same role as gsap.ticker.time). */
export const now = () => (performance.now() - origin) / 1000;

const loop = () => {
  const t = now();
  subs.forEach((fn) => fn(t));
  raf = subs.size ? requestAnimationFrame(loop) : 0;
};

export function addTick(fn: Tick) {
  subs.add(fn);
  if (!raf) raf = requestAnimationFrame(loop);
}

export function removeTick(fn: Tick) {
  subs.delete(fn);
  if (!subs.size && raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}
