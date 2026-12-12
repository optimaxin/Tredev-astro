# SEO Audit — tredevaastro.com (2026-12-12)

Synthesis of the agent findings in `findings/`. Detail lives there; this is the roll-up.

## Scores (heuristic, not predictions)

| Area | Score | Source |
|---|---|---|
| Technical | 52/100 | findings/technical.md |
| Content quality | 38/100 | findings/content.md |
| E-E-A-T | 36/100 | findings/content.md |
| AI-search readiness (GEO) | 22/100 | findings/geo.md |
| AI-citation readiness | 30/100 | findings/content.md |
| Lighthouse perf (mobile / desktop) | home 50/57, free-kundli 44/50, horoscope 70/62 | findings/performance.md |

No overall weighted SEO Health Score is given: Core Web Vitals (LCP/INP/CLS), backlinks and images were not measured.

## Root cause

The site is a client-rendered React SPA. Raw HTML is ~3 KB. Prerendered shells carry correct titles, canonicals and (now) JSON-LD, but the visible body text appears only after JavaScript runs, and the shell's H1/nav text is hidden in a 1px clipped box. Nearly every other finding (thin content, low GEO, slow LCP, weak citability) traces back to this.

## Critical

1. **`/astrologers` shows "Demo data… placeholder content"** while its title/meta says "Verified Astrologers". Contradictory, damages trust, and makes any rating/Person markup misleading. Load real data or noindex until then.
2. **Visible content absent from raw HTML.** Inner pages render 17–196 words (panchang 17, free-kundli 33, astrologers 37, blog 53, about 97, horoscope 196); only home clears 500. Some render only a loader.

## High

3. **14 sitemap URLs serve the homepage shell** (`/blog/1-5`, `/reports/1-7`, `/astrologers/22-23`) with canonical → `/`. Likely treated as duplicates. Prerender with self-canonicals, or remove from the sitemap until then.
4. **Hidden text pattern**: H1/intro/nav in clipped 1px div. Heuristic risk; replace with visible content.
5. **No named authors/credentials/contact**; `/about` names only the company and unnamed "Acharyas". Blog is empty.
6. **Entity absent**: brand search returns nothing; no `sameAs`/social/GBP profiles. (Expected at 2 days old.)

## Medium

7. Hashed `/assets/*` served `max-age=0` — add one-year immutable cache in `public/_headers`.
8. Entry bundle 855 KB raw / 243 KB brotli; `adminService` bundled/preloaded for public visitors; Google Fonts CSS render-blocking.
9. Hero video has no poster; autoplays on mobile.
10. Homepage meta description 176 chars; og:image is the 84 KB logo (use 1200×630).
11. Sitemap `lastmod` = build date for all 66 URLs (no signal). `/ask-tredevastro` slug looks like a brand typo.
12. Homepage tool-card copy errors (Sade Sati card reuses Spirituality blurb, etc.); repeated hero/CTA block on blog/our-approach/free-kundli; `/our-approach` has no methodology text.
13. Brand spelled three ways (TredevaAstro / Tredeva Astro / TredevAstro).
14. `/horoscope` mixes Pluto/Uranus into a "Vedic" forecast.
15. Keyword cannibalisation risk: `/horoscope` vs `/numerology-horoscope`; panchang/choghadiya/muhurat group; `/reports` vs `/premium-report`.
16. Missing/unusable: HSTS, CSP, X-Content-Type-Options, Referrer-Policy; `/llms.txt` and all unknown paths return 200 HTML (soft 404).

## Low

17. `Disallow: /cart` prefix-matches other paths. `meta keywords` unused. No manifest/apple-touch-icon. One-line astrology disclaimer. TLS cert expires 2027-01-18 — confirm auto-renew.

## Done in this session

- `wrangler.jsonc`: `html_handling: drop-trailing-slash`. **Verified live**: `/free-kundli` → 200, `/free-kundli/` → 307 to non-slash. Sitemap/canonical now agree with served URLs.
- JSON-LD (`src/seo/jsonld.ts`, `seoPlugin.ts`, `useSeo.ts`, `index.html`): Organization + WebSite (with `@id`), BreadcrumbList, WebApplication on tool pages, WebPage/AboutPage elsewhere, baked into prerendered HTML. Type-checked and unit-run; **not yet verified in a deployed build** (local `vite build` blocked by a missing `lightningcss` native module).

## Not measured / limitations

- LCP, INP, CLS and CrUX field data: not measured (PSI rate-limited; Lighthouse wrapper gave scores only). Re-run with a PSI API key.
- Backlinks, sitemap-specific, SXO and visual agents were not run; keyword volumes are qualitative (no GSC/DataForSEO). Search Console has no data yet (property is 2 days old).
- Entity-grounding check ran 3 of 5–6 planned queries. Recheck ~2027-01-11.
- `/about`, `/raghav-booking` schema render timed out; `/astrologers` Lighthouse incomplete.
- GEO and entity findings are from WebSearch proxy, not live assistant testing.

## Items needing your input (kept out of markup)

`sameAs` profile URLs, contact email/phone, product prices, blog authors/dates, whether every tool is free (markup currently says free), real astrologer data.
