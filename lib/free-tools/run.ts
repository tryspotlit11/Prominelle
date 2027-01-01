/* Which function answers which free tool. Server only. */

import { agentReadiness, contentChecker, crawlerSimulator, robotsTester } from "./ai-ready";
import { aiSigns } from "./ai-signs";
import { backlinkChecker, brandAuthority, cacheChecker, websiteAuthority, websiteTraffic } from "./authority";
import { cmsDetector, dnsLookup, domainAge, domainExpiry, hostingChecker, ipLookup, subdomainFinder, whoisLookup } from "./domain";
import { amazonKeywords, bingKeywords, googleKeywords, questionFinder, youtubeKeywords } from "./keywords";
import { brokenLinks, keywordDensity, mobileTest, onPageChecker, redirectChecker, seoChecker, seoCompare, sitemapGenerator, speedTest, tfIdf, titleChecker, websiteCrawler } from "./seo";
import type { ToolResult } from "./types";

export const RUN: Record<string, (v: Record<string, string>) => Promise<ToolResult>> = {
  "agent-readiness-checker": agentReadiness,
  "ai-crawler-simulator": crawlerSimulator,
  "ai-content-checker": contentChecker,
  "ai-brand-authority-checker": brandAuthority,
  "ai-content-detector": aiSigns,
  "website-authority-checker": websiteAuthority,
  "website-traffic-checker": websiteTraffic,
  "backlink-checker": backlinkChecker,
  "google-cache-checker": cacheChecker,
  "seo-checker": seoChecker,
  "on-page-seo-checker": onPageChecker,
  "seo-compare": seoCompare,
  "website-crawler": websiteCrawler,
  "broken-link-checker": brokenLinks,
  "redirect-checker": redirectChecker,
  "website-speed-test": speedTest,
  "mobile-friendly-test": mobileTest,
  "robots-txt-tester": robotsTester,
  "sitemap-generator": sitemapGenerator,
  "title-description-checker": titleChecker,
  "keyword-density-checker": keywordDensity,
  "tf-idf-tool": tfIdf,
  "keyword-generator": googleKeywords,
  "youtube-keyword-tool": youtubeKeywords,
  "amazon-keyword-tool": amazonKeywords,
  "bing-keyword-tool": bingKeywords,
  "question-keyword-tool": questionFinder,
  "whois-lookup": whoisLookup,
  "domain-age-checker": domainAge,
  "domain-expiration-checker": domainExpiry,
  "dns-lookup": dnsLookup,
  "ip-lookup": ipLookup,
  "hosting-checker": hostingChecker,
  "subdomain-finder": subdomainFinder,
  "cms-detector": cmsDetector,
};

/** These open many pages in one run, so they get a tighter limit. */
export const HEAVY = new Set(["website-crawler", "sitemap-generator", "broken-link-checker", "website-speed-test", "subdomain-finder", "tf-idf-tool", "google-cache-checker", "backlink-checker"]);
