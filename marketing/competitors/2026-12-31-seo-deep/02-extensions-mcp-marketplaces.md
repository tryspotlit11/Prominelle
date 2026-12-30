# Extensions, MCP directories and marketplaces: how SEO and AI-visibility companies get found outside their own pages

All numbers were read on 31 Dec 2026 unless a row says otherwise. Method: plain page fetches and public APIs (Chrome Web Store pages, Firefox add-ons API, npm API, WordPress.org API, GitHub API, official MCP registry API, Claude marketplace page data). No sign-in, nothing submitted.

Labels: **observed** = I read it on the page or API. **vendor claim** = the company says so. **inference** = my reading of the facts. **unknown** = not checked.
Install and star counts show reach, not traffic, sign-ups or real use. Stars and ratings can be bought.

## The 10 most useful lessons

1. **Free skills are the biggest new channel.** On skills.sh, coreyhaines31's `seo-audit` shows 299,101 installs and `ai-seo` 201,708. His repo has 69,828 GitHub stars and started in January 2026. The companies are far behind: SE Ranking's 32 skills total 3,700 installs. *Do:* publish a small skill set, one skill per real search phrase.
2. **Open source can beat funded companies inside Claude's marketplace.** OpenSEO (31,793 stars, started Feb 2026) sits at rank 137. Similarweb is 395, Peec 420, Profound 641. *Do:* the listing alone is not enough; a loved free asset behind it helps (inference).
3. **Old one-job extensions hold the big numbers.** SEO META in 1 CLICK 900,000 users, Detailed 600,000. *Do:* make one job, no login, result in one click.
4. **AI-visibility extensions are still tiny.** Adobe leads the "ai visibility" store search with 10,000 users; the other nine have 8 to 745. For "query fan out" the largest has 3,000. The field is open, but the demand in the store is also still small.
5. **A solo maker beat the AI-visibility companies that have an extension** (Writesonic, an older SEO and writing tool, has 60,000). FanoutFox has 3,000 users and 31 ratings; LLMrefs has 430, Rankability 158, Promptwatch 86. It is free, with no sign-up and data kept in the browser.
6. **Big SEO companies own extensions under other brands.** Detailed is now published by Ahrefs. Semrush runs SEOquake (1,000,000 users) and a Backlinko fan-out tool, and seoquake.com redirects to a free checker on Backlinko. *Do:* point the extension to a free tool page, not only the homepage.
7. **Most store and directory links are nofollow; a few are not.** Chrome, WordPress descriptions, skills.sh and mcpservers.org (free) are nofollow. Claude marketplace, Smithery's Ahrefs page and mcp.so main buttons had no nofollow. Paid followed links cost $69 (mcp.so) and $39 (mcpservers.org). Paying for followed links goes against Google's link rules unless they are marked, so do not buy for that reason.
8. **Being listed in the MCP registry no longer stands out.** 61 servers match "ai-visibility", many with a free no-key check. *Do:* list once, keep it correct, then spend time elsewhere.
9. **The store page itself is the search result.** A web search for "chatgpt query fan out chrome extension" returned 18 results, all Chrome Web Store pages. For "seo mcp server", directories, package pages and list articles filled the results. *Do:* put the exact phrase in the extension or package name.
10. **WordPress still gives reach to a one-job plugin.** "Website LLMs.txt" has 50,000 active installs. Surfer has 5,000, Frase 300 and Profound 200.


## 1. Chrome extensions (observed)

User counts come from the data inside each Chrome Web Store page. Google rounds them down (600,000 means "600,000+"). Page address: `https://chromewebstore.google.com/detail/x/<ID>`.

### 1a. The named companies

