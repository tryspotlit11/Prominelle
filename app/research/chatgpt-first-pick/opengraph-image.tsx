import { ogSize, shortlistCard } from "@/components/shortlists/og";
import { firstPick } from "@/lib/shortlists/first-pick";

export const alt = "Which tool does ChatGPT name first? A Prominelle study";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  const f = firstPick();
  return shortlistCard(
    "Which tool does ChatGPT name first?",
    [`Changed in ${f.changed} of ${f.topics.length} categories`, `${f.onlySometimes} of ${f.tools} tools come and go`],
    `${f.answers} real ChatGPT answers · free data`,
  );
}
