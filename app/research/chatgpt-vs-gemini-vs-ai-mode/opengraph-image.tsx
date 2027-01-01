import { ogSize, shortlistCard } from "@/components/shortlists/og";
import { ENGINE_STUDY as d } from "@/lib/engine-study";

export const alt = "Do ChatGPT, Gemini and Google AI Mode recommend the same tools? A Prominelle study";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return shortlistCard(
    "ChatGPT vs Gemini vs Google AI Mode",
    [`${d.brandSpread.one}% of tools named by one app only`, `${d.brandSpread.three}% named by all three`],
    `${d.answers} real answers · free data`,
  );
}
