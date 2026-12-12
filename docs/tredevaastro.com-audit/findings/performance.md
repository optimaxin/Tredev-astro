# Performance findings: tredevaastro.com (2026-12-12)

Method: PSI API was rate-limited (no API key), so local Lighthouse 13.5.0 (score only from the wrapper) plus curl and source inspection. No CrUX or field data. LCP, INP and CLS values were NOT obtained (the wrapper returns only the category score), so those are unmeasured.

## Lighthouse performance score (lab)
| Page | Mobile | Desktop |
|---|---|---|
| / | 50 | 57 |
| /free-kundli | 44 | 50 |
| /horoscope | 70 | 62 |
| /astrologers | 54 | 66 |

All measured pages are below 90. CWV pass/fail: unknown (no field data).

## Findings
1. Client-rendered SPA (Vite/React). The raw HTML is ~3 KB with only a visually hidden H1. Everything renders after JS, so LCP is gated on JS download, parse and execution.
2. Main bundle index-CJVe3ClN.js is 243.5 KB brotli. AppContext chunk is 63 KB and the CSS is 40 KB (brotli), roughly 350 KB of critical-path code. Entry chunks include adminService (admin code in the public path).
3. Render-blocking: the render-blocking CSS and the Google Fonts stylesheet (3 families: Cormorant Garamond, DM Sans, Hind, many weights/italics) are loaded via a blocking `<link rel=stylesheet>`. This adds a third-party DNS+TLS+CSS round trip before first paint.
4. TTFB: 0.82-0.89 s from this location (Paris Cloudflare edge). It is above the 0.8 s "good" threshold. HTML has `cache-control: max-age=0, must-revalidate`; `cf-cache-status: HIT`, so the delay looks like a network/edge or Worker cost rather than origin.
5. Redirects: /free-kundli/, /horoscope/ and /astrologers/ (trailing slash) return 307 to the non-slash URL. That adds ~0.8 s to any link or backlink using the slash form. The canonical URLs should be linked without the trailing slash, or the redirect should be a cached 301.
6. Videos (smaller than the request implied):
   - Hero3.mp4 is 719 KB (718,826 B) and sea-storm.mp4 is 688 KB. The 12 MB sea-storm.mp4 is only in /Extra, not deployed.
   - Hero3.mp4 is the hero background: `autoplay muted loop playsinline`, no `preload`, no `poster`. It is not a blocker by bytes, but there is no poster, so a poster-less video can become the LCP element and delay it.
   - sea-storm.mp4 uses `preload="none"` with a jpg fallback for reduced motion. This is fine.
   - Videos are served with Range support and 1-day cache.
7. Caching: hashed /assets/* get `max-age=0, must-revalidate` (revalidated on every visit, no immutable). Cloudflare notes in `_headers` assume far-cache defaults, but the live response proves otherwise. Media and png get 1 day + SWR (OK). /logo.png is 84 KB (oversized for a favicon/logo; convert to WebP/SVG).
8. Fonts: `display=swap` is set (good), but 3 families with many weights add requests; no self-hosting or preload of the critical face. Risk of font-swap CLS with Cormorant (serif display) vs fallback.
9. INP proxy: heavy framer-motion animation in the Hero and a large single bundle suggest main-thread long tasks. Unverified.
10. Unknown routes under /videos/* return the SPA HTML with 200 (soft 404).

## Recommendations (by impact)
1. Prerender/SSG the home, /free-kundli, /horoscope and /astrologers routes (or add SSR); expected to be the largest LCP gain.
2. Set `Cache-Control: public, max-age=31536000, immutable` for /assets/* in `_headers` (add an `/assets/*` rule). This gives faster repeat visits.
3. Route-split the entry bundle: lazy-load admin, AppContext-heavy, and below-the-fold sections; check whether adminService belongs in the entry; analyze with rollup-visualizer.
4. Self-host the fonts (woff2 subset, 1-2 weights, preload the primary), or load the stylesheet non-blocking; drop unused weights/italics.
5. Add `poster` (a small WebP of the first frame) plus `preload="metadata"` to the Hero video; skip the video on mobile/Save-Data; recompress to H.264 ≤ 400 KB or use WebM/AV1.
6. Fix the trailing-slash 307s (use non-slash links in sitemap/internal links; make the redirect a 301).
7. Compress logo.png (84 KB) to a WebP/SVG with explicit width/height.
8. Re-run with a PSI API key to get LCP/INP/CLS and CrUX field data.
