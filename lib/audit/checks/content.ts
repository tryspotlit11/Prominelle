import type { PageStructure } from "../parse";

export type CheckStatus = "pass" | "warn" | "fail" | "unknown";
export type Severity = "critical" | "high" | "medium" | "low";

export interface ContentCheck {
  id: string;
  label: string;
  status: CheckStatus;
  severity: Severity;
  evidence: Record<string, unknown>;
  artefact: { type: string; content: string } | null;
}

// ── C1: Static text ratio — can bots read the content without JS? ─────

export function checkStaticText(page: PageStructure): ContentCheck {
  const wc = page.wordCount;

  const spaSignals = [
    page.rawTextLength < 500 && wc < 50,
    !page.hasMain && !page.hasArticle && wc < 30,
  ].filter(Boolean).length;

  if (spaSignals > 0 && wc < 50) {
    return {
      id: "C1",
      label: "Static text",
      status: "fail",
      severity: "critical",
      evidence: {
        wordCount: wc,
        rawTextLength: page.rawTextLength,
        detail:
          "Page has almost no static text. AI bots (except Googlebot) cannot execute JavaScript — your content is invisible to ChatGPT, Claude, and Perplexity.",
      },
      artefact: null,
    };
  }

  if (wc < 100) {
    return {
      id: "C1",
      label: "Static text",
      status: "warn",
      severity: "high",
      evidence: {
        wordCount: wc,
        detail: `Only ${wc} words in static HTML. Pages under 100 words rarely get cited. Add more content or check if JavaScript is hiding your text.`,
      },
      artefact: null,
    };
  }

  if (wc < 300) {
    return {
      id: "C1",
      label: "Static text",
      status: "warn",
      severity: "medium",
      evidence: {
        wordCount: wc,
        detail: `${wc} words in static HTML. Adequate, but pages with 300+ words get cited more often.`,
      },
      artefact: null,
    };
  }

  return {
    id: "C1",
    label: "Static text",
    status: "pass",
    severity: "low",
    evidence: {
      wordCount: wc,
      detail: `${wc} words of static content. AI bots can read this page without JavaScript.`,
    },
    artefact: null,
  };
}

// ── C2: Heading structure — clear topic hierarchy for AI ──────────────

export function checkHeadings(page: PageStructure): ContentCheck {
  const h1s = page.headings.filter((h) => h.level === 1);
  const allHeadings = page.headings;

  if (h1s.length === 0) {
    return {
      id: "C2",
      label: "Heading structure",
      status: "fail",
      severity: "high",
      evidence: {
        headingCount: allHeadings.length,
        detail:
          "No H1 tag found. AI uses the H1 as the primary topic signal — without it, bots may misunderstand or skip your page.",
      },
      artefact: {
        type: "html-fix",
        content: "<h1>Your primary page topic here</h1>",
      },
    };
  }

  if (h1s.length > 1) {
    return {
      id: "C2",
      label: "Heading structure",
      status: "warn",
      severity: "medium",
      evidence: {
        h1Count: h1s.length,
        h1Texts: h1s.map((h) => h.text),
        detail: `${h1s.length} H1 tags found. Multiple H1s dilute the topic signal. Use one H1, then H2-H6 for sub-sections.`,
      },
      artefact: null,
    };
  }

  if (allHeadings.length < 3) {
    return {
      id: "C2",
      label: "Heading structure",
      status: "warn",
      severity: "medium",
      evidence: {
        headingCount: allHeadings.length,
        detail: `Only ${allHeadings.length} heading(s). Add H2/H3 sub-headings to help AI understand the page structure.`,
      },
      artefact: null,
    };
  }

  return {
    id: "C2",
    label: "Heading structure",
    status: "pass",
    severity: "low",
    evidence: {
      h1: h1s[0].text,
      headingCount: allHeadings.length,
      detail: `H1 present ("${h1s[0].text.slice(0, 60)}") with ${allHeadings.length} headings total. Clear hierarchy for AI.`,
    },
    artefact: null,
  };
}

// ── C3: Structured data (JSON-LD) ─────────────────────────────────────

