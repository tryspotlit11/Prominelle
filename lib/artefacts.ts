import type { DiagnosticsResult, BotCrawlResult } from "./diagnostics";
import type { SourceEntry } from "./citations";
import {
  classifyDomain,
  CATEGORY_LABELS,
  type DomainCategory,
} from "./domain-classify";

export type ArtefactType =
  | "json-ld"
  | "robots-txt"
  | "llms-txt"
  | "outreach-pitch"
  | "community-post";

export interface ArtefactEvidence {
  domain: string;
  domainCategory: string;
  url?: string;
  title?: string;
  citationCount?: number;
  mentionedCompetitors?: string[];
  prompts?: string[];
}

export interface Artefact {
  type: ArtefactType;
  content: string;
  hypothesis: string;
  evidence: ArtefactEvidence;
  couldNotCheck?: string;
}

export interface ArtefactRecommendation {
  sourceDomain: string;
  action: string;
  detail: string;
  category: string;
  artefactType: ArtefactType;
  artefact: Artefact;
}

/* ── Site-level artefact generators ────────────────────────────────────── */

/* "once", "twice", "5 times". */
function times(n: number) {
  return n === 1 ? "once" : n === 2 ? "twice" : `${n} times`;
}

export function generateJsonLd(
  brandName: string,
  domain: string,
  category: string,
  nounPhrase?: string,
): Artefact {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brandName,
    url: `https://${domain}`,
    description: nounPhrase || `${brandName} — ${category}`,
    sameAs: [],
  };

  const content = `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`;

  return {
    type: "json-ld",
    content,
    hypothesis:
      "Adding JSON-LD structured data helps AI models understand what your business does and how to reference it.",
    evidence: {
      domain,
      domainCategory: "brand",
      title: "Missing structured data",
    },
  };
}

export function generateRobotsPatch(
  domain: string,
  blockedBots: BotCrawlResult[],
): Artefact {
  const blocked = blockedBots.filter((b) => b.robotsBlocked || b.httpBlocked);
  const lines = blocked.map(
    (b) =>
      `# Allow ${b.name} to crawl your site\nUser-agent: ${b.name}\nAllow: /`,
  );

  return {
    type: "robots-txt",
    content: lines.join("\n\n"),
    hypothesis: `${blocked.length} AI crawler(s) are blocked from accessing your site. Unblocking them lets AI models index and cite your content.`,
    evidence: {
      domain,
      domainCategory: "brand",
      title: "Blocked AI crawlers",
      mentionedCompetitors: blocked.map((b) => b.name),
    },
  };
}

export function generateLlmsTxt(
  brandName: string,
  domain: string,
  category: string,
  nounPhrase?: string,
): Artefact {
  const desc = nounPhrase || `${brandName} is a ${category} tool`;
  const content = `# ${brandName}

> ${desc}

## Docs

- [Homepage](https://${domain})
- [About](https://${domain}/about)

## Optional

- [Blog](https://${domain}/blog)
- [Pricing](https://${domain}/pricing)
`;

  return {
    type: "llms-txt",
    content,
    hypothesis:
      "An llms.txt file helps AI models understand your site structure and decide what to cite. Note: early evidence suggests llms.txt has limited citation impact — we publish null results when we see them.",
    evidence: {
      domain,
      domainCategory: "brand",
      title: "Missing llms.txt",
    },
    couldNotCheck:
      "llms.txt is a new standard. Its impact on AI citations is not yet proven — we include it because it costs nothing and carries no risk.",
  };
}

/* ── Gap-level artefact generators ─────────────────────────────────────── */

function generateOutreachPitch(
  brandName: string,
  gap: SourceEntry,
  domainCategory: DomainCategory,
  competitors: string[],
): Artefact {
  const competitorsMentioned = competitors.filter((c) =>
    gap.titles.some((t) => t.toLowerCase().includes(c.toLowerCase())),
  );
  const competitorLine =
    competitorsMentioned.length > 0
      ? `Competitors listed there: ${competitorsMentioned.join(", ")}.`
      : "";

  const categoryLabel = CATEGORY_LABELS[domainCategory];
  const targetUrl = gap.urls[0] || `https://${gap.domain}`;

  const content = `Subject: ${brandName} — would love to be included

Hi,

I noticed your page "${gap.titles[0] || gap.domain}" is cited by AI assistants ${times(gap.citationCount)} when people ask about ${brandName}'s category. ${competitorLine}

${brandName} is a relevant option in this space and I think including us would make the list more complete for readers.

Here's our site: https://${brandName.toLowerCase().replace(/\s+/g, "")}.com

Would you be open to adding us? Happy to provide any details you need.

Best,
[Your name]`;

  return {
    type: "outreach-pitch",
    content,
    hypothesis: `${gap.domain} is a ${categoryLabel} that AI cites ${times(gap.citationCount)}. Getting listed here directly increases your citation surface.`,
    evidence: {
      domain: gap.domain,
      domainCategory: categoryLabel,
      url: targetUrl,
      title: gap.titles[0] || gap.domain,
      citationCount: gap.citationCount,
      mentionedCompetitors: competitorsMentioned,
    },
  };
}

