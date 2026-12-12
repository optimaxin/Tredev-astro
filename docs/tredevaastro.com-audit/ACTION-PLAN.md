# Action Plan — tredevaastro.com

Order matters: prerendering real content unblocks most of the rest.

## Quick wins (hours)

| # | Action | Surface | Effort | Verify / falsify | Leading indicator |
|---|---|---|---|---|---|
| 1 | Submit `sitemap.xml` in Search Console; Request indexing for `/` and top tool pages | GSC | 10 min | Sitemaps shows "Success", 66 discovered | GSC "Discovered" count |
| 2 | Deploy JSON-LD change; fix local build (`rm -rf node_modules && npm i`) | Codebase | 30 min | `curl -s /free-kundli \| grep ld+json` returns WebApplication | Rich Results Test valid |
| 3 | Immutable cache for `/assets/*` in `public/_headers` | Codebase | 15 min | `cache-control: …immutable` on hashed files | Repeat-visit Lighthouse |
| 4 | Cloudflare: Always Use HTTPS; add `www` DNS + redirect to apex; enable HSTS after | Cloudflare | 30 min | `curl -I http://…` → 301; `www` resolves | Single host in GSC |
| 5 | Remove or noindex `/astrologers` until real data; remove the 14 duplicate-shell URLs from sitemap until prerendered | Codebase | 1 h | GSC no longer reports duplicate-canonical for them | Fewer "Duplicate" in Pages report |
| 6 | Shorten home meta description (<160); 1200×630 og:image | Codebase | 30 min | Preview in social debugger | — |
| 7 | Fix homepage card copy, brand spelling, `/ask-tredevastro` slug (add 301 if renamed) | Codebase | 1–2 h | Visual check | — |
| 8 | Confirm TLS auto-renew (expires 2027-01-18) | Cloudflare | 5 min | Cert date after renewal | — |

## Strategic investments

| # | Action | Effort | Depends on | Verify / falsify | Leading indicator | 30-day recheck |
|---|---|---|---|---|---|---|
| A | **Prerender/SSR real visible content** for public routes (replace hidden H1/nav with visible copy ≥300–500 words per tool page: what it is, method, FAQ-style Q&A, internal links) | 3–10 days | — | Raw HTML (`curl`) contains body text; GSC "Page indexing" rises | Indexed page count | Compare indexed vs 66 |
| B | Prerender entity pages (`/blog/:id`, `/reports/:id`, `/astrologers/:id`) with self-canonical + BlogPosting/Product/Person markup | 2–4 days | A, real data, authors/prices | Each URL has unique title/canonical in raw HTML | Duplicate-canonical count → 0 | |
| C | E-E-A-T pack: named astrologer bios/credentials, real About page, contact details, methodology on `/our-approach`, visible "last updated" dates, fuller disclaimer | 2–3 days | Your input | Pages show named authors; Org `contactPoint` added | Brand-query impressions | |
| D | Off-site entity: consistent LinkedIn, YouTube, X, Instagram, Google Business Profile; add `sameAs` | 1–2 days + ongoing | Profile URLs | Brand search shows owned profiles | Brand SERP | Recheck ~2027-01-11 |
| E | Content roadmap: 2027 vivah/griha pravesh muhurat hubs, city-level choghadiya/panchang, Hinglish explainers, per-rashi 2027 pages (see `findings/cluster.md`) | Ongoing | A | Pages indexed, impressions on mid-tail queries | GSC impressions | |
| F | Performance: code-split entry, move admin code out of public bundle, self-host/subset fonts, hero video poster + skip on mobile, compress logo | 2–3 days | — | Re-run PSI with API key for LCP/INP/CLS | Lighthouse mobile >70 | |
| G | Real 404s (add `404.html`, keep SPA fallback only for known entity routes), valid `/llms.txt`, resolve cannibalisation (horoscope vs numerology-horoscope; reports vs premium-report) | 1 day | A | Unknown URL → 404 | Soft-404 reports | |
| H | Security headers (CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) | 0.5 day | Quick win 4 | securityheaders.com grade | — | |

## Recheck schedule

- **+7 days:** GSC Pages/Sitemaps reports; confirm JSON-LD live.
- **+30 days (≈2027-01-11):** re-run `/seo audit`, brand entity check, drift baseline (`/seo drift baseline https://tredevaastro.com`).
- Run PageSpeed with an API key to get the missing LCP/INP/CLS numbers.
