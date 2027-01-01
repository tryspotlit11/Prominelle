"use client";

import dynamic from "next/dynamic";

/* Tools that run fully in the browser. Each one loads only on its own page. */
const loading = () => <div className="surface-premium mx-auto h-80 w-full max-w-3xl animate-pulse rounded-[22px]" />;

const MAP = {
  "word-counter": dynamic(() => import("./widgets/WordCounter"), { loading }),
  "serp-snippet-generator": dynamic(() => import("./widgets/SnippetGenerator"), { loading }),
  "robots-txt-generator": dynamic(() => import("./widgets/RobotsGenerator"), { loading }),
  "google-location-changer": dynamic(() => import("./widgets/LocationChanger"), { loading }),
  "ai-traffic-filter": dynamic(() => import("./widgets/AiTrafficFilter"), { loading }),
  "ai-bot-log-analyzer": dynamic(() => import("./widgets/BotLog"), { loading }),
  "prompt-calculator": dynamic(() => import("./widgets/Calculators").then((m) => m.PromptCalculator), { loading }),
};

export default function Widget({ slug }: { slug: string }) {
  const W = MAP[slug as keyof typeof MAP];
  return W ? <W /> : null;
}
