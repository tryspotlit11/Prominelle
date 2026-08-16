import { tavilySearch } from "./tavily";
import { fetchSiteSignal, signalText, type SiteSignal } from "./site";

/* What we need to ask good questions about a brand.

   Competitors are deliberately NOT here any more. Asking a model to recall
   a brand's rivals is ungrounded generation, and it behaved accordingly —
   inventing "RankDots" for ahrefs.com while missing Semrush and Moz. The
   scan now harvests competitors from the first category answer instead, so
   a name can only enter the set if a model actually printed it.

   `audience` and `feature` exist to make the questions specific. Every
   published prompt-design source agrees a bare "best {category} tools" is
   the weakest prompt you can run; the modifier is the whole difference. */
export interface BrandInfo {
  brandName: string;
  category: string;
  /** who the site says it's for — "small business", "marketing agencies" */
  audience: string;
  /** the product's own vocabulary — "backlink analysis", "rank tracking" */
  feature: string;
  /** true when the homepage answered; false means we fell back to search */
  fromSite: boolean;
}

const SEPARATORS = /\s*[|—–\-:·•]\s*/;

const GENERIC_CATEGORIES = new Set([
  "software",
  "tools",
  "tool",
  "platform",
  "app",
  "apps",
  "solution",
  "solutions",
  "service",
  "services",
  "technology",
  "saas",
  "product",
  "products",
  "business",
  "marketing",
  "website",
  "online",
]);

export function cleanDomain(domain: string): string {
  return domain
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "")
    .trim()
    .toLowerCase();
}

export async function deriveBrandInfo(domain: string): Promise<BrandInfo> {
  const host = cleanDomain(domain);

  /* 1 · the brand's own homepage — free, and it already states the answer */
  const site = await fetchSiteSignal(host);

  let context = "";
  if (site.ok) {
    context = signalText(site, host);
  } else {
    /* 2 · homepage blocked us. Fall back to one search — the old behaviour,
       now only on the unhappy path rather than every scan. */
    const search = await tavilySearch(
      `What is ${host}? What does it do and who is it for?`,
      5,
      "basic",
    );
    if (!search.answer) {
      throw new Error(
        `Could not read ${host} — the site is unreachable and search returned nothing.`,
      );
    }
    context = `DOMAIN: ${host}\nDESCRIPTION: ${search.answer}`;
  }

  const viaLlm = await extractWithLlm(context, host);
  if (viaLlm) return { ...viaLlm, fromSite: site.ok };

  return { ...extractHeuristically(site, context, host), fromSite: site.ok };
}

/* ── LLM path ────────────────────────────────────────────────
   Grounded (it reads the site text, it doesn't recall), constrained
   (told to reject the generic bucket), and shown one hard negative —
   which anchors granularity far better than an instruction alone. */
async function extractWithLlm(
  context: string,
  host: string,
): Promise<Omit<BrandInfo, "fromSite"> | null> {
  try {
    const { ungroundedQuery } = await import("./gemini");

    const prompt = `You are reading a company's own website copy. Extract four fields.

${context}

Respond with ONLY this JSON, no other text:
{"brandName":"...","category":"...","audience":"...","feature":"..."}

Rules:
- brandName: the product name people say out loud, not the domain.
- category: the specific product category, 2-4 words. It must be narrow
  enough that a buyer could shortlist competitors from it.
  BAD: "software", "tools", "marketing", "SaaS" — these are too broad.
  GOOD: "SEO tools", "email marketing", "project management", "CRM".
  Example: for ahrefs.com the answer is "SEO tools", NOT "software".
- audience: who the site says it serves, 2-5 words, phrased as a buyer
  would ("small business owners", "marketing agencies", "remote engineering
  teams"). If the site does not say, use "small businesses".
- feature: one concrete capability the product leads with, 1-4 words, taken
  from the site's own wording ("backlink analysis", "email automation").
  If unclear, repeat the category.`;

    const raw = await ungroundedQuery(prompt);
    const json = raw.match(/\{[\s\S]*\}/);
    if (!json) return null;

    const parsed = JSON.parse(json[0]) as Record<string, unknown>;
    const brandName = str(parsed.brandName);
    const category = str(parsed.category);
    if (!brandName || !category) return null;

    /* the model still hands back "software" sometimes — reject rather than
       ship a question about "the best software tools" */
    if (isGeneric(category)) return null;

    return {
      brandName,
      category: category.toLowerCase(),
      audience: str(parsed.audience).toLowerCase() || "small businesses",
      feature: str(parsed.feature).toLowerCase() || category.toLowerCase(),
    };
  } catch {
    /* no LLM key configured, or it returned something unparseable */
    return null;
  }
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function isGeneric(category: string): boolean {
  const words = category
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9&]/g, ""))
    .filter(Boolean);
  return words.length === 0 || words.every((w) => GENERIC_CATEGORIES.has(w));
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/* "AI Marketing Platform Powered by Big Data" → "AI Marketing".
   The generic noun and everything trailing it is positioning copy; the
   words before it are the category. */
