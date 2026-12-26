import { ogSize, shortlistCard } from "@/components/shortlists/og";
import { shortlistStats } from "@/lib/shortlists";

export const alt = "The best SaaS and AI tools, according to ChatGPT";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  const { answers, topics } = shortlistStats();
  return shortlistCard("The best SaaS and AI tools, according to ChatGPT", ["AI tools", "CRM", "Marketing", "Ecommerce"], `${answers} real answers, ${topics} categories`);
}
