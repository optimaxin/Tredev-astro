# Content / E-E-A-T recheck: tredevaastro.com (2026-12-12, post-deploy)
Method: raw HTML (curl) and Playwright render (render_page.py --mode always, sandbox:true) for the same 8 pages plus /sade-sati, /kundli-matching, /choghadiya, and /astrology-tools. content_quality.py on the raw explainers, metadata_template.py on all pages.

## Scores (strict)
| Metric | Before | After | Note |
|---|---|---|---|
| Content quality | 38 | **43** | Real prose added, but ~150-180 words per tool page (not 300-400) and removed from the rendered DOM |
| E-E-A-T overall | 36 | **37** | Almost nothing in the author/entity/trust layer changed |
| Experience | 25 | 25 | No first-hand signals |
| Expertise | 35 | 36 | Accurate definitions, but anonymous |
| Authoritativeness | 20 | 20 | No bios, citations or external recognition |
| Trust | 45 | 45 | Raw-only disclaimer; demo astrologers still live; About unchanged |
| AI-citation readiness | 30 | **38** | Definitions exist in raw HTML only; not in the rendered page, no author or date |

## Page table (words: raw prose body excluding nav link list / rendered words)
| Page | Before rendered | After raw prose | After rendered | Verdict |
|---|---|---|---|---|
| / | 639 | ~5 (hidden h1 only) | ~740 | unchanged; raw still empty, h1 still hidden and differs from rendered h1 |
| /free-kundli | 33 | ~177 tokens | 33 (loader "Aligning the planets...") | improved raw only; content_quality 68, low-density, thin |
| /horoscope | 196 | ~130 | 196 | raw intro added; live transit content is the real strength |
| /panchang | 17 | ~130 | 82 (live data now renders) | better; raw intro is generic |
| /about | 97 | 1 line | 97 | unchanged |
| /blog | 53 | 1 line | 160: 5 article cards (excerpts, read time, one date 2026-08-10) | **changed vs your note**: cards now render, but I found no article links or authors, and the excerpts are truncated; verify the posts exist |
| /astrologers | 37 | 1 line | 70 | still "Demo data for illustration... placeholder" plus 0-rating NewAstro entries and "Celebrity Astrologer" label |
| /our-approach | ~33 | 1 line | 33 | unchanged, still no methodology |
| /sade-sati | n/a | ~150 tokens (q 73) | 257 | thin-content flag |
| /kundli-matching | n/a | ~145 tokens (q 74) | 240 | thin-content flag |
| /choghadiya | n/a | ~127 tokens (q 67) | 217 | low-density and thin |

Metadata: site_risk none/low, no templated metadata, no shared CTAs. Titles are now keyworded on tool pages. Still generic: /about, /our-approach, and homepage title "TredevaAstro - Your Sky. Your Story." (no keywords).

## Static vs rendered (cloaking risk)
- On hydration React replaces `#root`, so the explainer text, the "More tools" nav (52 links) and the disclaimer are **absent from the rendered DOM** on all three sampled tool pages (verified: no "Dhaiya", "gun milan" prose or "entertainment" disclaimer after render). Rendered pages have 0 body links in the extraction.
- Consequence 1: Googlebot's indexing is based on the rendered DOM, so the work likely adds little to the indexed text. Consequence 2: a human sees only a brief flash, then a different page. Raw and rendered are topically consistent and not deceptive in intent, so this is not classic cloaking, but it is text for crawlers that users never read. Low-moderate policy risk, high wasted-effort risk. Fix: render the explainer as visible content below the tool in the React component, or SSR/prerender.
- Contradictions/gaps (unverified claims in raw copy and meta): Sade Sati description promises Dhaiya, "dates and remedies"; the rendered form says only it checks whether Saturn is in the 12th/1st/2nd. Kundli matching raw promises Manglik check and a plain-language summary; the rendered subtitle only says Nakshatra-based Guna Milan. Free-kundli promises dashas/yogas/doshas but the app stayed on a loader in my render. Confirm each output exists after submission, otherwise it is misdescription. Raw h1 differs from rendered (Sade Sati Calculator vs Checker; home hidden h1 vs "Your Stars. Your Dharma. Your Journey.").
- /astro-tools returns HTTP 200 with the homepage shell (4015 bytes, canonical to /), a soft-404 pattern; the real page is /astrology-tools (rendered 140 words, listing only). Do not list /astro-tools in sitemaps/links.
- Metrics caveat: the claimed ~300-400 words per page includes the nav link labels. Actual explainer prose is ~120-180 words.

## Factual accuracy of raw explainer copy
Overall accurate, no major errors. Items to fix or soften:
1. Choghadiya: lists Char as simply "favourable". Many sources call Char neutral/good (movement), so call it "generally favourable/neutral". Also not stated: sequence depends on weekday.
2. Free Kundli: "ascendant changes roughly every two hours" is an average (about 1-3 hours depending on sign and latitude); say "about every two hours on average". Also "signs they occupied at birth" presumes sidereal; state the Lahiri ayanamsa.
3. Horoscope: "Vedic ... read from Moon sign" is fine, but the earlier audit found the live horoscope uses Pluto/Uranus (non-Vedic), contradicting "Vedic". Static copy also says "Aries (Mesha) to Pisces (Meena)" correct.
4. Sade Sati: "Dhaiya (Panoti): 4th or 8th from Moon" is correct; "three phases" is stated but never named (rising/peak/setting); the claim "dates" is unverified in-app. Also Sade Sati is often not termed a "dosha" strictly; /astrology-tools lists it with "dosha checks" (loose).
5. Kundli matching: 8 kootas, 36 points and 18 threshold are correct. Meta description "by name and birth details" unclear. Add that Nadi/Bhakoot dosha cancellations and Manglik exist, and that a score alone is not a verdict.
6. Panchang: five limbs and definitions correct.
No fabricated astronomy claims found; no stated accuracy figures.

## Cross-page fact consistency
No hard contradictions in numbers or dates. Brand spelling still varies ("Tredeva Astro", "TredevaAstro", "TredevAstro"). "Verified astrologers" (title, h1, meta) vs "placeholder content" (rendered) is still an open contradiction, CRITICAL. Blog first-post date 2026-08-10 vs publication_date defaults of 2026-01-01 elsewhere.

## Unchanged and still blocking
1. Demo astrologers live under "Verified" claims. 2. No author bios, credentials, address, contact on /about. 3. Blog cards have no verifiable authors/links. 4. /our-approach without methodology. 5. Explainers need to survive hydration. 6. Homepage raw HTML still has no content or visible h1.