| Extension | Users | Rating (count) | Updated | What it does, login | Links to | ID |
|---|---|---|---|---|---|---|
| SEOquake (Semrush) | 1,000,000 | 3.6 (2.6K) | 11 Dec 2026 | On-page audit and SERP overlay; free Semrush account adds more | seoquake.com, which now 301-redirects to backlinko.com/tools/seo-checker | akdgnmcogleenhbclghghlkkdndkjdjc |
| Similarweb | 1,000,000 | 4.5 (3.8K) | 10 Dec 2026 | Traffic, now also AI traffic and top prompts of any site | similarweb.com | hoklmmgfnpapgjgcpechhaamimifchmp |
| Keywords Everywhere | 1,000,000 | 3.3 (5.7K) | 4 Dec 2026 | Search volume on Google; freemium. Says "1.6 million users" (vendor claim) | keywordseverywhere.com | hbapdpeemoojbophdfndmlgdhppljgmp |
| HubSpot Sales | 1,000,000 | 3.4 (8.2K) | 19 Dec 2026 | Email tracking, CRM; needs account | app.hubspot.com | oiiaigjnkhngdbnoookogelabohpglmd |
| Detailed SEO Extension (publisher is now Ahrefs) | 600,000 | 4.9 (233) | 24 Nov 2026 | Title, meta, headings in one click; no login named | detailed.com | pfjdepjjfjjahkjfpkcgfmfhmnakjfba |
| Keyword Surfer (Surfer) | 600,000 | 2.7 (1.1K) | 15 Dec 2026 | Free search volumes inside Google | surferseo.com | bafijghppfhdpldihckdcadbcobikaca |
| Ahrefs SEO Toolbar | 400,000 | 4.6 (578) | 16 Dec 2026 | On-page, redirects, links free; metrics for paid users. Says 467,000+ (vendor claim) | ahrefs.com | hgmoccdbjhknikckedaaebbpdeebhiei |
| SEO Search Simulator (Nightwatch) | 100,000 | 4.8 (3K) | 25 Mar 2025 | Google results from any location; text sends heavy users to the paid app | nightwatch.io | edfjfgjklednkencfhnokmkajbgfhpon |
| Writesonic SEO Keywords & AI Search Insights | 60,000 | 4.6 (3.7K) | 17 Dec 2026 | Keyword data plus fan-out queries of four AI engines | writesonic.com | kchaponcodemjigejilffhfchecpgdpf |
| Mangools SEO Extension | 40,000 | 4.2 (118) | 15 Dec 2026 | Metrics, now with an AI visibility block | mangools.com | iodbnclobmalekpemjhncgfphojcgocd |
| Semrush AI Writer and Editor | 20,000 | 4.5 (11) | 16 Dec 2026 | Writing help | semrush.com | dfajcklndiadlfmiabpohgpbcohchhop |
| Similarweb Sales | 20,000 | 4.2 (16) | 11 Dec 2026 | Contact finder | similarweb.com | not kept |
| Semrush Social Poster | 10,000 | 3.9 (15) | 31 Jul 2025 | Post scheduling | semrush.com | ilfckacnmnjlcboodahhojdnllfailhl |
| ChatGPT Query Fan-Out Tool (Semrush, Backlinko brand) | 1,000 | 3.0 (4) | 8 Apr 2026 | Shows ChatGPT's hidden searches | backlinko.com | gmjegihghagkoepemkaaojbgajempdoe |
| Frase | 1,000 | 5 (3) | 2 Sep 2024 | AI writing | frase.io | aobfdmffblkbjcbdppaackahbjbcpgaf |
| ChatGPT Search Query Extractor (LLMrefs) | 430 | 4.2 (5) | 23 Jun 2025 | ChatGPT's search queries | llmrefs.com | acckekggjpljcflaahpkpkbglmjinhfm |
| Rankability AI SEO Toolkit | 158 | 5 (1) | 28 Dec 2026 | AI answers, citations, audits | rankability.com | fldkoofekgpdmpndppccdmliklhidpca |
| Promptwatch GEO Inspector | 86 | 5 (3) | 11 Aug 2026 | Fan-out, cited vs fetched | promptwatch.com | iknndjknoeffhbbpkljhcekelhjomhbc |

Store search for "peec ai", "otterly", "geoptie", "trakkr" returned 0 results. "profound", "se ranking" and "keyword.com" returned no extension from those companies.

### 1b. AI-visibility and fan-out extensions, including indie ones

