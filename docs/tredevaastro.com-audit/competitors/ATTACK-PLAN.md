# Attack Plan — beating AstroSage, Astrotalk, Drik Panchang

Synthesis of `astrosage.md`, `astrotalk.md`, `drik-and-others.md`, `serp-head-terms.md`.
Rankings, volumes and backlinks were NOT measured (WebSearch is US-only; no Ahrefs/GSC). "Why they win" is largely inference.

## Why they win (common thread)

1. **Brand demand** — paid-fuelled (Astrotalk ad spend ~Rs 823 Cr FY26 per third-party reports), app installs, 20+ year history (AstroSage). Not copyable quickly.
2. **The ranking page is the product** — tool/form right after H1 (kundli), live astrologer cards + Call button (consult), full computed table immediately (panchang).
3. **Huge URL surface** — city × date panchang pages (GaneshaSpeaks ~500+ cities, Hindi twins), 144 compatibility pages, tens of thousands of astrologer profiles, year × activity muhurat hubs, 13 languages.
4. **Freshness** — daily pages, recent lastmod.
5. **Server-rendered HTML** (Astrotalk Next.js, TTFB 0.23 s). Tredeva is a client-rendered SPA — our biggest structural handicap.

## Their weak spots (our openings)

- AstroSage: chart gated behind sign-in, popups/upsells on a "free" tool; thin ~450-word daily horoscope with no author or date; legacy `.asp` URLs; no visible sitemap; short 500–600 word kundli explainer + 5 FAQs.
- Astrotalk: contradictory astrologer counts on one page (10,000+ / 48,000 / 50,000+); ~1 MB HTML, `no-store`; reported refund/charge complaints (unverified user claims — position on transparency, don't name them); no city × language × problem long-tail.
- Muhurat 2027 hubs (GaneshaSpeaks, InstaAstro): thin, undated, unbylined, contradict each other on dates.
- Daily rashifal: news publishers rank, not astrology brands.
- Small indie kundli tools rank with thin copy → new entrants are not locked out.

## Reality check on the two head terms

- **free kundli online** (tool SERP): winnable in 6–12 months *if* the tool is crawlable, fast, no-login, and surrounded by topical authority. Needs prerender/SSR of the tool page.
- **talk to astrologer online** (marketplace SERP, ~85% apps/wallets): 12+ months and only with real astrologer supply, real reviews, pricing/refund page. `/astrologers` currently shows demo data — this cannot rank as-is.

## Sequenced plan

### Phase 1 — Foundations (weeks 0–2) — code
1. Deploy keyword titles + FAQs + persistent explainer (done in code, awaiting commit/deploy).
2. Fix `/free-kundli` CLS (0.40 mobile) and home LCP (15.8 s mobile); verify the prerender→hydrate swap isn't the cause.
3. Kundli page: no-login, no-popup chart; FAQ ≥10 (Astrotalk has ~10); tool right after H1.
4. `/astrologers`: real data or noindex. Pricing + refund policy page. Methodology page (ayanamsa, calculation, why dates differ).
5. Real 404s; sitemap with honest `lastmod`; Cloudflare HTTPS/www/HSTS.

### Phase 2 — Winnable long-tail (weeks 2–8) — code + content
6. **Muhurat 2027 hubs**: `/muhurat/2027/{activity}/{month}` (~130 pages) with computed date tables, reviewer name, "last verified" date. Most beatable; peak season approaching.
7. **Programmatic panchang/choghadiya**: prerender top 30–100 Indian cities × rolling window (today−7…+60 days), Hindi-first. Backend already has `calculatePanchang` (`backend/app/api/calculators.routes.ts`). Validate ~30 sample dates/cities against Drik before launch. Index only the rolling window.
8. **Hinglish how-to cluster**: kundli kaise banaye / padhe, ke 12 ghar, kundli without birth time, free dosha checks, kundli in Hindi PDF.
9. **Festival/vrat pages** 2027 (~40), linked to the matching date's panchang.
10. Named, credentialed author bylines on all guides (needs real people).

### Phase 3 — Authority & language (months 2–6)
11. Hindi-first pages with `hreflang`; then top regional languages.
12. Daily Hindi rashifal per sign, published before 6 AM IST, named astrologer byline.
13. Backlinks/PR (astrology bloggers, Hindi media, directories); social profiles + `sameAs`; Google Business Profile.
14. Verified-session reviews only → `Review`/`AggregateRating` with real counts.

### Phase 4 — Consultation SERP (months 6–12+)
15. Working listing with real astrologers, per-minute price, honest free-first-chat offer in title.
16. Topic/language pages: marriage, career, Hindi, Tamil… backed by real supply. Skip thin templated city×problem pages.

## What code cannot do (needs the business)
Real astrologers and credentials; real reviews; backlinks/PR; app + brand marketing budget; contact details; social profiles; reviewer for astrology accuracy.

## Not yet verified
Backlinks, rankings, volumes, competitor Core Web Vitals, competitor titles/meta/hreflang (text-only fetches). Pull GSC data after ~2 weeks; use Ahrefs/Semrush if available.
