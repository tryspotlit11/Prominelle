import { fetchSiteSignal, signalText, type SiteSignal } from "./site";
import { assertPublicHost } from "./net-guard";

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
  nounPhrase: string;
  isPhysicalProduct: boolean;
  audience: string;
  useCases: [string, string];
  problems: [string, string];
  attribute: string;
  context: string;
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

  /* Refuse internal/private targets before we fetch anything on behalf of
     a caller who may be anonymous. */
  await assertPublicHost(host);

  /* 1 · the brand's own homepage — free, and it already states the answer */
  const site = await fetchSiteSignal(host);

  let context = "";
  if (site.ok) {
    context = signalText(site, host);
  } else {
    /* 2 · homepage blocked us. Work from the domain alone: the confirm
       screen shows every field and the person corrects what we got wrong.
       (A web-search fallback lived here until 11 Oct; Tavily was removed
       with the simulated answer engine.) */
    context = `DOMAIN: ${host}`;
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

    const prompt = `You are reading a company's own website copy. Extract these fields.

${context}

Respond with ONLY this JSON, no other text:
{"brandName":"...","category":"...","nounPhrase":"...","isPhysicalProduct":false,"audience":"...","useCases":["...","..."],"problems":["...","..."],"attribute":"...","context":"..."}

Rules:
- brandName: the product name people say out loud, not the domain.
- category: the specific product category, 2-4 words. Must be narrow enough
  that a buyer could shortlist competitors from it.
  BAD: "software", "tools", "marketing", "SaaS" — too broad.
  GOOD: "email marketing software", "project management", "CRM",
        "thermal receipt paper", "commercial LED lighting".
- nounPhrase: the COMPLETE noun phrase for what they sell. This must read
  naturally after "best" with NO word appended. For software companies
  include "software" or "platform" in the phrase. For physical products use
  the product's real name.
  GOOD: "email marketing software" (not "email marketing"),
        "thermal receipt paper" (not "thermal paper"),
        "backlink analysis tool" (not "backlink analysis").
  TEST: "best {nounPhrase} 2026" must sound like a real search query.
- isPhysicalProduct: true if the company sells a physical/tangible product
  (paper, hardware, equipment, food, clothing). false for software/SaaS/digital.
- audience: the MAIN buyer the site sells to, 2-5 words. Businesses:
  "small business owners", "marketing agencies". Consumers: name them
  ("homeowners", "new parents", "runners", "people with dry skin").
  Never answer "small businesses" unless the site clearly sells to
  businesses; a plumber, a skincare brand or a mattress shop sells to people.
- useCases: two specific jobs the product is hired to do, each written as a
  NOUN PHRASE a buyer would type into Google. 2-4 words. No verbs.
  GOOD: ["point of sale", "credit card terminals"],
        ["link building", "competitor research"],
        ["brand monitoring", "citation tracking"].
  BAD:  "answer ai gives", "brand ai trusts", "helps you grow" — these are
        fragments of marketing sentences, not things anyone searches for.
  TEST: "best {nounPhrase} for {useCase}" must read as a real search query.
  Never copy a phrase containing a verb (gives, trusts, helps, makes, drives).
- problems: two specific jobs-to-be-done phrased the way a BUYER would ask
  a question. These come from the site's headings and feature descriptions.
  Write each as a verb phrase a person would complete after "How do I…" or
  "What tools help me…".
  GOOD: ["find which websites ChatGPT cites", "track brand mentions in AI answers"]
  BAD:  "AI-powered monitoring", "visibility intelligence" — those are
        marketing headlines, not things a buyer types.
  TEST: "How do I {problem}?" must read as a natural question someone asks.
- attribute: one distinguishing quality, 1-3 words ("high quality",
  "enterprise-grade", "affordable"). Taken from the site's own claims.
  Never "leading", "best" or "top" — those already appear in the templates
  and would produce "best leading X".
- context: the setting the product is bought or used in, 2-4 words.
  Businesses: "enterprise teams", "retail stores". Consumers name the life
  setting: "home kitchens", "daily commuting", "sensitive skin care".`;

    const raw = await ungroundedQuery(prompt);
    const json = raw.match(/\{[\s\S]*\}/);
    if (!json) return null;

    const parsed = JSON.parse(json[0]) as Record<string, unknown>;
    const brandName = str(parsed.brandName);
    const category = str(parsed.category);
    if (!brandName || !category) return null;

    if (isGeneric(category)) return null;

    const nounPhrase = str(parsed.nounPhrase).toLowerCase() || category.toLowerCase();
    const useCasesRaw = Array.isArray(parsed.useCases) ? parsed.useCases : [];

    /* An unusable modifier becomes an empty string rather than a bad one.
       The template then renders a question the validator drops — fewer good
       questions beats eight broken ones, and a dropped question is also a
       Tavily credit we don't spend. */
    const useCases: [string, string] = [
      sanitizeModifier(str(useCasesRaw[0])) || sanitizeModifier(category),
      sanitizeModifier(str(useCasesRaw[1])) || sanitizeModifier(str(parsed.audience)),
    ];

    const problemsRaw = Array.isArray(parsed.problems) ? parsed.problems : [];
    const problems: [string, string] = [
      sanitizeProblem(str(problemsRaw[0])),
      sanitizeProblem(str(problemsRaw[1])),
    ];

    return {
      brandName,
      category: category.toLowerCase(),
      nounPhrase,
      isPhysicalProduct: parsed.isPhysicalProduct === true,
      /* no guess when the model gave nothing usable: a default "small
         businesses" turned consumer brands (Allbirds, a plumber) into B2B
         questions. Empty drops the one template that needs it. */
      audience: sanitizeAudience(str(parsed.audience)),
      useCases,
      problems,
      attribute: sanitizeAttribute(str(parsed.attribute)),
      context: sanitizeAudience(str(parsed.context)),
    };
  } catch {
    return null;
  }
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