| Extension | Users | Rating (count) | Made by |
|---|---|---|---|
| AI Content Visibility Checker (Adobe) | 10,000 | 4.8 (30) | Adobe |
| SAGE AI SEO, AEO & GEO Engine | 10,000 | 4.7 (13) | manoz1994k, privacy page on a GitHub gist |
| RankSEO AEO & GEO Expert | 8,000 | 4.7 (57) | Mubashir Hassan, indie |
| SEO / AEO / GEO Checker | 7,000 | 3 (3) | PPCBlogPro |
| AI SEO Assistant | 6,000 | 4.4 (33) | sigmaseo.io |
| AI SEO AEO Optimizer | 4,000 | 4.6 (9) | seospyder.io |
| FanoutFox | 3,000 | 4.9 (31) | Suganthan Mohanadasan, solo; free, no sign-up |
| Search & fan-out capture | 3,000 | 4.8 (8) | RESONEO, French agency |
| GEO Metrics Query Extractor | 1,000 | 5 (16) | Trend Sights SL, Spanish |
| ChatGPT Query Fan-Out, Sources & Citations | 1,000 | 5 (7) | Natie Limelech, solo |
| AEO & GEO Checker + SEO Audit | 1,000 | 4.4 (7) | sellonllm.com |
| LLMs.txt Checker | 1,000 | 3.7 (3) | David Dias, llmstxthub.com |
| AI Visibility Tool | 745 | 5 (3) | aeotester.com |
| AI SEO Extension by RadarKit | 613 | 5 (14) | RadarKit |
| SEO Utils Fan-out Query Extraction | 531 | 4 (3) | seoutils.app |
| AI Visibility Checker & SEO Analyser, CMO Works | 195 | 5 (**130**) | 130 ratings on 195 users looks odd (inference) |
| Yolando AI Visibility Score | 79 | 5 (13) | Yolando |
| Citemark ChatGPT Rank Tracker | 3 | none | citemark.io |
| AEOmeter | 10 | none | aeometer.com |

### 1c. Old single-job SEO extensions still win the big numbers

| Extension | Users | Rating (count) | Updated | Note |
|---|---|---|---|---|
| AIPRM for ChatGPT | 1,000,000 | 4.5 (3.4K) | 29 Oct 2026 | Prompt library inside ChatGPT |
| SEO META in 1 CLICK | 900,000 | 4.9 (1.3K) | 31 Aug 2024 | One job only |
| Ubersuggest | 600,000 | 4.8 (1.2K) | 18 Dec 2026 | |
| GMB Everywhere | 300,000 | 4.5 (114) | 14 Dec 2026 | One niche: Google Business Profiles |
| SEO Minion | 200,000 | **1.7** (798) | 16 Nov 2026 | Rating is very low; reason not checked |
| Website SEO Checker (Sitechecker) | 100,000 | 4.6 (225) | 20 Mar 2026 | |
| SEO Pro Extension (MarketingSyrup) | 100,000 | 4.8 (82) | 20 Nov 2024 | Made by one consultant |
| fatrank: rank checker + AI visibility (FATJOE) | 40,000 | 4.0 (229) | 22 Nov 2026 | Agency owns it, added "AI visibility" to the name |
| KWScanner | 10,000 | 5.0 (559) | 29 Dec 2026 | |
| KWS Everywhere | 9,000 | 5.0 (231) | 27 Dec 2026 | |

### 1d. What the top 10 look like per store search

| Search | Largest | Smallest | Reading (inference) |
|---|---|---|---|
| ai visibility | Adobe 10,000 | 8 | 9 of 10 have under 1,000 users. Name match beats size |
| query fan out | RESONEO 3,000 | 22 | 9 results. Open field |
| chatgpt rank tracker | FanoutFox 3,000 | 3 | A 3-user extension is on page one |
| chatgpt seo | AIPRM 1,000,000 | 3 | |
| seo | SEOquake 1,000,000 | 3,000 | Closed field |

### 1e. Firefox (observed, addons.mozilla.org API, average daily users)

