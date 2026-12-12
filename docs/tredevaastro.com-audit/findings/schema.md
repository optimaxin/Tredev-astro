# Structured Data Audit: https://tredevaastro.com (2026-12-12)

Method: raw HTML (raw/home.html, js_gap raw view) vs Playwright-rendered DOM (render_page.py --mode always, sandbox on). Rendered sample: /, /free-kundli, /blog/1, /astrologers, /store, /reports/1. /raghav-booking and /about were not completed (render timed out).

## Detection
| Page | Raw HTML | Rendered DOM |
|---|---|---|
| / | none (5 words, SPA shell) | Organization + WebSite (one JSON-LD block, 263 bytes) |
| /free-kundli, /blog/1, /astrologers, /store, /reports/1 | none | BreadcrumbList only |

All JSON-LD is injected client-side. Raw HTML carries zero structured data. Google renders JS so it is usually seen, but it is deferred and other crawlers (Bing, AI/LLM fetchers) may miss it. Recommend prerender/SSR or static injection of the JSON-LD in index.html/prerendered output where feasible.

## Validation
- Homepage block: valid JSON, @context https://schema.org, absolute URLs. PASS (minimal).
  - Organization: has name, url, logo. Missing: sameAs, contactPoint, description, email. Verify logo.png meets Google logo guidance (square-ish, >=112x112).
  - WebSite: has name, url. Missing: potentialAction SearchAction (only add if the site has a real search URL), inLanguage, publisher link to Organization (@id).
  - No @id on nodes, so pages cannot reference the Organization entity.
- BreadcrumbList: valid on sampled pages (type detection only; verify item URLs are absolute and position is sequential, last item may omit item).
- Blog posts, tools, astrologers, store/report pages: no type-specific schema.

## Recommended types by page type
| Page type | Recommend | Notes |
|---|---|---|
| Sitewide | Organization (add @id, sameAs, contactPoint), WebSite (@id, publisher -> Organization @id) | Emit on / only; reference by @id elsewhere |
| All inner pages | BreadcrumbList | Already present; keep |
| Tools (/free-kundli, /panchang, /kundli-matching, /numerology, /vastu-calculator, etc.) | WebApplication (name, url, applicationCategory e.g. LifestyleApplication, operatingSystem "Web", offers price 0 only if truly free) | Not a Google rich result for non-software-app eligibility without rating; still useful entity markup. Do not add aggregateRating unless real. |
| Blog /blog/{id} | Article or BlogPosting (headline, image, datePublished, dateModified, author Person, publisher Organization) | Blog index: CollectionPage/Blog optional |
| Astrologers listing /astrologers and individual profiles (/raghav-booking) | Person (jobTitle, knowsAbout, image, url) and/or ProfessionalService with provider/makesOffer; ItemList on listing | Omit credentials, ratings, years of experience, prices unless verified (see TO CONFIRM) |
| Store /store, /reports/{id}, /premium-report | Product + Offer (name, description, image, price, priceCurrency, availability) | Digital reports: Product with Offer; price must match visible page. Merchant-listing eligibility needs shipping/return info for physical goods |
| /pooja, services | Service + Offer | Optional |
| /about, /contact-us | AboutPage / ContactPage | Optional, low value |
| /help-centre | Info only: FAQPage gives no Google SERP benefit (retired May 2026); AI/GEO benefit unconfirmed. Use QAPage only for genuine user Q&A | Low priority |

HowTo: not recommended (deprecated). 

## Priority
1. High: Make JSON-LD available in raw/prerendered HTML.
2. High: Add Article/BlogPosting to blog posts; Product+Offer to reports/store.
3. Medium: WebApplication on tools; Person/ProfessionalService on astrologer pages; enrich Organization (@id, sameAs).
4. Low: AboutPage/ContactPage; FAQPage (Info only).

## TO CONFIRM (not in any deployable JSON-LD)
- Social profile URLs (sameAs), support email/phone for contactPoint
- Report/product prices, currency, availability
- Astrologer names, credentials, experience, ratings/review counts
- Blog author names and datePublished/dateModified per post
- Whether tools are free (offers price 0)
- Whether a site search URL exists for SearchAction

## Notes
No repo source edited; no .jsonld fix files written because implementation is being done by the user in web/frontend/src.
