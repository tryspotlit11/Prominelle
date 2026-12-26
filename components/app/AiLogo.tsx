"use client";

import Favicon from "@/components/home/Favicon";

/* The real mark of each AI app, taken from the app's own site icon (the
   same way every brand logo in Prominelle is shown). Google AI Mode lives on
   google.com, so its mark is Google's; the label next to it names the mode.
   One place for this, so the report, the answer modal, the scan screen and
   the pricing page always show the same three logos. */

export const AI_SITE: Record<string, string> = {
  chatgpt: "chatgpt.com",
  google_ai_mode: "google.com",
  gemini: "gemini.google.com",
};

export const AI_NAME: Record<string, string> = {
  chatgpt: "ChatGPT",
  google_ai_mode: "Google AI Mode",
  gemini: "Gemini",
};

export default function AiLogo({ engine, size = 16, className = "" }: { engine: string; size?: number; className?: string }) {
  const site = AI_SITE[engine];
  if (!site) return null;
  return <Favicon domain={site} size={size} className={`!rounded-full ${className}`} />;
}

/** The three logos in a row: "asked in all three". Side by side, not
    overlapped: at 16px an overlap hides the marks. */
export function AiLogoStack({ size = 18 }: { size?: number }) {
  return (
    <span role="img" className="inline-flex items-center gap-1" aria-label="ChatGPT, Google AI Mode and Gemini">
      {Object.keys(AI_SITE).map((e) => (
        <AiLogo key={e} engine={e} size={size} />
      ))}
    </span>
  );
}
