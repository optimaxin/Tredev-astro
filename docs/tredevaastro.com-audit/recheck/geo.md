# GEO Recheck: tredevaastro.com (2026-12-12, post-deploy)
Heuristic checklist score: **34/100** (was 22). Not a predicted citation rate.

| Dimension | Before | After | Why |
|---|---|---|---|
| Citability (25) | 5 | 9 | Tool pages now have raw-HTML explainers; homepage still empty; thin, no stats or sources |
| Structure (20) | 4 | 8 | Real H1 + 2 H2 + bullet list on tool pages; no question headings; homepage/about/blog have 0 H2 |
| Multi-modal (15) | 2 | 2 | No change; no images, video or tables in raw HTML |
| Authority/Brand (20) | 3 | 5 | Organization/WebSite JSON-LD present; no sameAs, author, dates, citations, entity pages |
| Technical (20) | 8 | 10 | Per-route title/canonical/JSON-LD/body text in raw HTML; soft-404s, hidden H1, llms.txt unresolved |

## Verified in raw HTML (fetched with an OAI-SearchBot UA, no JS)
- `/` is still the shell: 4,015 bytes, about 7 words, H1 still visually hidden (1px/clip). Organization + WebSite JSON-LD present but no `sameAs`, no author/date. The hidden-H1 issue is unresolved.
- Tool pages (free-kundli, panchang, kundli-matching, sade-sati, numerology): 7.4-8.1 KB, own title, self-canonical, BreadcrumbList + WebApplication JSON-LD, one H1, two H2s. /astrology-tools, /about and /blog also return per-page HTML (BreadcrumbList + WebPage/AboutPage).
- Claim check: body text is 235-324 words per tool page, but about 110 of those are the sitewide link list ("More tools" footer). Unique explainer is roughly 170-210 words, not 350-400.
- Unresolved: `/llms.txt` and `/nonexistent-xyz` both return HTTP 200 with the 4,015-byte homepage shell (soft-404; the unknown path even canonicals to `/`). robots.txt unchanged (all bots allowed, sitemap declared; the sitemap lists 66 URLs, but only the page types above were checked). No RSL.

## Passage-level citability (raw HTML only)
| Page | Best passage | Words | Direct answer first? | Verdict |
|---|---|---|---|---|
| /free-kundli | "A kundli, also called a janam kundli or birth chart, is a map of the sky..." | ~55 | Yes (definition first) | Good extractable definition; no source, no numbers; the second paragraph (~40 w) depends on the first |
| /panchang | "The panchang is the Hindu almanac. Its name means 'five limbs'..." | ~50 | Yes | Self-contained, accurate. Page promises "today's" panchang, but raw HTML holds no actual date or values (computed client-side), so it cannot answer "panchang today" |
| /sade-sati | "Sade Sati is the period of about seven and a half years..." | ~50 | Yes | Self-contained, correct. Dhaiya paragraph is thin; no current-transit facts |
Every passage is 40-55 words, below the ~130-170 heuristic, and has no named source, author or date. Citable as definitions only; none carries tool output, data or original facts. The footer link block adds noise. Identical disclaimer and nav on every page.

## Search & Entity Grounding Check (WebSearch Proxy; not a Live Assistant Visibility Snapshot)
Point-in-time; results vary by model, session and location. Recheck: **2027-01-11**.
| query | type | appeared | domain_cited | sources | factual_errors |
|---|---|---|---|---|---|
| TredevaAstro (rerun) | brand | No | No | wikipedia Astro/Astra, esa.int, github ppp-one/astra, nanosats.eu | n/a |
| free kundli online (new) | use-case | No | No | astrotalk.com, astrosage.com, astroyogi.com, instaastro.com, astropatri.com, grahaguru.in, ishvaram.com, astroved.com, anytimeastro.com, appliedjyotish.com, apps.apple.com | n/a |
| panchang today (new) | use-case | No | No | astrotalk.com, amitray.com, anytimeastro.com (also an irrelevant QuickBooks forum hit); the answer said no result carried today's date | n/a |
Earlier queries (2 from the first audit) were not rerun except the brand query; their prior result (No) stands, unverified after deploy. Indexing lag is likely given the deploy is recent, so these show no gain yet, not that the changes failed.

## Off-Site Entity Matrix
No change: no sameAs, no LinkedIn/YouTube/X/GitHub/GBP/Wikidata found. Brand query returns nothing. fact_contradictions: none observable.

## Platform readiness (qualitative)
Google AIO: improved but weak (crawlable per-page content, no entity signals). ChatGPT/Perplexity/Copilot: tool and about pages are now fetchable with definitional text; homepage and dynamic data (panchang values, horoscope) still empty; brand not recognised. No numeric platform scores (no paid tool data).

## Top 5 next changes
1. Replace the hidden-H1 shell on `/` with visible prerendered content (hero, what-we-do, links). Codebase, 0.5-1 day.
2. Return real 404 for unknown paths and /llms.txt, or publish a valid text/plain llms.txt. Codebase/hosting, 0.5 day.
3. Add `sameAs`, plus Person/author with datePublished/dateModified on about/blog/report pages. Codebase, 0.5 day.
4. Create consistent LinkedIn, YouTube, X, Instagram, GBP profiles linking to the domain. Off-Site, 1-2 days.
5. Prerender real daily data (today's tithi/nakshatra/Rahu Kaal with date) on /panchang, and expand explainers to include sourced, 130-170-word answer blocks with question H2s. Codebase, 2-4 days.