SEOquake 11,975; Similarweb 8,000 (last updated 2019); Detailed 6,907; Keywords Everywhere 6,323; Ahrefs 4,472; SEO Minion 1,475; Mangools 610. The largest fan-out add-on has 7 daily users. Firefox is 1 to 2% of Chrome size here.

### 1f. Link value

Every maker link I read on Chrome Web Store pages has `rel="ugc nofollow"`. So the store page gives reach and a brand result, not a followed link.

## 2. MCP directories and AI app stores

### 2a. Claude marketplace (claude.com/marketplace/plugins, formerly connectors) (observed)

2,598 listings. The page data holds a `rank` number per listing. The page does not say what rank means; I read it as the default sort order (inference). No user counts are shown for connectors.

| Listing | Rank | Trending rank | Added |
|---|---|---|---|
| HubSpot | 18 | 98 | 12 Nov 2025 |
| Semrush | 82 | 220 | 13 May 2026 |
| Ahrefs | 87 | 172 | 23 Jan 2026 |
| **OpenSEO** (open source) | **137** | 107 | 26 Aug 2026 |
| Ubersuggest | 184 | 192 | 31 Jul 2026 |
| OpenRush | 342 | 324 | 11 Jul 2026 |
| Similarweb | 395 | 752 | 23 Jan 2026 |
| Peec AI | 420 | 423 | 17 Apr 2026 |
| Rampify (small) | 421 | **16** | 5 Oct 2026 |
| Local Falcon | 480 | 201 | 8 Mar 2026 |
| Profound | 641 | 614 | 16 Jun 2026 |
| AthenaHQ | 997 | 795 | 18 Jun 2026 |
| Botify | 1008 | 667 | 23 Sep 2026 |
| Conductor | 1037 | 845 | 29 Jul 2026 |
| OpenLens | 1391 | 500 | 11 Jul 2026 |
| Notra | 1547 | 772 | 26 Sep 2026 |
| Writesonic (plugin) | 2498 | 2495 | 27 Aug 2026 |

Not found in the list by name: SE Ranking, Surfer, Frase, Otterly, Trakkr, LLMrefs, Mangools, Nightwatch, Promptwatch, Rankability, Geoptie, Keyword.com, Keywords Everywhere.

- SearchFit SEO, a free skills plugin, shows **6,216 installs** (only 293 of 2,598 listings show an install number).
- Automations.app (GitHub: email-marketing-skills-hub) has about 17 SEO and marketing plugins listed, one per search phrase ("AI Visibility", "AI Search & SERP", "Ahrefs Skills", "Semrush Skills"). Some descriptions carry a "promotion disclosure". This is a many-pages play inside the marketplace.
- Each listing has its own page, for example https://claude.com/marketplace/plugins/ahrefs, with title "Ahrefs plugin | Claude by Anthropic", a canonical tag and no noindex. Links to the maker's site, docs and privacy page carry `noopener noreferrer`, with **no nofollow**.
- The page has a "Submit a plugin" link.

### 2b. ChatGPT apps directory (chatgpt.com/apps) (observed)

434 app names in the page data. SEO names found: Ahrefs, Semrush, SE Ranking, Similarweb, HubSpot, Ubersuggest, BrightEdge, Brand24, GSC Wizard. None of Peec, Profound, Otterly, Trakkr, Frase, Writesonic, Surfer. This may be only part of the full directory. The app page I fetched is built by script, with no title or canonical in the raw HTML, so its search value looks low (inference).

### 2c. Official MCP registry (registry.modelcontextprotocol.io, public API) (observed)

- Own listing: Ahrefs `com.ahrefs/mcp` (4 Nov 2026), SE Ranking `com.seranking/mcp` (23 Dec 2026), Keywords Everywhere (10 Sep 2026), Frase `io.frase/mcp-server` (29 Dec 2026), Rankability `io.github.gotchseo/rankability` (4 Nov 2026), Trakkr `io.github.macklpgr/trakkr-mcp` (3 Nov 2026) and a second Trakkr server for OpenAI Ads.
- No own listing found by name search: Semrush, HubSpot, Similarweb, Peec, Profound, Otterly, Surfer, Writesonic, LLMrefs, Mangools, Nightwatch, Promptwatch, Geoptie, Keyword.com. Other people publish "semrush" and "hubspot" servers there instead.
- Crowding: "ai-visibility" matches 61 servers, "aeo" 58 (this includes unrelated names such as "aeon"), "visibility" at least 100. Many are free no-key checkers.