export function checkStructuredData(page: PageStructure): ContentCheck {
  if (page.jsonLd.length === 0) {
    return {
      id: "C3",
      label: "Structured data",
      status: "warn",
      severity: "medium",
      evidence: {
        detail:
          "No JSON-LD structured data found. Adding schema markup (Article, Product, FAQ, HowTo) helps AI categorize and cite your content.",
      },
      artefact: {
        type: "json-ld",
        content: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: page.meta.title || "Your headline",
            description: page.meta.description || "Your description",
          },
          null,
          2,
        ),
      },
    };
  }

  const types = page.jsonLd
    .map((j) => j.type)
    .filter(Boolean);

  return {
    id: "C3",
    label: "Structured data",
    status: "pass",
    severity: "low",
    evidence: {
      types,
      count: page.jsonLd.length,
      detail: `${page.jsonLd.length} JSON-LD block(s) found: ${types.join(", ")}. AI can categorize this page.`,
    },
    artefact: null,
  };
}

// ── C4: Meta description ──────────────────────────────────────────────

export function checkMetaDescription(page: PageStructure): ContentCheck {
  const desc = page.meta.description;

  if (!desc) {
    return {
      id: "C4",
      label: "Meta description",
      status: "fail",
      severity: "high",
      evidence: {
        detail:
          "No meta description. AI uses this as a summary signal — pages without one are harder to cite.",
      },
      artefact: {
        type: "meta-tag",
        content: '<meta name="description" content="Your page summary in 50-160 characters">',
      },
    };
  }

  if (desc.length < 50) {
    return {
      id: "C4",
      label: "Meta description",
      status: "warn",
      severity: "medium",
      evidence: {
        length: desc.length,
        detail: `Meta description is only ${desc.length} characters. Aim for 50-160 characters for the best AI visibility.`,
      },
      artefact: null,
    };
  }

  if (desc.length > 160) {
    return {
      id: "C4",
      label: "Meta description",
      status: "warn",
      severity: "low",
      evidence: {
        length: desc.length,
        detail: `Meta description is ${desc.length} characters — it may get truncated. Keep it under 160 characters.`,
      },
      artefact: null,
    };
  }

  return {
    id: "C4",
    label: "Meta description",
    status: "pass",
    severity: "low",
    evidence: {
      length: desc.length,
      preview: desc.slice(0, 80),
      detail: `Meta description present (${desc.length} chars). Good summary signal for AI.`,
    },
    artefact: null,
  };
}

// ── C5: Open Graph tags ───────────────────────────────────────────────

export function checkOpenGraph(page: PageStructure): ContentCheck {
  const og = page.meta.ogTags;
  const hasTitle = Boolean(og["og:title"]);
  const hasDesc = Boolean(og["og:description"]);
  const hasImage = Boolean(og["og:image"]);

  if (!hasTitle && !hasDesc) {
    return {
      id: "C5",
      label: "Open Graph tags",
      status: "fail",
      severity: "medium",
      evidence: {
        detail:
          "No Open Graph tags found. When your page is shared on social media or cited by AI, there is no rich preview. This hurts click-through and citation quality.",
      },
      artefact: {
        type: "meta-tag",
        content: [
          `<meta property="og:title" content="${page.meta.title || "Your Title"}">`,
          `<meta property="og:description" content="${page.meta.description || "Your Description"}">`,
          `<meta property="og:image" content="https://yourdomain.com/og-image.jpg">`,
        ].join("\n"),
      },
    };
  }

  if (!hasTitle || !hasDesc || !hasImage) {
    const missing = [
      !hasTitle && "og:title",
      !hasDesc && "og:description",
      !hasImage && "og:image",
    ].filter(Boolean);

    return {
      id: "C5",
      label: "Open Graph tags",
      status: "warn",
      severity: "low",
      evidence: {
        missing,
        detail: `Partial Open Graph tags. Missing: ${missing.join(", ")}.`,
      },
      artefact: null,
    };
  }

  return {
    id: "C5",
    label: "Open Graph tags",
    status: "pass",
    severity: "low",
    evidence: {
      tags: Object.keys(og),
      detail: "Open Graph tags present (title, description, image). Rich previews enabled.",
    },
    artefact: null,
  };
}

// ── C6: Content freshness ─────────────────────────────────────────────

