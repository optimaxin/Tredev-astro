# Competitor teardown: drikpanchang.com, ganeshaspeaks.com, instaastro.com

Date of research: 2026-12-12. Public pages only, ~20 requests total.
Legend: [V] verified from a fetched page/sitemap/robots.txt; [I] inferred, not directly seen.

## Method and limits
- Competitor pick: ganeshaspeaks.com and instaastro.com both appeared in the "shubh muhurat 2027" SERP
  (ganeshaspeaks with 4+ URLs, instaastro with 2+). astroyogi.com appeared only for kundli matching; astroved.com did not
  appear in any query. [V from WebSearch]
- NOT measured: actual rankings, traffic, backlinks, Core Web Vitals, rendered JSON-LD. WebFetch returns text-converted
  pages, so schema/title/meta absence in output means "not visible", not "absent". Treat all schema rows as [unknown].
- WebSearch is US-only, so India SERP order was not observed. Which sites rank for which query is therefore partly [I].

## Findings: drikpanchang.com
| Area | Finding | Status |
|---|---|---|
| Sitemap | Single flat `drik-sitemap.xml` (urlset, not an index), ~325 KB of text, no `<lastmod>` at all. Paths by topic and language: /panchang/, /festivals/, /shubh-dates/, /vrats/, /ekadashis/, /iskcon/, /kundali/ plus language folders (assamese, bengali, tamil, kannada...) | V |
| Programmatic pattern | One URL per page type (e.g. /panchang/day-panchang.html, /muhurat/choghadiya.html); date and city are query/state, not path. Default city New Delhi, with a location-change feature | V (default), I (query-param mechanism) |
| Today page | H1 "Online Day Panchang for New Delhi"; title line starts with the full date ("December 12, 2026 Panchang, Panchanga, Panchangam for New Delhi...") so the date is in the title | V |
| Depth | Day panchang: tithi, nakshatra, yoga, karana, sunrise/moonrise, Rahu Kalam, Yamaganda, Gulika, Abhijit, Brahma Muhurta, Dur Muhurtam, Varjyam, Chandrabalam/Tarabalam, Udaya Lagna, Samvat, Ayanamsha, Julian Day, plus ~explanatory notes. Choghadiya: day+night tables, live "current slot" countdown, ~12 explanatory sections | V |
| Internal linking | Prev/next day, month/year jumpers (links to Dec 2025 and Dec 2027), related cards (Bhadra, Panchak, Ravi Yoga, Guru Pushya...), in-body links choghadiya <-> panchang <-> rahu kalam <-> abhijit | V |
| Languages | English + 11 (Hindi, Bengali, Tamil, Telugu, Kannada, Malayalam, Marathi, Gujarati, Odia, Assamese, Sanskrit) | V |
| Geography | Footer regional sitemaps: World, US, UK, Malaysia, Australia, India, Canada | V |
| Freshness | Live clock and "Go to Today"; no visible "last updated" text. Date-bearing title is the freshness signal | V |
| Trust | "devotionally made & hosted in India", mobile apps, FAQ, Contact, Careers, tutorials, comments, donations/ad-free subscription. No named astrologer bylines on utility pages | V |
| Monetization | Mostly ad/subscription/donation, not consultation sales on the utility pages. Content stays uncluttered by sales funnels | V |
| Horoscope matching | /jyotisha/horoscope-match/horoscope-match.html exists and appears in the matching SERP | V (existence, SERP) |
| robots.txt | Blocks /ajax/ and /dp-api/ for all, fully blocks 17 bots incl. CCBot, Bytespider, cohere-ai, Diffbot, YouBot, Baiduspider, Sogou. Googlebot allowed | V |
| Not found | /muhurat/vivah-muhurat.html and /shubh-dates/shubh-muhurat-marriage.html?year=2027 returned 404, so my URL guesses for the muhurat section were wrong; the 2027 muhurat page URL on drik was not confirmed | V (404s) |
| Schema, speed, rendering | Not determinable from fetched text | unknown |