### 2d. Other directories

| Directory | Size | Who is there / usage | Link to maker site |
|---|---|---|---|
| PulseMCP | 21,470+ servers | Ahrefs: est. 929,000 visitors all time, 73,200 this week, rank #134 (their estimate) | Site link `nofollow`; "source" links to ahrefs.com/mcp and GitHub `noopener` only, so followed |
| mcp.so | not read | "ahrefs" gives 14 results; the official Ahrefs server is not in the first ones, OpenSEO is first | Main buttons `noopener noreferrer` (followed); links in the description `nofollow ugc` |
| Glama | 157,236 servers; 1,581 match SEO | Has its own page "20 Best SEO MCP Servers, December 2026" | see 2e |
| Smithery | default list shows 215 servers, the ones I read were all by Arcade; banner says its proxy and managed identity shut down on 31 Oct | see 2e | see 2e |
| Cursor directory | blocked me (429), stopped | unknown | unknown |

### 2e. Where a small MCP server can list, cost and link (observed)

| Place | Cost | How | Link to maker site |
|---|---|---|---|
| Claude directory | No partner programme or fee mentioned; needs a **paid Claude plan** (free accounts cannot submit) | Developer portal at claude.ai/directory/manage; Anthropic checks each one. Docs: https://claude.com/docs/directory/publish | Followed on claude.com/marketplace pages (`noopener noreferrer`) |
| ChatGPT and Codex plugin directory | Cost not stated on what I read | Needs individual or business verification, then a review. One directory now serves both ChatGPT and Codex. Docs: https://developers.openai.com/plugins/deploy/submission | Not checked |
| Official MCP registry | Free (inference: open API and publishing tool) | Publish a server record; other directories read it | It is an API, not a page with links |
| PulseMCP | No fee shown, no account | Put an AI catalog file on your own domain, submit its address at https://www.pulsemcp.com/submit | Site link nofollow; MCP page and GitHub links followed |
| mcpservers.org | Free (review within 2 weeks) or $39 (24 hours) | Form at https://mcpservers.org/submit | Free listing nofollow; $39 says "Dofollow link (DR 72)" |
| mcp.so | $69 or $99 shown; text says it "skips the queue", so a free queue may exist (unknown) | https://mcp.so/submit | $69 promises a "dofollow project link". Claims 266,000 monthly users (vendor claim) |
| Glama | Fee not checked | "Add Server" button; also shows servers from the official registry | README links `ugc nofollow`; the connector page I read had no link to the maker's site |
| Smithery | Unknown | Being folded into Arcade | Ahrefs page links to ahrefs.com with no rel, so followed |
| punkpeye/awesome-mcp-servers (99,759 stars) | Free | Pull request; must include a backlink to your own Glama listing | GitHub link, usually nofollow (not checked) |
| skills.sh | Free | `npx skills add <owner/repo>` from a public repo; installs are counted | `ugc nofollow` |

**Best free order for a small server (my recommendation):** Claude directory, official registry, PulseMCP, Glama plus awesome-mcp-servers, mcpservers.org free, ChatGPT/Codex directory.

### 2f. Usage counts by directory

- Claude: no user counts for connectors, only a rank number. 293 listings show installs. SearchFit SEO 6,216; Superpowers 1,009,371 for scale.
- ChatGPT: no counts in the page data I read.
- PulseMCP: visitor estimates per server (Ahrefs 73,200 this week). My search pages for "seo" and "ai visibility" gave no readable list. The site says heavy automated reading gets blocked, so I stopped.
- Smithery: no use counts seen on the Ahrefs page.


## 3. GitHub: skills and open source are the biggest new channel (observed)

