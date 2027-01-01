import { ogSize, shortlistCard } from "@/components/shortlists/og";
import { benchmarks } from "@/lib/shortlists/benchmarks";

export const alt = "What is a good AI visibility score? Benchmarks by Prominelle";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  const b = benchmarks();
  return shortlistCard(
    "What is a good AI visibility score?",
    [`${b.perAnswer} tools in a usual answer`, `${b.always} of ${b.tools} tools named every time`],
    `${b.answers} real ChatGPT answers · free data`,
  );
}
