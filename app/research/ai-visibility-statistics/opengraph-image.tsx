import { ogSize, shortlistCard } from "@/components/shortlists/og";
import { statGroups } from "@/lib/visibility-stats";

export const alt = "AI visibility statistics, each with its original source";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  const groups = statGroups();
  return shortlistCard(
    "AI visibility statistics",
    ["38% of AI Overview sources rank in Google’s top 10", "8% vs 15% clicks"],
    `${groups.flatMap((g) => g.stats).length} numbers, each with its original source`,
  );
}