## Findings: ganeshaspeaks.com
| Area | Finding | Status |
|---|---|---|
| Sitemap architecture | Sitemap index with 27 child sitemaps: choghadiya, hora, panchang, muhurat, horoscope, festival-calendar, kundli, predictions (8 files), zodiac-signs, baby-names, tarot, vastu, numerology, learn-astrology | V |
| Programmatic pattern | `/panchang/{city}/{geonames-style-id}/` and `/choghadiya/{city}/{id}/`, each with a `/hindi/` twin. ~450-550 English cities visible in the first 100k chars of each sitemap (full size larger, unread), largely NON-Indian (Iran, Greece, Belarus, South Africa, Thailand, Indonesia, Sri Lanka) | V |
| Date in URL | No. Dates are not in the path; the city page is a single evergreen URL refreshed daily | V |
| Freshness | choghadiya/hora/panchang sitemaps lastmod 2026-12-12 (all entries share one timestamp, batch regeneration); festival-calendar lastmod 2026-12-11; horoscope sitemap 2026-12-10 | V |
| Muhurat 2027 | `/muhurat/2027/` hub: title "Shubh Muhurat 2027: Auspicious Dates, Tithi & Timings for All Ceremonies"; ~1,000-1,300 words, 14 summary blocks, ~20 activity sub-pages (marriage, griha pravesh, mundan, namkaran, vehicle, gold, ring ceremony...), 5-question FAQ, Hindi twin. Sub-pages carry real date tables (e.g. 15 Jan 2027 marriage with time window, nakshatra, tithi). Also an `/amp/` variant | V |
| Content weaknesses | Hub is shallow; some blocks off-topic (anecdotes); no byline, no last-updated; a /2025/ URL showed different 2027 dates than /2027/ (internal inconsistency in SERP snippets) | V / V |
| Hindi | `/hindi/` mirror across sections. Note robots disallows `/hi/` and `/freehoroscopes/` (suggests legacy path cleanup) | V |
| Monetization | Heavy: Talk/Chat with astrologer, discounted reports, "Bejan Daruwalla" brand attached | V |
| Authority | Long-running brand (assumption: 20+ years), celebrity astrologer brand, but individual pages lack bylines | I |
| Schema (FAQ visible, markup not confirmed) | unknown |

## Findings: instaastro.com
| Area | Finding | Status |
|---|---|---|
| Sitemap | Flat urlset, ~1,000+ URLs, no lastmod; every entry `changefreq=daily`, `priority=1.0` (undifferentiated, low-quality signal); duplicates present | V |
| Muhurat 2027 | `/shubh-muhurat-2027/` hub + 8 activity sub-pages (marriage, griha-pravesh, mundan, vehicle-buying, gold-buying, namkaran, property-purchase, ring-ceremony). Hub is thin and lists NO dates; sub-pages carry the dates. Title "Shubh Muhurat 2027 Dates: Marriage, Griha Pravesh & More" | V |
| Matching | `/match-making/` ("Free Kundli Milan for Marriage of two people") appears in matching SERP | V |
| Freshness | No visible last-updated; footer "(c) 2026"; image file names still say 2026 | V |
| Internal links | Panchang/choghadiya/kundli links only in header/footer nav, not in body | V |
| Trust | No author bylines. Conversion-first: Rs 1 first consultation, app-install, OTP login modal | V |
| Why it still ranks | Probably brand/app traffic and activity-specific "2027" URL slugs matching query wording | I |

## Why they win (ranked)
1. Utility pages that ARE the answer: drik's day-panchang/choghadiya pages give the full computed table immediately, with date in the title, live "now" slot, and no sales funnel above the fold. Query intent for "aaj ka panchang" and "choghadiya today" is "show me the numbers", and these pages do exactly that. [V content, I causality]
2. Computed-data moat and coverage: drik computes sunrise-based panchang for any location in 12 languages; ganeshaspeaks has ~500+ city pages with Hindi twins. Hard for content-only sites to replicate. [V]
3. Brand/entity authority and age (drik is a 20-year-old reference; ganeshaspeaks a household astrology brand), plus app presence driving branded search. [I, no backlink data]
4. Year + activity URL taxonomy for muhurat: `/muhurat/2027/{activity}/` mirrors search wording ("griha pravesh muhurat 2027"), each with date tables. Both ganeshaspeaks and instaastro use it. [V]
5. Strong internal mesh on drik (panchang <-> choghadiya <-> rahu kalam <-> abhijit <-> prev/next day <-> year). [V]
6. Freshness signalling: dated title (drik), batch lastmod (ganeshaspeaks). Note ganeshaspeaks' identical timestamps are a weak, manufactured signal. [V]
7. Rashifal: news publishers (Aaj Tak, Patrika, Prabhat Khabar, Navbharat, The India Moves) dominate daily Hindi rashifal results; astro brands are not visible in that SERP sample. [V from WebSearch]

