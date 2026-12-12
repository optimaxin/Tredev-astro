# Performance recheck: tredevaastro.com (2026-12-12, post-deploy)

Method: same as before for comparability. Local Lighthouse 13.5.0 via the claude-seo wrapper (`lighthouse_agentic.run_local`, performance category, default mobile emulation and `--preset=desktop`), run from one machine over a single network. This time the full LHR was read, so FCP, LCP, CLS and TBT are captured. These are lab values, not field data (no CrUX, no PSI key). Each page was run once for the table, with repeats on some pages to show variance.

## Verified deploy items
- Hashed assets: all four assets referenced by the home HTML (index-*.js, AppContext-*.js, adminService-*.js, index-*.css) return `cache-control: public, max-age=31536000, immutable` with `cf-cache-status: HIT`. Before: `max-age=0, must-revalidate`. FIXED.
- Google Fonts: the live home HTML now has the stylesheet as `media="print" onload="this.media='all'"` with a `<noscript>` fallback, plus preconnects. FIXED. Still 3 families with many weights (not self-hosted).
- HTML documents (/, /free-kundli, /horoscope, /astrologers) are still `max-age=0, must-revalidate` (expected, not changed).
- Home HTML still contains only a visually hidden H1 inside `#root`; home is not prerendered. I did not check the tool-page HTML text in this run beyond the Lighthouse results.

## Lighthouse performance score (before -> after)
| Page | Mobile before | Mobile after (runs) | Desktop before | Desktop after (runs) |
|---|---|---|---|---|
| / | 50 | 50, 53 | 57 | 58 |
| /free-kundli | 44 | 45, 46 | 50 | 54, 52 (first attempt errored with no score, then rerun) |
| /horoscope | 70 | 79, 64 | 62 | 71 |
| /astrologers | 54 | 53 | 66 | 57 |

Variance: /horoscope mobile moved 79 vs 64 between two runs of the same build, and /free-kundli desktop 54 vs 52. Differences of roughly 3 points are within noise, and /horoscope shows up to ~15 points of swing. Honest read: /free-kundli improved by a small margin (+1 to +4), /horoscope likely improved on desktop (+9, single run) and is inconclusive on mobile, / is unchanged, /astrologers desktop is lower (-9, single run, could be noise or a real regression, needs repeats). No page is near 90.

## Newly captured metrics (lab, mobile / desktop)
| Page | Mobile FCP | Mobile LCP | Mobile CLS | Mobile TBT | Desktop FCP | Desktop LCP | Desktop CLS | Desktop TBT |
|---|---|---|---|---|---|---|---|---|
| / | 6.7 s (6.3) | 15.8 s (15.8) | 0.011 | 274 ms (190) | 4.5 s | 4.5 s | 0.0001 | 0 ms |
| /free-kundli | 4.4 s (4.7) | 4.8 s (4.7) | 0.400 (0.400) | 24 ms (5) | 3.0 s (3.4) | 3.0 s (3.4) | 0.211 (0.211) | 0 ms |
| /horoscope | 3.3 s (4.8) | 3.3 s (4.8) | 0.001 | 10 ms (7) | 2.3 s | 2.3 s | 0.002 | 0 ms |
| /astrologers | 6.5 s | 6.9 s | 0.117 | 55 ms | 4.7 s | 4.8 s | 0.029 | 0 ms |

Values in parentheses are the repeat run. Thresholds: LCP good <= 2.5 s, CLS good <= 0.1, TBT is a lab proxy for responsiveness (INP cannot be measured in Lighthouse).

Against thresholds (lab only):
- LCP: only /horoscope desktop (2.3 s) is within 2.5 s. Next closest: /free-kundli desktop 3.0 s and /horoscope mobile 3.3 s (first run; 4.8 s on repeat). Home mobile LCP is 15.8 s on both runs (very poor), with FCP 6.3-6.7 s. The LCP element was not identified by my extraction; check the `largest-contentful-paint-element` audit (suspect the hero, since the video has no poster).
- CLS: /free-kundli is the clear problem, 0.40 mobile and 0.21 desktop, reproducible on every run. /astrologers mobile 0.117 is slightly over 0.1. Other pages are good. The new visible prerendered text on tool pages may be shifting when the app hydrates and replaces it, or fonts swapping; this is a plausible cause that I did not verify. I have no before CLS value, so I cannot say whether the deploy caused or worsened this.
- TBT: mostly low; only home mobile is elevated (190-274 ms), consistent with the large entry bundle.

## What did and did not move
- Cache headers: fixed, but Lighthouse does one cold load, so it will not show the gain. The benefit is for repeat visits only.
- Fonts: non-blocking applied. No clear score gain visible in the lab. Home FCP is still 6+ s on mobile, so the main limit is JS download and execution (client-rendered, ~350 KB brotli critical path, 4.1 MB total transfer on home), not fonts.
- Prerendered text on tool pages: /free-kundli and /horoscope mobile FCP are now 3-5 s, and LCP equals FCP on /horoscope and /free-kundli (text paints as LCP). That is consistent with the change working, but I have no before FCP/LCP, so I cannot quantify it.

## Remaining recommendations
1. Fix /free-kundli CLS (0.40 / 0.21): reserve space or match the prerendered markup to the hydrated layout; inspect with the layout-shift-elements audit.
2. Home: investigate the 15.8 s LCP (identify element; likely hero video/imagery; add poster, preload) and 4.1 MB page weight; prerender the home content, not only the tool pages.
3. Reduce the entry bundle and move adminService out of the public path (still loaded from home HTML).
4. Self-host fonts and trim weights.
5. Repeat /astrologers desktop a few times to check if the 66 -> 57 drop is real.
6. Obtain a PSI key for CrUX field data; lab numbers here are single-machine and variable.

Caveats: not run on /astrologers repeats; single location and network; Lighthouse versions identical (13.5.0) to the earlier run.
