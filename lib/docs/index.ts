import type { DocGroupId, DocPage } from "./types";

import { page as quickStart } from "./pages/quick-start";
import { page as coreConcepts } from "./pages/core-concepts";
import { page as overview } from "./pages/overview";
import { page as prompts } from "./pages/prompts";
import { page as sources } from "./pages/sources";
import { page as competitors } from "./pages/competitors";
import { page as fanOuts } from "./pages/fan-outs";
import { page as recommendations } from "./pages/recommendations";
import { page as fixResults } from "./pages/fix-results";
import { page as siteChecks } from "./pages/site-checks";
import { page as tracking } from "./pages/tracking";
import { page as brands } from "./pages/brands";
import { page as account } from "./pages/account";
import { page as method } from "./pages/method";
import { page as glossary } from "./pages/glossary";
import { page as faq } from "./pages/faq";

export const DOC_GROUPS: { id: DocGroupId; label: string }[] = [
  { id: "start", label: "Get started" },
  { id: "visibility", label: "Visibility" },
  { id: "improve", label: "Improve" },
  { id: "manage", label: "Manage" },
  { id: "reference", label: "Reference" },
];

/** Every docs page, in sidebar order. */
export const DOCS: DocPage[] = [
  quickStart,
  coreConcepts,
  overview,
  prompts,
  sources,
  competitors,
  fanOuts,
  recommendations,
  fixResults,
  siteChecks,
  tracking,
  brands,
  account,
  method,
  glossary,
  faq,
];

const BY_SLUG = new Map(DOCS.map((d) => [d.slug, d]));

export function getDoc(slug: string): DocPage | undefined {
  return BY_SLUG.get(slug);
}