| Repo | Stars | Created | Sends people to |
|---|---|---|---|
| coreyhaines31/marketingskills | 69,828 | 15 Jan 2026 | marketing-skills.com |
| AgriciDaniel/claude-seo | 37,336 | 7 Feb 2026 | paid Skool community |
| every-app/open-seo | 31,792 | 27 Feb 2026 | openseo.so ("open source alternative to Semrush and Ahrefs") |
| Ryze-AI-Adgent/open-seo-mcp-claude-skills | 13,223 | 29 Aug 2026 | get-ryze.ai |
| zubair-trabzada/geo-seo-claude | 12,611 | 18 Feb 2026 | paid Skool community |
| Albert-Weasker/niubigeo | 11,573 | 3 Sep 2026 | niubigeo.ai |
| TheCraigHewitt/seomachine | 7,713 | 29 Oct 2025 | seomachine.io |
| Illyism/seo-skills | 2,743 | 10 Jun 2026 | il.ly/skills |
| Auriti-Labs/geo-optimizer-skill | 1,554 | 18 Feb 2026 | geoready.dev |
| onvoyage-ai/gtm-engineer-skills | 1,401 | 26 Feb 2026 | |
| elmohq/elmo | 983 | 29 Aug 2025 | elmohq.com |
| crawlseo/crawlseo | 767 | 6 Apr 2026 | crawlseo.cloud |
| **Company repos** | | | |
| Writesonic/GPTRouter | 451 | 2023 | |
| seranking/seo-skills | 241 | 24 Apr 2026 | seranking.com |
| ahrefs/ahrefs-mcp-server | 98 | 25 Apr 2025 | |
| semrush/skills | 22 | 14 Sep 2026 | Semrush MCP docs |
| trakkr-aisearch/awesome-geo | 9 | 27 May 2026 | trakkr.ai |
| Writesonic/ai-visibility-skills | 1 | 6 Dec 2026 | writesonic.com/free-tools/claude-seo-skills |
| Rankability repos (gotchseo) | 0 | Sep 2026 | |

Stars can be bought and I did not check them. punkpeye/awesome-mcp-servers has 99,759 stars.

### 3b. Skill installs on skills.sh (observed; each number is per skill, counted by the site's own install command)

| Skill | Installs |
|---|---|
| coreyhaines31/marketingskills `seo-audit` | 299,101 |
| coreyhaines31/marketingskills `ai-seo` | 201,708 |
| coreyhaines31/marketingskills `programmatic-seo` | 189,909 |
| iannuttall/seo `seo` | 77,036 |
| addyosmani/web-quality-skills `seo` | 65,816 |
| resciencelab/opc-skills `seo-geo` | 62,697 |
| firecrawl `firecrawl-seo-audit` | 32,799 |
| iannuttall/seo-skills `ai-search-visibility` | 13,399 |
| agricidaniel/claude-seo `seo-geo` | 10,632 |
| every-app/open-seo `ai-visibility-audit` | 3,472 |
| seranking/seo-skills, all 32 together | 3,700 |

A public skills repo is also copied by other sites (skills.sh, claudeskills.info, tessl.io, skillselion.com showed up for "claude seo skills github"). seranking/seo-skills was the first result for that search with only 241 stars, so a clear repo name can rank without many stars.

## 4. npm packages (observed, weekly downloads; bots and build servers inflate these)

dataforseo-client 57,741; dataforseo-mcp-server 15,113; @profoundai/client 12,109; @houtini/seo-audit-console 2,716; @frase/mcp-server 1,121; openai-ads-mcp (Trakkr) 352; @peec-ai/agent-surface 359; @seranking/n8n-nodes-seranking 108; n8n-nodes-rankability 27; llmrefs 9. No own MCP package from Otterly, Mangools, Geoptie or Promptwatch was found (the "otterly-mcp" package belongs to someone else).

## 5. WordPress.org plugins (observed, active installs)

