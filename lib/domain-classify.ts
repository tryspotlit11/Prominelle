export type DomainCategory =
  | "social-media"
  | "community"
  | "brand"
  | "encyclopedia"
  | "news"
  | "blog"
  | "government"
  | "education"
  | "video"
  | "competitor"
  | "directory"
  | "review"
  | "unclassified";

const DOMAIN_MAP: Record<string, DomainCategory> = {
  "twitter.com": "social-media",
  "x.com": "social-media",
  "facebook.com": "social-media",
  "linkedin.com": "social-media",
  "instagram.com": "social-media",
  "tiktok.com": "social-media",
  "threads.net": "social-media",
  "pinterest.com": "social-media",

  "reddit.com": "community",
  "quora.com": "community",
  "stackoverflow.com": "community",
  "stackexchange.com": "community",
  "producthunt.com": "community",
  "indiehackers.com": "community",
  "news.ycombinator.com": "community",
  "dev.to": "community",
  "hashnode.com": "community",

  "wikipedia.org": "encyclopedia",
  "en.wikipedia.org": "encyclopedia",
  "britannica.com": "encyclopedia",

  "techcrunch.com": "news",
  "theverge.com": "news",
  "wired.com": "news",
  "bbc.com": "news",
  "bbc.co.uk": "news",
  "cnn.com": "news",
  "reuters.com": "news",
  "bloomberg.com": "news",
  "forbes.com": "news",
  "businessinsider.com": "news",
  "nytimes.com": "news",
  "wsj.com": "news",
  "theguardian.com": "news",
  "venturebeat.com": "news",
  "zdnet.com": "news",
  "arstechnica.com": "news",
  "engadget.com": "news",
  "mashable.com": "news",
  "thenextweb.com": "news",
  "semafor.com": "news",

  "youtube.com": "video",
  "vimeo.com": "video",
  "twitch.tv": "video",

  "g2.com": "review",
  "capterra.com": "review",
  "trustpilot.com": "review",
  "yelp.com": "review",
  "tripadvisor.com": "review",
  "glassdoor.com": "review",
  "trustradius.com": "review",
  "getapp.com": "review",
  "softwareadvice.com": "review",
  "alternativeto.net": "review",
  "sourceforge.net": "review",

  "crunchbase.com": "directory",
  "angel.co": "directory",
  "clutch.co": "directory",
  "goodfirms.co": "directory",
  "saashub.com": "directory",
  "toolify.ai": "directory",
  "theresanaiforthat.com": "directory",
  "futurepedia.io": "directory",
  "topai.tools": "directory",

  "medium.com": "blog",
  "substack.com": "blog",
  "ghost.org": "blog",
  "wordpress.com": "blog",
  "hubspot.com": "blog",
};

export function classifyDomain(
  domain: string,
  competitors?: string[],
): DomainCategory {
  const lower = domain.toLowerCase();

  if (DOMAIN_MAP[lower]) return DOMAIN_MAP[lower];

  const parts = lower.split(".");
  if (parts.length > 2) {
    const parent = parts.slice(-2).join(".");
    if (DOMAIN_MAP[parent]) return DOMAIN_MAP[parent];
  }

  if (lower.endsWith(".gov") || lower.endsWith(".gov.uk")) return "government";
  if (lower.endsWith(".edu") || lower.endsWith(".ac.uk")) return "education";

  if (competitors) {
    for (const c of competitors) {
      const slug = c.toLowerCase().replace(/\s+/g, "");
      if (lower.includes(slug)) return "competitor";
    }
  }

  if (/\b(blog|medium|substack|ghost|wordpress)\b/.test(lower)) return "blog";
  if (/\b(forum|community|discuss)\b/.test(lower)) return "community";
  if (/\b(news|press|journal|times|post|herald|gazette)\b/.test(lower))
    return "news";
  if (/\b(review|compare|versus|rating)\b/.test(lower)) return "review";
  if (/\b(list|directory|hub|finder|best|top)\b/.test(lower))
    return "directory";
  if (/\b(wiki)\b/.test(lower)) return "encyclopedia";

  return "unclassified";
}

export const CATEGORY_LABELS: Record<DomainCategory, string> = {
  "social-media": "Social Media",
  community: "Community / Forum",
  brand: "Brand",
  encyclopedia: "Encyclopedia",
  news: "News / Media",
  blog: "Blogs / Personal",
  government: "Government / NGO",
  education: "Education",
  video: "Video",
  competitor: "Competitor",
  directory: "Directory / Listing",
  review: "Review Platform",
  unclassified: "Unclassified",
};
