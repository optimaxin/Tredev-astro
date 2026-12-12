# Structured Data Re-audit: https://tredevaastro.com (2026-12-12, post-deploy)

Method: curl raw HTML plus Playwright-rendered DOM (networkidle + 2.5s) for /, /free-kundli, /sade-sati, /panchang, /about, /blog, /astrologers. No repo source edited. Browser sandbox was on.

## Before / After
| Page | Before (raw / rendered) | After raw | After rendered | Canonical match |
|---|---|---|---|---|
| / | none / Organization+WebSite (no @id) | Organization + WebSite, @id set | identical | yes |
| /free-kundli | none / BreadcrumbList | BreadcrumbList + WebApplication | identical | yes |
| /sade-sati | not sampled | BreadcrumbList + WebApplication | identical | yes |
| /panchang | not sampled | BreadcrumbList + WebApplication | identical | yes |
| /about | not completed | BreadcrumbList + AboutPage | identical | yes |
| /blog | not sampled (/blog/1 was) | BreadcrumbList + WebPage | identical | yes |
| /astrologers | none / BreadcrumbList | BreadcrumbList + WebPage | identical | yes |

Resolved: the previous High item (JSON-LD only in the rendered DOM) is fixed. Raw and rendered JSON-LD are byte-for-byte equivalent on all 7 pages.

## Checks
- Valid JSON: PASS on all 7. Each page has exactly one ld+json script containing a top-level array of nodes (each with @context https://schema.org). Valid JSON-LD.
- Duplicates/conflicts after hydration: PASS. Script count is 1 raw and 1 rendered; no client-side re-injection, no second Organization/WebSite/BreadcrumbList.
- URLs vs canonicals: PASS. Every node url, breadcrumb item and the canonical link are absolute https://tredevaastro.com/... with identical paths (no trailing-slash drift, apart from the home "/").
- @id resolution: PARTIAL. Defined on / only: #organization, #website. Referenced elsewhere: WebApplication.provider -> #organization; AboutPage/WebPage.isPartOf -> #website. Resolves across pages (the references are valid and the targets exist at https://tredevaastro.com/), but on sub-pages the referenced nodes are not defined in the same document. Google generally tolerates this; strict in-document graph consumers will see dangling references. Optional hardening: include a minimal Organization/WebSite stub with the same @id, or use inline provider {"@type":"Organization","name","url"}.
- BreadcrumbList: PASS. Positions 1,2 sequential, absolute items, last item includes item URL (allowed).
- logo.png: HTTP 200 image/png (dimensions not verified here).

## Remaining gaps
1. Medium: Organization lacks sameAs and contactPoint (TO CONFIRM, not invented).
2. Medium: WebApplication offers price 0 / isAccessibleForFree true is asserted; confirm tools are really free with no paywall. applicationCategory LifestyleApplication is acceptable; no aggregateRating (correct). WebApplication is not a Google rich result type here, entity markup only.
3. Medium: /blog/{id} (Article/BlogPosting), /store and /reports/{id} (Product+Offer), astrologer profiles (Person/ProfessionalService), other tool pages not re-checked in this pass; the prior recommendations still stand.
4. Low: /astrologers is a plain WebPage; ItemList/CollectionPage optional. /blog could be Blog/CollectionPage (optional).
5. Low: WebSite has no SearchAction (correct unless a real search URL exists). Cross-page @id dangling (see above).
6. Low: Sitemap has 66 URLs; only the 7 sampled pages were verified, so confirm other prerendered pages carry the same blocks.

## TO CONFIRM
- sameAs social URLs; support email/phone for contactPoint
- Tools truly free (price 0)
- Product prices/currency, astrologer credentials/ratings, blog authors/dates
- Existence of a site search URL
