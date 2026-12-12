# GEO Audit: tredevaastro.com (2026-12-12)
Heuristic checklist score: **22/100** (not a predicted citation rate). Citability 5/25, Structure 4/20, Multi-modal 2/15, Authority 3/20, Technical 8/20.

## Findings
- CRITICAL: Pure client-rendered SPA. Raw HTML is 3 KB: empty `#root` plus a visually hidden H1 (clip/1px). About 12 words of text for non-JS crawlers (most AI crawlers do not run JS). Nothing citable. The hidden H1 also risks a hidden-text flag; replace it with real SSR/prerendered content.
- CRITICAL: Entity grounding. WebSearch "TredevaAstro" returned zero relevant results (only Astro/Astra noise). "tredevaastro.com astrology consultation" returned no page from the domain. The brand is not recognised by the search layer.
- HIGH: robots.txt has `User-agent: *` Allow / with private-path Disallows only. No bot is blocked, so OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot and Applebot are allowed. GPTBot, ClaudeBot, CCBot, Google-Extended and Applebot-Extended are allowed by default (training). Sitemap is declared (66 URLs), but those URLs likely render empty to non-JS fetchers.
- HIGH: No JSON-LD, no sameAs, no Organization/WebSite schema in the homepage HTML. No author, date or citation signals.
- MEDIUM: /llms.txt returns 200 text/html (soft-404 serving the SPA shell). It is effectively absent and should return a real 404 or a valid text/plain file. It has no Google ranking weight.
- MEDIUM: Agent-readiness. `Accept: text/markdown` returns text/html. /.well-known/security.txt and /.well-known/api-catalog return 200 HTML (soft-404). The server has a catch-all SPA fallback, which pollutes discovery. No accessibility-tree check was possible without JS rendering, and the raw DOM has no semantic landmarks.
- LOW: Open Graph and Twitter tags are present. The og:image is the logo only. The meta description is fine but generic ("verified astrologers" is unsourced).
- RSL 1.0: not found.

## Search and Entity Grounding Check (WebSearch Proxy; not a Live Assistant Visibility Snapshot)
Point-in-time; results vary by model, session and location. Recheck: **2027-01-11**.
| query | type | appeared | domain_cited | sources | factual_errors |
|---|---|---|---|---|---|
| TredevaAstro | brand | No | No | wikipedia Astro/Astra, esa.int, github ppp-one/astra | n/a |
| tredevaastro.com astrology consultation | brand+category | No | No | astroved, vedanet, astrotalk, fiverr | n/a |
| online Vedic astrologer consultation India best | category | No | No | astroyogi, astroved, indiamart, freepressjournal | n/a |
Only 3 of the 5-6 planned queries were run. Two more (use-case: "free kundli online", "panchang today") are pending.

## Off-Site Entity Matrix
No sameAs declared. No LinkedIn, YouTube, X, GitHub, GBP, Wikidata or Wikipedia profile was found via search. Not verified directly. fact_contradictions: none observable (no profiles exist).

## Platform readiness (qualitative)
Google AIO: weak (Googlebot may render JS, but there is no entity signal). ChatGPT/Perplexity/Copilot: poor (non-JS fetch yields nothing).

## Top 5 changes
1. Prerender/SSR the public routes (home, astrologers, free-kundli, academy, blog) with real text content. Codebase, 3-10 days.
2. Replace the visually hidden H1 with visible content. Codebase, 1 hour.
3. Add Organization/WebSite JSON-LD with sameAs, plus Person schema for the astrologers. Codebase, 0.5 day.
4. Create and link LinkedIn, YouTube, X, Instagram and Google Business profiles using identical name and facts. Off-Site, 1-2 days, then ongoing.
5. Return real 404s for unknown paths, and publish a valid /llms.txt plus Markdown for key pages. Codebase/hosting, 0.5 day.