export function checkFreshness(page: PageStructure): ContentCheck {
  if (page.hasDatePublished && page.hasDateModified) {
    return {
      id: "C6",
      label: "Content freshness",
      status: "pass",
      severity: "low",
      evidence: {
        hasDatePublished: true,
        hasDateModified: true,
        lastModifiedHeader: page.lastModifiedHeader,
        detail: "Both datePublished and dateModified present in schema. AI favors fresh, dated content.",
      },
      artefact: null,
    };
  }

  if (page.hasDatePublished || page.lastModifiedHeader) {
    return {
      id: "C6",
      label: "Content freshness",
      status: "warn",
      severity: "low",
      evidence: {
        hasDatePublished: page.hasDatePublished,
        hasDateModified: page.hasDateModified,
        lastModifiedHeader: page.lastModifiedHeader,
        detail:
          "Partial date signals. Add both datePublished and dateModified in your JSON-LD for strongest freshness signal.",
      },
      artefact: null,
    };
  }

  return {
    id: "C6",
    label: "Content freshness",
    status: "warn",
    severity: "medium",
    evidence: {
      detail:
        "No date signals found (no datePublished, dateModified, or Last-Modified header). AI deprioritizes undated content.",
    },
    artefact: null,
  };
}

// ── C7: Word count adequacy ───────────────────────────────────────────

export function checkWordCount(page: PageStructure): ContentCheck {
  const wc = page.wordCount;

  if (wc < 200) {
    return {
      id: "C7",
      label: "Word count",
      status: "fail",
      severity: "high",
      evidence: {
        wordCount: wc,
        detail: `Only ${wc} words. Pages under 200 words are rarely cited by AI. Add substantive content.`,
      },
      artefact: null,
    };
  }

  if (wc < 500) {
    return {
      id: "C7",
      label: "Word count",
      status: "warn",
      severity: "medium",
      evidence: {
        wordCount: wc,
        detail: `${wc} words. Pages with 500+ words get cited significantly more. Consider expanding key sections.`,
      },
      artefact: null,
    };
  }

  return {
    id: "C7",
    label: "Word count",
    status: "pass",
    severity: "low",
    evidence: {
      wordCount: wc,
      detail: `${wc} words. Sufficient content depth for AI citation.`,
    },
    artefact: null,
  };
}

// ── C8: Semantic HTML landmarks ───────────────────────────────────────

export function checkSemanticHtml(page: PageStructure): ContentCheck {
  const has = {
    main: page.hasMain,
    article: page.hasArticle,
    nav: page.hasNav,
  };

  const presentLandmarks = Object.entries(has)
    .filter(([, v]) => v)
    .map(([k]) => `<${k}>`);

  if (!has.main && !has.article) {
    return {
      id: "C8",
      label: "Semantic HTML",
      status: "fail",
      severity: "medium",
      evidence: {
        landmarks: presentLandmarks,
        detail:
          "No <main> or <article> tag. AI uses semantic landmarks to locate the primary content. Without them, bots may index the wrong section (nav, footer, sidebar).",
      },
      artefact: {
        type: "html-fix",
        content: "<main>\n  <article>\n    <!-- your content here -->\n  </article>\n</main>",
      },
    };
  }

  if (!has.main || !has.article) {
    const missing = !has.main ? "<main>" : "<article>";
    return {
      id: "C8",
      label: "Semantic HTML",
      status: "warn",
      severity: "low",
      evidence: {
        landmarks: presentLandmarks,
        missing,
        detail: `Has ${presentLandmarks.join(", ")} but missing ${missing}. Adding both helps AI isolate your content.`,
      },
      artefact: null,
    };
  }

  return {
    id: "C8",
    label: "Semantic HTML",
    status: "pass",
    severity: "low",
    evidence: {
      landmarks: presentLandmarks,
      detail: `Semantic landmarks present: ${presentLandmarks.join(", ")}. AI can identify your main content.`,
    },
    artefact: null,
  };
}

// ── Run all content checks ────────────────────────────────────────────

export function runContentChecks(page: PageStructure): ContentCheck[] {
  return [
    checkStaticText(page),
    checkHeadings(page),
    checkStructuredData(page),
    checkMetaDescription(page),
    checkOpenGraph(page),
    checkFreshness(page),
    checkWordCount(page),
    checkSemanticHtml(page),
  ];
}

// ── Score calculation ─────────────────────────────────────────────────

export function calculateContentScore(checks: ContentCheck[]): number {
  if (checks.length === 0) return 0;

  const weights: Record<Severity, number> = {
    critical: 25,
    high: 15,
    medium: 8,
    low: 4,
  };

  let totalWeight = 0;
  let earnedWeight = 0;

  for (const check of checks) {
    const w = weights[check.severity];
    totalWeight += w;
    if (check.status === "pass") earnedWeight += w;
    else if (check.status === "warn") earnedWeight += w * 0.5;
  }

  return totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
}