## Where they are beatable
- Muhurat 2027: hubs are shallow (ganeshaspeaks ~1.1k words; instaastro lists no dates), no bylines, no "last verified", and the competitors' own pages contradict each other and themselves (2025-URL vs 2027-URL dates). A page with one verified, source-cited table per activity, month-by-month, with a visible astrologer reviewer and update log, is more useful. [V]
- Instaastro: undifferentiated sitemap, nav-only internal links, consultation-first UX, no E-E-A-T signals on content. [V]
- Ganeshaspeaks: city pages skew to non-Indian cities (Tehran, Medan); Indian long-tail city coverage not confirmed in the sample I read. Heavy upsell. [V / I]
- Drik: English UI-heavy, dense, no personalization, ads/ad-free subscription; comparatively weak on plain-language Hindi explainers and "what should I do today" guidance. [I]
- Rashifal: no astro brand dominates; originality + early-morning publishing + named astrologer can compete with news sites. [I]
- Honest limit: you cannot beat drik on raw computed panchang for the head query "aaj ka panchang" soon. Target long tail first.

## Counter-moves for a small new site (feasible build)
Assumes TredevaAstro is Astro (static/SSR). Compute panchang with a vetted open library (e.g. Swiss Ephemeris/ `pyswisseph` or a JS port) at build time; validate against drik for 30 sample dates/cities before launch.
1. **Daily panchang, Indian cities only, pre-rendered**: `/panchang/{city}/` (evergreen "today") plus dated `/panchang/{city}/{yyyy-mm-dd}/` for rolling window (today-7 to +60 days). Start with top 30 Indian cities, then 100. 30 x 70 = ~2,100 pages, fine for static build. Date in title/H1 ("Aaj ka Panchang 13 December 2026, Delhi"). Hindi first, English second, hreflang pairs.
2. **Choghadiya same grid**: `/choghadiya/{city}/` and dated. Reuse the same computed row; add a "current slot" widget in JS and a short Hindi explainer. Link panchang <-> choghadiya <-> rahu kaal <-> abhijit on every page.
3. **Muhurat 2027**: `/muhurat/2027/`, `/muhurat/2027/{activity}/` (vivah, griha-pravesh, mundan, namkaran, vehicle, gold, property, ring ceremony, annaprashan), then `/muhurat/2027/{activity}/{month}/`. Each: date table (date, weekday, tithi, nakshatra, time window), explanation, FAQ, reviewer name, "last verified" date, source (named panchang method, Lahiri). ~10 x 13 = ~130 pages. Do this first: it is time-sensitive (2027 weddings are being planned now) and competitor hubs are weak.
4. **Festival pages**: `/festivals/{name}/2027/` with date, puja muhurat, vidhi, katha; seed ~40 festivals/vrats, plus ekadashi list. Cross-link to the matching date's panchang page.
5. **Rashifal**: `/rashifal/{rashi}/aaj/` plus `/rashifal/aaj/` hub, Hindi-first, published before 6 AM IST, with prior days archived at dated URLs. Named astrologer byline. Keep original; avoid auto-generated filler.
6. **Horoscope matching**: one strong tool page (Ashtakoot 36 gun + Mangal dosha), result page with indexable explainer for each kuta, and a gun-score FAQ. Do not generate a page per name pair.
7. **Index-bloat guardrails**: index only today-7/+60 days; canonicalize older dates to month pages; noindex thin city/date combos for tiny cities; split sitemaps by type with true `lastmod` (only changed pages). Do not copy competitors' `changefreq=daily priority=1.0` on everything.
8. **Trust layer**: about/methodology page (ephemeris, ayanamsha, sunrise definition), author bio pages with credentials, visible "last verified", correction contact. Add JSON-LD: Organization, WebSite, BreadcrumbList, FAQPage (only on visible FAQs), Person for authors, Event for festivals. Validate with Rich Results Test.
9. **Technical**: static HTML with no client-side data fetch for core tables, tiny JS, font-display swap, Hindi font subsetting, edge cache, daily rebuild via cron/CI at ~00:30 IST. Check Lighthouse mobile >= 90 on 3 template types.
10. **Measure**: Search Console per-template segments; track the five target queries weekly; start with long tails ("rahu kaal today {city}", "griha pravesh muhurat 2027 {month}", "kundli milan hindi").

## Open items for follow-up (not verified here)
- Full URL counts of each sitemap (only first ~100k chars of each were read).
- Rendered schema, CWV, backlinks (needs Ahrefs/CrUX/PageSpeed).
- India-localized SERP positions (needs Search Console or a rank tracker with IN geo).
