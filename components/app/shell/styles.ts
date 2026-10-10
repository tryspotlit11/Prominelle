/* Shared class strings for the signed-in app.

   Why not .btn-primary / .btn-ghost from globals.css: those carry a 180ms
   transform + glow transition and sit outside @layer, so utilities can't
   calm them down. The app is a still, flat work tool — colour-only hover,
   150ms at most.

   Why an explicit focus ring: the global :focus-visible ring is a 22%-alpha
   accent on near-black (about 1.4:1), which fails non-text contrast. The
   global rule is unlayered, so the override needs the important modifier. */

export const focusRing =
  "focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-accent!";

/* For items inside scroll containers / menus, where an outset ring clips. */
export const focusRingInset =
  "focus-visible:outline-2! focus-visible:-outline-offset-2! focus-visible:outline-accent!";

export const btnPrimary = `inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] bg-action px-4 text-body-13 font-[550] text-action-ink transition-colors duration-150 hover:bg-white ${focusRing}`;

export const btnSecondary = `inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] border border-white/[0.1] px-4 text-body-13 font-[500] text-ink transition-colors duration-150 hover:border-white/[0.16] hover:bg-white/[0.05] ${focusRing}`;

/* Standalone text link (panel headers, card footers). Padded to a 36px
   target without looking like a button. */
export const textLink = `-mx-2 inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-body-13 font-[500] text-accent transition-colors duration-150 hover:text-accent-hover ${focusRing}`;

/* The one panel surface used across the app. */
export const panelSurface =
  "rounded-[16px] border border-white/[0.07] bg-white/[0.02]";
