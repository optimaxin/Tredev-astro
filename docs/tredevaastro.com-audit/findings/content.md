# Content Quality / E-E-A-T: tredevaastro.com
Method: Playwright-rendered 8 pages (home, free-kundli, horoscope, panchang, about, blog, astrologers, our-approach); content_quality.py on home/about/horoscope; metadata_template.py on all 8. Rendered with Chromium sandbox on (sandbox:true).
Overall content quality: **38/100**. E-E-A-T: Experience 25, Expertise 35, Authoritativeness 20, Trust 45 (internal model, not Google's).

## Metrics
| Page | Rendered words | Notes |
|---|---|---|
| / | 639 | quality 94, density 0.98, no filler/AI patterns; ok vs 500 floor |
| /about | 97 | thin; quality 77, density 0.43 |
| /horoscope | 196 | live transit text, thin-content flag |
| /astrologers | 37 | roster is demo data |
| /blog | 53 | no articles rendered |
| /free-kundli | 33 (+loader) | tool shell only |
| /panchang | 17 | tool shell only, no explanatory copy |
| /our-approach | ~33 | page body is homepage hero/CTA block |

Metadata: site_risk low; no templated metadata, no shared CTA phrases, all 8 titles/descriptions unique, canonicals correct. Minor: /about and /our-approach titles are generic and lack keywords/brand pattern; /about description is short. Titles in source contain `&amp;` (valid HTML, fine).

## Findings
- **[CRITICAL] Placeholder/demo content live.** /astrologers shows "Demo data for illustration. All names and statistics are placeholder content." while the title claims "Verified Astrologers". This is a trust and misrepresentation risk (YMYL-adjacent, paid consultations). Remove or hide until real, vetted profiles exist.
- **[HIGH] Core pages are tools with almost no crawlable explanatory text.** free-kundli (33 words), panchang (17), blog (53), astrologers (37). Add 400-800 words of methodology, how to read output, FAQs per tool page.
- **[HIGH] Blog is empty.** No posts, no authors, no dates. No topical-authority content. Plan 10-20 expert-authored articles (kundli reading, dashas, Sade Sati, panchang usage) with named authors and credentials.
- **[HIGH] Anonymous expertise.** /about names only the company (OptiMaxin Software Solutions Pvt Ltd) and "respected Acharyas" with no names, credentials, lineage, photos, years of experience, address/contact. No author bylines anywhere. Add team/astrologer bios with verifiable credentials, Person schema, contact details, grievance/support route.
- **[HIGH] Rendering dependence.** 66-71% of visible words exist only after JS on inner pages; BreadcrumbList appears only post-render; rendered DOM has 0 links and no h1 in rendered extraction. Prerender/SSR so crawlers and AI engines see the content. (Raw HTML does hold title/h1/canonical.) Homepage h1 is visually hidden and duplicates the title; use a visible, keyworded h1.
- **[MEDIUM] Copy errors on homepage.** The "Sade Sati" tool card carries the Spirituality blurb ("Moksha timings, meditation affinity..."); a tool card repeats the "Love & Marriage" blurb; "Free Astrology Tools" card repeats the hero tagline. Signals unreviewed bulk copy. Write unique descriptions.
- **[MEDIUM] Shared hero/CTA block** ("When the path feels Unclear, Look to the stars...") appears on blog, our-approach, free-kundli, duplicating homepage language; the our-approach page has no unique approach/methodology text in the render. Our-approach should hold the real methodology (Lahiri ayanamsa, ephemeris source, accuracy limits, remedies policy).
- **[MEDIUM] Horoscope page is a genuine strength but thin.** Real computed transits dated today (2026-12-12) with house counts from Moon sign; transparent about method. Gaps: no named author/astrologer review, no ephemeris source, uses Pluto/Uranus (non-Vedic) in a "Vedic" forecast, generic "Nothing major here right now." Add per-sign static depth (traits, yearly outlook) and a source/method note.
- **[MEDIUM] Freshness inconsistency.** publication_date detected 2024-11-01 on /panchang vs 2026-01-01 default elsewhere; no visible "last updated" or review dates. Add dateModified in schema and visible updated stamps.
- **[LOW] Disclaimer minimal** ("Astrology is for spiritual guidance."). Expand to a clear entertainment/non-professional-advice statement (health, legal, finance) and link /safety, /privacy, /terms.
- **[POSITIVE]** Homepage has 5 JSON-LD blocks; no AI-pattern or filler hits; claims (Lahiri Ayanamsa) are specific; multilingual UI; metadata is clean.

## Cross-page fact consistency
No hard contradictions found in sampled pages (little factual content to compare). Watch items: "verified astrologers" (title/meta) vs placeholder disclaimer (claim contradiction, see CRITICAL); no pricing/counts available to compare; brand written "TredevaAstro", "Tredeva Astro", and "TredevAstro" in URL slugs/commands: standardize.

## AI citation readiness: 30/100
Positives: specific method statements, live computed data. Negatives: little static prose, no definitions/FAQ blocks, no authors, no dates, content mostly post-JS. Add FAQ/definition passages ("What is a kundli?") in server-rendered HTML.

## Priority fixes
1. Remove demo astrologers or label/noindex; 2. SSR/prerender tool pages with explanatory copy; 3. Real About/team/credentials/contact; 4. Launch authored blog; 5. Fix homepage card copy errors; 6. Write real /our-approach methodology; 7. Visible h1 + updated dates.
No titles-and-descriptions.csv produced: no metadata defects warranting rewrites beyond optional /about and /our-approach (see CSV file).