const GENERIC_TAIL =
  /\s+(?:tools?|software|platform|solutions?|services?|apps?|suite|system)\b[\s\S]*$/i;

function trimGenericTail(part: string): string {
  const trimmed = part.replace(GENERIC_TAIL, "").trim();
  /* if trimming left nothing, the part WAS the generic noun */
  return trimmed.length >= 3 ? trimmed : "";
}

/* Leading filler a title or sentence puts in front of the category:
   "Stripe is a financial services platform" → "financial services" */
const LEADING_FILLER =
  /^(?:is|are|was|a|an|the|your|our|my|best|top|leading|world's|#?\d+)\s+/i;

/* Where a headline stops naming the category and starts selling:
   "AI workspace that works for you" → "AI workspace"
   `and` and `&` are deliberately absent — "Email & SMS Marketing" is one
   category, not two. */
const SELLING_POINT =
  /\s+(?:that|which|who|where|when|because|so|built|designed|powered|made|helps?|lets?|to|for|with|from)\b[\s\S]*$/i;

/* schema.org's applicationCategory is a fixed enum — "BusinessApplication",
   "FinanceApplication" — so it names a bucket, never a market. */
const SCHEMA_ENUM = /(?:application|^web$|^mobile$|^desktop$)/i;

function sanitizeCategory(raw: string): string {
  let s = raw.trim().replace(/[.,;:!?]+$/, "");

  let previous = "";
  while (s !== previous) {
    previous = s;
    s = s.replace(LEADING_FILLER, "").trim();
  }

  s = s.replace(SELLING_POINT, "").trim();
  s = trimGenericTail(s) || s;

  const words = s.split(/\s+/).filter(Boolean);
  if (words.length === 0 || words.length > 5) return "";
  if (s.length < 3 || s.length > 40) return "";
  if (isGeneric(s)) return "";
  return s.toLowerCase();
}

/* ── Heuristic path ──────────────────────────────────────────
   Runs when no LLM key is configured, which is the current default. Title
   tags are written to a strong convention — "Brand — What It Is" — so the
   split does most of the work. */
function extractHeuristically(
  site: SiteSignal,
  context: string,
  host: string,
): Omit<BrandInfo, "fromSite"> {
  const base = host.replace(/\.\w+$/, "").replace(/[-_]/g, " ");
  const fallbackName = base.charAt(0).toUpperCase() + base.slice(1);

  const titleParts = site.title.split(SEPARATORS).filter(Boolean);

  /* brand: the title segment that reads like a name — short, and matching
     the domain when we can tell */
  let brandName = fallbackName;
  for (const part of titleParts) {
    const words = part.split(/\s+/);
    if (words.length <= 3 && part.length <= 28) {
      const compact = part.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (compact && base.replace(/[^a-z0-9]/g, "").includes(compact.slice(0, 4))) {
        brandName = part;
        break;
      }
    }
  }

  /* category: title tags follow a strong convention — "Brand | What It Is
     Platform" — so the descriptive half, with the generic noun trimmed off
     its end, is usually the category verbatim.
     "Email & SMS Marketing Platform" → "email & sms marketing" */
  const isBrandPart = (p: string) =>
    normalize(p) === normalize(brandName) || normalize(p) === normalize(base);

  let category = "";
  if (site.schemaCategory && !SCHEMA_ENUM.test(site.schemaCategory)) {
    category = sanitizeCategory(site.schemaCategory);
  }
  if (!category) {
    for (const part of titleParts) {
      if (isBrandPart(part)) continue;
      const candidate = sanitizeCategory(part);
      if (candidate) {
        category = candidate;
        break;
      }
    }
  }
  if (!category) {
    /* last resort: the "<something> platform/software" phrase in the copy */
    const m = context.match(
      /\b([a-z][a-z\s&-]{2,32}?)\s+(?:tools?|software|platform|solutions?)\b/i,
    );
    if (m) category = sanitizeCategory(m[1]);
  }
  if (!category) category = "software";

  /* audience: sites announce this with "for X" more often than not */
  const audienceMatch = context.match(
    /\bfor\s+((?:[A-Za-z&-]+\s+){0,3}(?:businesses?|teams?|agencies|companies|startups|marketers|developers|creators|stores|brands|owners|professionals))\b/i,
  );
  const audience = audienceMatch
    ? audienceMatch[1].replace(/\s+/g, " ").trim().toLowerCase()
    : "small businesses";

  /* feature: nav labels are the product's own capability vocabulary */
  const navFeature = site.nav.find(
    (n) =>
      /\b(checker|tracker|audit|analytics|automation|builder|manager|monitor|research|explorer|generator|scheduler|reports?)\b/i.test(
        n,
      ),
  );

  return {
    brandName,
    category: category.toLowerCase(),
    audience,
    feature: (navFeature || category).toLowerCase(),
  };
}
