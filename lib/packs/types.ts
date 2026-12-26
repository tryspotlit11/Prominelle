/* ── Gap packs: shared shapes (safe for the browser) ──────────────────
   A pack is the set of tracked questions of one kind where AI does not
   name the brand. One pack = one page on the site plus a version written
   for each other place, instead of one thin post per question.
   ───────────────────────────────────────────────────────────────────── */

export type PackId = "best" | "alternatives" | "compare" | "howto" | "fix";

export const PACKS: Record<PackId, { title: string; format: "listicle" | "alternatives" | "comparison" | "guide" }> = {
  best: { title: "Best tools questions", format: "listicle" },
  howto: { title: "How-to questions", format: "guide" },
  fix: { title: "Problem questions", format: "guide" },
  alternatives: { title: "Alternatives questions", format: "alternatives" },
  compare: { title: "Comparison questions", format: "comparison" },
};

export const isPackId = (v: unknown): v is PackId => typeof v === "string" && Object.hasOwn(PACKS, v);

export type ChannelId = "youtube" | "shorts" | "linkedin_article" | "linkedin_post" | "x_thread" | "reddit";

export const CHANNELS: {
  id: ChannelId;
  label: string;
  /** which AI reads this place; honest about weak ones */
  reads: string;
  /** what the person does themselves */
  you: string;
  open: { label: string; url: string };
}[] = [
  { id: "youtube", label: "YouTube video", reads: "Read mostly by Google’s AI; rarely by ChatGPT", you: "Best recorded by you: your screen and your voice. We write what to show and say.", open: { label: "Open YouTube Studio", url: "https://studio.youtube.com" } },
  { id: "shorts", label: "2 YouTube Shorts", reads: "Read mostly by Google’s AI", you: "Record on your phone or screen, under a minute each.", open: { label: "Open YouTube Studio", url: "https://studio.youtube.com" } },
  { id: "linkedin_article", label: "LinkedIn article", reads: "Read mostly by Copilot and Perplexity", you: "Post from your own profile and add one thing you saw yourself.", open: { label: "Open LinkedIn", url: "https://www.linkedin.com/article/new/" } },
  { id: "linkedin_post", label: "LinkedIn post", reads: "Small effect on AI; good for people", you: "Post from your own profile.", open: { label: "Open LinkedIn", url: "https://www.linkedin.com/feed/?shareActive=true" } },
  { id: "x_thread", label: "X thread", reads: "Small effect on AI (mostly Grok)", you: "Post from your own account.", open: { label: "Open X", url: "https://x.com/compose/post" } },
  { id: "reddit", label: "Reddit reply", reads: "Read by Gemini and Google’s AI", you: "Read the thread first, rewrite in your words, say you make the product.", open: { label: "Find the thread", url: "https://www.reddit.com/search/" } },
];

export const isChannel = (v: unknown): v is ChannelId => CHANNELS.some((c) => c.id === v);

/** How often one version may be rewritten (cost guard). */
export const MAX_RUNS = 6;

export interface PackQuestion {
  key: string;
  question: string;
  /** AIs that did not name the brand in the latest scan */
  missing: string[];
}

export interface Pack {
  id: PackId;
  title: string;
  questions: PackQuestion[];
  /** questions where no AI names the brand */
  unnamed: number;
  byAi: { ai: string; named: number; total: number }[];
  /** share of answers naming the brand, one point per scan, oldest first */
  trend: { date: string; share: number }[];
  rivals: { name: string; count: number }[];
  /** pages AI cited in answers that did not name the brand */
  pages: { url: string; title: string; domain: string; cited: number }[];
}

export interface Version {
  id: string;
  channel: ChannelId;
  body: string;
  liveUrl: string | null;
  liveAt: string | null;
  runs: number;
  updatedAt: string;
}

export type DoorKind = "open" | "paid" | "community" | "video" | "rival" | "ask" | "unknown";

export const DOORS: Record<DoorKind, { label: string; action: string; order: number }> = {
  open: { label: "Takes new entries", action: "Apply on their page", order: 0 },
  paid: { label: "Sells places or earns commission", action: "Offer a paid or affiliate place", order: 1 },
  community: { label: "Community thread", action: "Reply honestly", order: 2 },
  video: { label: "Video", action: "Make your own", order: 3 },
  ask: { label: "No stated way in", action: "One short email, or skip", order: 4 },
  unknown: { label: "Couldn’t read it", action: "Open and check yourself", order: 5 },
  rival: { label: "Lists its own product", action: "Skip: answer it with your page", order: 6 },
};

export interface Door {
  url: string;
  title: string;
  domain: string;
  cited: number;
  kind: DoorKind;
  /** the words on their page that gave it away */
  proof?: string;
  /** their submit / advertise / contact page */
  link?: string;
}