/* Marketing copy is written in sentences; question templates need noun
   phrases. A modifier lifted straight out of a headline passes every
   structural check the validator runs and still produces a question no
   human would type. Both of these are real — they came off athenahq.ai
   and shipped into a live scan:

     best aeo and geo platform for answer ai gives
     best aeo and geo platform for brand ai trusts

   The site says "the answers AI gives" and "the brands AI trusts"; the
   extractor kept the fragment. A verb anywhere in the phrase is the tell. */
const CONTAINS_VERB =
  /\b(gives?|trusts?|helps?|makes?|drives?|builds?|grows?|wins?|gets?|takes?|turns?|brings?|lets?|works?|uses?|does|do|is|are|was|were|has|have|can|will|want|needs?|find|finds)\b/i;

/* An audience reads longer than a modifier ("environmentally conscious
   consumers", "people with dry skin"), so it gets five words. */
function sanitizeAudience(raw: string): string {
  const s = raw.trim().toLowerCase().replace(/[.,;:!?]+$/, "");
  if (s.length < 3 || s.length > 40) return "";
  const words = s.split(/\s+/).filter(Boolean);
  if (words.length > 5 || CONTAINS_VERB.test(s)) return "";
  return s;
}

function sanitizeModifier(raw: string): string {
  const s = raw.trim().toLowerCase().replace(/[.,;:!?]+$/, "");
  if (!s) return "";
  if (s.length < 3 || s.length > 32) return "";
  const words = s.split(/\s+/).filter(Boolean);
  if (words.length === 0 || words.length > 4) return "";
  if (CONTAINS_VERB.test(s)) return "";
  return s;
}

/* The attribute slot renders as "best {attribute} {nounPhrase}". A
   superlative there reads "best leading …" or "best top rated …", which is
   how the live scan produced "best leading aeo and geo platform". Return
   empty and let the validator drop that one question. */
const SUPERLATIVE = /\b(best|top|leading|premier|ultimate|greatest|finest|number one)\b/i;

function sanitizeAttribute(raw: string): string {
  const s = sanitizeModifier(raw);
  if (!s || SUPERLATIVE.test(s)) return "";
  return s;
}

function sanitizeProblem(raw: string): string {
  const s = raw.trim().toLowerCase().replace(/[.,;:!?]+$/, "");
  if (!s || s.length < 8 || s.length > 60) return "";
  if (!/\s/.test(s)) return "";
  return s;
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
    : "";

  /* feature: nav labels are the product's own capability vocabulary */
  const navFeature = site.nav.find(
    (n) =>
      /\b(checker|tracker|audit|analytics|automation|builder|manager|monitor|research|explorer|generator|scheduler|reports?)\b/i.test(
        n,
      ),
  );

  const catLower = category.toLowerCase();
  const isPhysical = /\b(paper|hardware|equipment|food|clothing|furniture|material|supplies|parts|devices?)\b/i.test(context);
  const nounPhrase = isPhysical ? catLower : (catLower + (catLower.match(/\b(software|platform|tool|app)\b/) ? "" : " software"));

  return {
    brandName,
    category: catLower,
    nounPhrase,
    isPhysicalProduct: isPhysical,
    audience,
    useCases: [
      sanitizeModifier(navFeature || catLower),
      sanitizeModifier(audience),
    ],
    problems: ["", ""],
    attribute: "",
    context: audience,
  };
}
