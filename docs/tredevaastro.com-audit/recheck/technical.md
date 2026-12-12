# Technical SEO re-check: tredevaastro.com (2026-12-12, post-deploy)
Score: 64/100 (was 52). Live curl with cache-busting query strings; no browser rendering run, so no sandbox issues. Field CWV not measured.

## Before / after
| # | Finding | Before | Now | Status |
|---|---|---|---|---|
| 1 | Home + 14 dynamic sitemap URLs (/blog/1-5, /reports/1-7, /astrologers/22-23) serve generic shell | 3,047 B, home title/canonical | 4,015 B shell, home title, canonical `/`. Verified /blog/1, /reports/1, /astrologers/22. 15 of 66 sitemap URLs share the home title | STILL OPEN (High) |
| 2 | Prerendered content hidden/clipped | 1px clipped div | Tool pages (checked free-kundli, horoscope, kundli-matching, panchang, numerology): visible `<main>` with H1, intro, H2, list, ~230-295 words, 52-link nav. Home still only a clipped 1px H1. /about, /blog, /astrologers still contain the clipped pattern (158-171 words) | PARTLY FIXED |
| 3 | No JSON-LD | none | Static JSON-LD in raw HTML: Organization+WebSite on home; BreadcrumbList+WebApplication on free-kundli, BreadcrumbList on horoscope (1 block each). Not validated against Rich Results; no FAQ/Article/Person on detail pages (those are shell) | FIXED for home/tool pages; open for dynamic pages |
| 4 | Soft-404 (unknown path and /llms.txt return 200 shell) | 200 | Unknown path 200 (4,015 B), /llms.txt 200 | STILL OPEN (High) |
| 5 | HSTS missing; http not redirecting | missing | No `strict-transport-security` header; `http://tredevaastro.com/` returns 200 with no redirect to https | STILL OPEN |
| 6 | /assets/* caching | max-age=0 | `public, max-age=31536000, immutable` on index-CapkokzZ.js | FIXED |
| 7 | CWV risk | 855 KB entry, render-blocking fonts, adminService preload | Fonts now non-blocking (media=print/onload swap, noscript fallback; still 3 families with many weights). Entry bundle 856,006 B raw (246 KB gzip/br transferred), unchanged. adminService modulepreload still on public pages. Still CSR | PARTLY FIXED |
| 8 | Home meta description 176 chars; og:description mismatch; og:image logo.png | 176 | Meta description 142 chars (fixed). og:description still differs ("A modern astrology ecosystem..."). og:image still /logo.png with summary_large_image | PARTLY FIXED |
| 9 | Sitemap quality | 66 lastmod all build date; /ask-tredevastro slug; slash mismatch | Still 66 URLs, all lastmod 2026-12-12. Slash mismatch resolved (see below). Slug not re-checked | STILL OPEN (lastmod) / slash FIXED |
| 10 | robots.txt: `Disallow: /cart` prefix; AI crawler policy | as-is | Unchanged (`/cart` still a prefix match; no AI-bot rules) | STILL OPEN (Medium-Low) |
| 11 | Security headers | none | `x-content-type-options: nosniff` and `referrer-policy: strict-origin-when-cross-origin` present. Still missing HSTS, CSP, frame-ancestors/X-Frame-Options, Permissions-Policy | PARTLY FIXED |
| 12 | Cert expiry | 2027-01-18 | Same cert, notAfter 2027-01-18 (37 days). Confirm auto-renew | STILL OPEN (monitor) |
| 13 | theme-color/manifest/apple-touch-icon | missing | Not present in home head | STILL OPEN (Low) |
| 14 | Mobile viewport | ok | ok | PASS |
| - | Trailing-slash 307 | /path -> /path/ (307), clashing with sitemap/canonical | `/free-kundli/` -> 307 `/free-kundli`; `/free-kundli` 200; canonical and sitemap are slashless and agree. Note it is still a 307 (temporary), not 301/308 | FIXED (direction); consider 301/308 |
| - | www host | no DNS | still does not resolve | STILL OPEN |

## New / notes
- N1 (Low): the trailing-slash redirect is a 307; Google treats it as temporary but will still follow it. Prefer permanent.
- N2 (Low): /contact returns the 4,015 B generic shell (home title/canonical, 6 words). Unknown whether it is meant to be indexable; it is in the same bucket as item 1.
- N3 (Low): the explainer text is in `<main>` but `lang="en"` page copy is unchanged for Hindi terms; nothing new.
- Sitemap sample: all 66 URLs fetched; no non-200 responses; 15 share the home title, the rest have unique titles.

## Remaining priority
1. Prerender (or SSR) /blog, /reports, /astrologers detail pages with unique title/canonical, or remove from sitemap.
2. Real 404 (`not_found_handling: 404-page` + 404.html).
3. http->https redirect and HSTS; add www DNS + redirect.
4. Visible content on home, /about, /blog, /astrologers; social 1200x630 image; code-split adminService.

## Score rationale
Fixed: caching, trailing slash, JSON-LD, meta length, partial visible content, nosniff/referrer, non-blocking fonts. Both High items (shell duplicates, soft-404) and the transport items (no https redirect, no HSTS) remain, which caps the score at the mid-60s.
