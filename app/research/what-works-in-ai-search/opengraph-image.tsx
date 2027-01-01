import { ogSize, shortlistCard } from "@/components/shortlists/og";
import { VERDICTS } from "@/lib/what-works";

export const alt = "What works in AI search, and what doesn't";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return shortlistCard("What works in AI search?", VERDICTS.map((v) => `${v.title}: ${v.items.length} tactics`).slice(0, 3), "Every verdict with its source");
}