function generateCommunityPost(
  brandName: string,
  gap: SourceEntry,
  category: string,
  nounPhrase?: string,
): Artefact {
  const desc = nounPhrase || `${brandName} (${category})`;
  const targetUrl = gap.urls[0] || `https://${gap.domain}`;

  const content = `Title: Has anyone tried ${brandName} for ${category.toLowerCase()}?

I've been looking at options for ${category.toLowerCase()} and came across ${brandName}. ${desc}.

Has anyone here used it? Curious about real experiences — what worked, what didn't.

(Full disclosure: I'm with ${brandName}, but genuinely interested in what this community thinks.)`;

  return {
    type: "community-post",
    content,
    hypothesis: `${gap.domain} is a community that AI cites ${times(gap.citationCount)}. A genuine presence here creates a citable page.`,
    evidence: {
      domain: gap.domain,
      domainCategory: "Community / Forum",
      url: targetUrl,
      title: gap.titles[0] || gap.domain,
      citationCount: gap.citationCount,
    },
    couldNotCheck:
      "Community reception depends on post quality and timing. We generate a draft — you adapt it to the community's norms.",
  };
}

/* ── Main generation pipeline ──────────────────────────────────────────── */

export interface ArtefactGenerationInput {
  brandName: string;
  domain: string;
  category: string;
  nounPhrase?: string;
  competitors: string[];
  gaps: SourceEntry[];
  diagnostics?: DiagnosticsResult;
}

export function generateArtefactRecommendations(
  input: ArtefactGenerationInput,
): ArtefactRecommendation[] {
  const recs: ArtefactRecommendation[] = [];
  const {
    brandName,
    domain,
    category,
    nounPhrase,
    competitors,
    gaps,
    diagnostics,
  } = input;

  if (diagnostics) {
    const schemaCheck = diagnostics.checks.find((c) => c.id === "schema");
    if (schemaCheck && schemaCheck.status !== "pass") {
      const artefact = generateJsonLd(brandName, domain, category, nounPhrase);
      recs.push({
        sourceDomain: domain,
        action: "Add JSON-LD structured data to your site",
        detail:
          "AI models use schema markup to understand what your business does. Paste this into your homepage <head>.",
        category,
        artefactType: "json-ld",
        artefact,
      });
    }

    const blockedBots = (diagnostics.botCrawlResults || []).filter(
      (b) => b.robotsBlocked || b.httpBlocked,
    );
    if (blockedBots.length > 0) {
      const artefact = generateRobotsPatch(domain, blockedBots);
      recs.push({
        sourceDomain: domain,
        action: `Unblock ${blockedBots.length} AI crawler(s) in robots.txt`,
        detail: `${blockedBots.map((b) => b.name).join(", ")} cannot reach your site. Add these rules to your robots.txt.`,
        category,
        artefactType: "robots-txt",
        artefact,
      });
    }

    const llmsCheck = diagnostics.checks.find((c) => c.id === "llms_txt");
    if (llmsCheck && llmsCheck.status !== "pass") {
      const artefact = generateLlmsTxt(brandName, domain, category, nounPhrase);
      recs.push({
        sourceDomain: domain,
        action: "Add an llms.txt file to your site root",
        detail:
          "Helps AI models understand your site structure. Save this as /llms.txt on your domain.",
        category,
        artefactType: "llms-txt",
        artefact,
      });
    }
  }

  const actionableGaps = gaps
    .filter((g) => !g.brandPresent && g.citationCount >= 2)
    .slice(0, 8);

  for (const gap of actionableGaps) {
    const domainCat = classifyDomain(gap.domain, competitors);

    if (domainCat === "competitor" || domainCat === "encyclopedia") continue;

    if (domainCat === "community") {
      const artefact = generateCommunityPost(
        brandName,
        gap,
        category,
        nounPhrase,
      );
      recs.push({
        sourceDomain: gap.domain,
        action: `Post in ${gap.domain}`,
        detail: `AI cited this community ${times(gap.citationCount)}. A genuine post creates a citable page.`,
        category,
        artefactType: "community-post",
        artefact,
      });
    } else {
      const artefact = generateOutreachPitch(
        brandName,
        gap,
        domainCat,
        competitors,
      );
      recs.push({
        sourceDomain: gap.domain,
        action: `Get listed on ${gap.domain}`,
        detail:
          gap.titles[0]
            ? `AI cited "${gap.titles[0]}" ${times(gap.citationCount)}. Your brand is not mentioned.`
            : `AI cited ${gap.domain} ${times(gap.citationCount)} in ${category} answers. You're not on it.`,
        category,
        artefactType: "outreach-pitch",
        artefact,
      });
    }
  }

  return recs;
}
