import type { Guide } from "../types";
import { AI_GUIDES } from "./ai";
import { CONTENT_GUIDES } from "./content";
import { DOMAIN_GUIDES } from "./domain";
import { KEYWORD_GUIDES } from "./keywords";
import { SEO_GUIDES } from "./seo";
import { WRITING_GUIDES } from "./writing";

export const GUIDE: Record<string, Guide> = { ...AI_GUIDES, ...SEO_GUIDES, ...KEYWORD_GUIDES, ...CONTENT_GUIDES, ...DOMAIN_GUIDES, ...WRITING_GUIDES };