| Plugin | Installs | Note |
|---|---|---|
| HubSpot (leadin) | 200,000 | |
| **Website LLMs.txt** | **50,000** | One-job plugin; its text links to completeseo.com |
| Squirrly "GEO Plugin" | 30,000 | Older SEO plugin renamed for GEO |
| Semrush SEO Writing Assistant | 8,000 | |
| Surfer | 5,000 | |
| LLMs.txt and LLMs-Full.txt Generator | 4,000 | |
| LovedByAI | 3,000 | AI search optimisation, small company |
| Semrush Connector | 2,000 | |
| VigIA AI Visibility | 2,000 | Small Spanish maker |
| Writesonic | 1,000 | |
| Visibility (native-aeo-pack) | 900 | |
| RankReady | 600 | |
| Frase | 300 | |
| Profound Agent Analytics | 200 | |

Search found no plugin for Otterly, Rankability, Nightwatch or SE Ranking. Links inside plugin descriptions are `nofollow ugc`.

## 6. Company landing pages for these assets (observed)

| Company | Extension page | MCP page |
|---|---|---|
| Ahrefs | ahrefs.com/seo-toolbar and detailed.com/extension | ahrefs.com/seo-mcp |
| Semrush | SEOquake site redirects to a Backlinko free checker | semrush.com/mcp |
| SE Ranking | not tried | seranking.com/mcp.html plus a docs page |
| Surfer | surfer.ai/keyword-surfer-extension (surferseo.com now goes to surfer.ai) | surfer.ai/mcp |
| Mangools | mangools.com/seo-extension | mangools.com/mcp, title "Best SEO MCP Server for AI Assistants" |
| Similarweb | similarweb.com/corp/extension | not at the address I tried |
| Rankability | rankability.com/chrome-extension | rankability.com/mcp, title "AI Visibility MCP Server for Agencies" |
| Writesonic | old /chrome-extension gives 410 Gone | writesonic.com/mcp |
| Peec / Otterly / Trakkr / Frase / Keyword.com | not tried | peec.ai/mcp, otterly.ai/features/mcp, trakkr.ai/mcp, frase.io/features/mcp, keyword.com/mcp |
| Profound, LLMrefs, Promptwatch, Nightwatch, Geoptie | LLMrefs and Nightwatch: 404 at the guessed address; others not tried | 404 at the guessed address; they may have one elsewhere |

## 7. Other marketplaces

| Place | What I saw |
|---|---|
| Zapier | Pages exist for Semrush ("SEMrush Integrations") and SE Ranking. No page at the obvious address for Ahrefs or Peec. The Semrush page is open to search engines and showed no link to semrush.com |
| n8n | DataForSEO has an integration page. Company node packages: SE Ranking 108 weekly npm downloads, Rankability 27, Keywords Everywhere 28 |
| Semrush App Center | Page loads at semrush.com/apps; app list and user counts not read |

## 8. What these pages do for search

- Observed: the extension and MCP landing pages in section 6 target plain phrases ("SEO MCP Server", "AI Visibility MCP Server for Agencies", "Free AI SEO Chrome Extension").
- Observed: store and directory pages fill the results for "chatgpt query fan out chrome extension" and "seo mcp server". The search tool I used is not Google itself, so Google positions are unknown.
- Unknown: traffic and number of links each landing page gets. No free source was read for this.

## 9. What could not be checked

- **Cursor directory:** blocked with 429, stopped. **LobeHub:** 402 (payment asked), stopped. **Glama API:** needs a key.
- **Edge add-ons:** the search page is built by script; no counts read.
- **Smithery:** search showed only Arcade's own servers, so company presence and use counts are unknown.
- **GitHub MCP registry page:** loads, but I did not get a company list from it.
- **Not checked at all, for time:** Google Workspace Marketplace, Looker Studio, Slack, HubSpot marketplace, Shopify app store, Make, PyPI downloads, Semrush App Center counts.
- **ChatGPT directory:** 434 names may not be the full list, so "not found" there is weak evidence.
- **Claude rank:** meaning not stated on the page.
- **Company absence** in any list means "not found by name on this date", not proof.
- **Stars, installs and ratings** were not tested for fakes.

