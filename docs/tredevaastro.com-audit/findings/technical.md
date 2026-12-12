# Technical SEO findings: tredevaastro.com (2026-12-12)
Score: 52/100. Already-known items (307 trailing slash, www DNS, http no redirect, soft-404) not repeated except where they add detail.

## High
1. Homepage and 14 dynamic sitemap URLs serve the generic shell. /, /blog/1-5, /reports/1-7, /astrologers/22-23 return 3,047 B with the homepage title and canonical `https://tredevaastro.com/` and a 6-word hidden H1. Detail pages have no unique raw title, description, canonical or content. Google will treat them as duplicates of the homepage and may drop them from the index. Fix: prerender these routes (or SSR from data), each with a self-canonical, or remove them from the sitemap until they are prerendered.
2. Prerendered "content" is visually hidden. On sub-pages (~5.9 KB) the H1, intro and a 50-link site nav sit in a 1px clipped, absolutely positioned div. The same nav is repeated on every page. The homepage raw HTML has only the hidden H1 and no links. Risk: hidden-text/cloaking heuristics, and no body copy for ranking. Fix: prerender the real visible page content (hero, copy, links) and don't clip it.
3. No JSON-LD on any sampled page (home, free-kundli, horoscope). Add Organization and WebSite on the homepage, BreadcrumbList on sub-pages, and FAQPage, Article, Product or Person where relevant. Static schema must be in the prerendered HTML.
4. Soft-404 is broader than known. Any unknown path, `/llms.txt` included, returns 200 with the homepage shell and canonical to `/`. Cloudflare `not_found_handling: 404-page` plus a real 404.html is needed. Also add a real llms.txt if wanted.

## Medium
5. HSTS missing (plus http not redirecting). Once http to https is fixed, send `Strict-Transport-Security: max-age=31536000; includeSubDomains`. Use a `_headers` file in the assets dir or Cloudflare rules.
6. Asset caching. Hashed `/assets/*` (index-*.js is 855 KB uncompressed) sends `cache-control: public, max-age=0, must-revalidate`. Set `public, max-age=31536000, immutable` for `/assets/*` via `_headers`. HTML can stay revalidating.
7. CWV risk (source inspection): a single 855 KB entry bundle plus 4 modulepreloads, including `adminService` (admin code loaded for public visitors; code-split it). Render-blocking Google Fonts CSS (3 families, many weights; self-host or trim). With the shell empty, LCP depends fully on JS execution. Expect poor LCP/INP on mid-range mobile. Field data not measured; run PSI/CrUX.
8. Homepage meta description is 176 chars (limit about 160, will truncate). og:description differs from meta description. og:image is `/logo.png` (probably square, not 1200x630) with twitter:card summary_large_image. Provide a proper 1200x630 social image per page.
9. Sitemap quality. All 66 `lastmod` are 2026-12-12 (build date, so it signals nothing). `changefreq` and `priority` are ignored by Google. Slug `/ask-tredevastro` looks like a typo of the brand and is inconsistent with TredevaAstro. Decide now, then 301 if renamed. Sitemap URLs are non-trailing-slash while the site currently 307s to a slash (confirm after the deploy that sitemap, canonicals and redirects all agree). Thin or utility pages (`/raghav-booking`, `/apply-astrologer`) are fine to keep, but consider noindex for transactional ones.
10. Robots.txt: `Disallow: /free-kundli/result`, `/account/` etc. are fine. Prefer `Disallow: /cart` as exact paths (it also blocks `/cartoon`). AI crawler policy is unspecified (default allow); decide on GPTBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot.

## Low
11. Missing CSP, X-Content-Type-Options, X-Frame-Options/frame-ancestors, Referrer-Policy, Permissions-Policy. Add through `_headers`.
12. TLS: cert valid, TLS 1.3, but expires 2027-01-18 (36 days). Confirm Cloudflare auto-renewal. Wildcard SAN covers www, so adding a www DNS record plus redirect is easy.
13. `<meta name="keywords">` is unused by Google; harmless. No `theme-color`, no manifest or apple-touch-icon (only a png favicon). No hreflang (single English site, OK). The site targets Hindi terms (`Hind` font, rashifal); if Hindi pages are planned, use hreflang (see seo-hreflang).
14. Mobile: viewport is present and correct. Touch targets and tap sizing can't be verified from the shell; test the rendered app.

## Passing
HTTPS with a valid cert and TLS 1.3; HTTP/2 and h3; robots.txt valid with a Sitemap declaration; sitemap.xml parses (66 URLs); unique titles and self-canonicals on prerendered sub-pages; index,follow robots meta; lang=en; charset and viewport set; doctype present; no mixed content.

## Browser sandbox
No rendering was run (raw fetch only); no sandbox issues.
