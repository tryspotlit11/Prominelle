import { ogSize, shortlistCard } from "@/components/shortlists/og";
import { study } from "@/lib/shortlists/study";

export const alt = "Which sites does ChatGPT use to recommend software? A Prominelle study";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  const s = study();
  return shortlistCard(
    "Which sites does ChatGPT use to recommend software?",
    [`${s.freshShare}% registered in 2026`, "Reddit, G2, Capterra: 0"],
    `${s.answers} real ChatGPT answers · ${s.sites.length} sites · free data`,
  );
}
