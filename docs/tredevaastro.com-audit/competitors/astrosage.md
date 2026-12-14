# AstroSage (astrosage.com) competitive teardown

Method: ~12 public WebFetch/WebSearch requests on 2026-12-12. WebFetch returns rendered text converted to markdown, so it cannot see raw HTML. Title, meta description, canonical, hreflang and JSON-LD were mostly NOT observable. "V" = verified in fetched content, "I" = inference, "U" = unverified/needs a real crawl (view-source, Screaming Frog, Ahrefs).

## 1. Findings

| Area | Finding | Status |
|---|---|---|
| robots.txt | Only `User-agent:*` / `Allow:*`. No Disallow, no Sitemap line. | V |
| Sitemaps | `/sitemap.xml` and `/sitemap_index.xml` both returned 404. Sitemap location and size unknown (may be elsewhere or none). | V (404), size U |
| URL architecture | Legacy `.asp` URLs (`/horoscope/daily-aries-horoscope.asp`, `/2027/aries-horoscope-2027.asp`, `/free/hindi-kundli.asp`) mixed with clean folders (`/kundli/`, `/sade-sati/`, `/rashifal/`). Year in URL (`/2026/rashifal-2026.asp`, `/2027/...`). | V |
| Programmatic pages | Visible: 12 signs x period (daily, yearly) x language. No city or year-by-date kundli pages seen. Total page count not measurable. | V partial, scale U |
| Languages | 13 regional versions: Hindi on subdomain `hindi.astrosage.com`; Tamil, Telugu, Kannada, Gujarati, Marathi, Bengali, Malayalam, Urdu, Nepali, Odia, Assamese, Punjabi on folders (`/tamil/rasi-palan/`). Plain-link language switcher. Hindi page is Hindi-first, not a mirror of English. | V |
| hreflang | Not visible in rendered text. Whether present in `<head>` is unknown. | U |
| Kundli page (`/kundli/`) | H1 "Kundli". H2s: Free Online Kundli Software; Create Online Janam Kundli; Try Our Kundli Matching Software Now; Frequently Asked Questions. 5 FAQ H3s (e.g. "What is Janam Kundli?", "What is Navamsa chart?"). About 500-600 editorial words under the tool. Links to Hindi Kundli, Matchmaking, Kundli Software, How To Read A Kundli, 2026 predictions. | V |
| Page title (kundli) | Probably "Kundli - Create Free Online Kundali by Date of Birth and Time" (header text, not confirmed as `<title>`). Exact-match keyword plus "by date of birth and time" modifiers. | V partial |
| Schema | Not determinable. | U |
| Daily horoscope page | H1 "Daily Horoscope"; 5 H2 explainers (science behind, why interest, how to know, remedies) around 450 words; dated heading with today's date. No author byline, no last-updated stamp. | V |
| Rashifal / Sade Sati / matching | Present in main nav. Sade Sati has a free report and a paid Life Report. `/sade-sati/` exists on hindi subdomain. `/kundli-matching/` guess 404'd, so the real URL differs. | V |
| Content engine | "Jyotish Patrika" section (articles, panchang, festivals) plus a user article-submission link (`/article/article.asp`). Article volume and dates not visible. | V partial |
| Authors | Founder Punit Pandey named ("the brain behind AstroSage.com"). Editorial pages have no individual bylines; "our scholarly Astrologers". Astrologer marketplace profiles show experience (4-12+ yrs), specialties, languages, ratings. | V |
| Trust claims (self-reported) | About 11M monthly / 1.2M daily users; 6.75 crore app downloads; 700,000 registered astrologers; "80% India market share"; mobile app since 2001; "most used Vedic astrology software on Internet"; Kundli software "about 15 years ago"; 10 crore AI answers; AAAP vetting program. All unverified claims. | V (claim only) |
| Ecosystem | Sister properties: varta (consultation), marriage, panchang, babynames, kpastrology, astrologer directory, astrosage.shop, buy (reports), celebrity, ascloud, magazine. Many iOS/Android apps (Kundli Software, AstroSage Kundli: AI Astrology). | V |
| Monetization | Banner ad, popup "First Call/Chat FREE", paid reports from Rs 299, Brihat Kundli, gemstones, chat Rs 11-35/min. Kundli page itself showed no third-party ads. | V |
| Rendering/speed | Cannot tell from WebFetch. Content for FAQs and headings was present in fetched text, which suggests server-rendered or static HTML (inference only). Heavy modals (sign-in, consult) and promo blocks in markup. | I / U |

## 2. Why they win (ranked by likely impact)

1. **Brand and navigational demand (I, high confidence).** Claimed 15-25 years of operation, 80% share claim, and 6.75 crore app downloads. People search "astrosage kundli", and brand/direct usage plus repeat visits are strong ranking signals Google rewards. A new site cannot match this on those head terms.
2. **Tool-first pages that satisfy intent immediately (V).** The query "free kundli online" wants a generator. Their `/kundli/` page leads with the form and puts a modest 500-word explainer plus FAQ underneath. A clean, simple structure, not content bloat, is what matches intent.
3. **Backlinks and ecosystem (I, U).** About 13 languages, a dozen sister domains, apps, and a 700k-astrologer network produce a very large link and mention footprint. Cannot see backlinks without Ahrefs/Moz; treat as near-certain but unmeasured.
4. **Regional language coverage (V).** 13 languages with native-language URLs capture "rashifal", "kundli" in Hindi, Tamil, etc. queries where there is far less competition and where quality English sites do not compete.
5. **Freshness at scale (V partial).** Daily horoscope with today's date, year-stamped rashifal pages (2026/2027) carried forward annually. Fresh dated content for high-volume recurring queries.
6. **Product depth (V).** 50+ page kundli report, matching, sade sati report, paid upgrade path. Engagement (return visits, long sessions) is likely strong.
7. **App-to-web loops (I).** Apps and the web account share sign-in and saved charts; users return by brand. Cannot measure.

Not evidenced as drivers: schema (unknown), hreflang (unknown), page speed (unknown), thin programmatic city pages (none seen).

## 3. Where they are beatable

| Weak spot | Evidence | Counter-move for TredevaAstro |
|---|---|---|
| Thin, generic explainers | Kundli page about 550 words; daily horoscope about 450 words of generic "science behind horoscope" copy with no byline or updated stamp (V). | Write deeper, original guides for each tool: how to read each house, dasha, yogas, worked sample charts with screenshots; 1,500-2,500 words with real FAQ. |
| No author/E-E-A-T on content | Editorial pages have no individual author; only a founder mention (V). | Named astrologers with bio, credentials, years, photo on every article; reviewer line and "last reviewed" date; Person schema. |
| Legacy URLs and dated stack | `.asp` URLs, mixed subdomain/folder language structure, no sitemap at standard paths (V). | Clean slugs, one consistent language structure (`/hi/`), XML sitemap index declared in robots.txt, correct self-referencing hreflang plus x-default, Article/FAQPage/SoftwareApplication schema. |
| Ad/sales pressure | Sign-in modal, "free first call" popup, banner, paid-report upsells, shop blocks on a free-tool page (V). | Promise a no-login, no-popup chart. Gate nothing for the basic kundli. Offer PDF without sign-up and monetize later, softly. |
| Self-reported, unverifiable trust claims | All numbers are claims; no third-party proof visible (V). | Use verifiable proof instead: real astrologer credentials, honest methodology page (ayanamsa, Swiss Ephemeris, house system), accuracy disclaimers, privacy statement for birth data. |
| Generic daily content | Daily horoscope page is a templated explainer (V). | Do fewer things better: a dated, per-sign daily note with a genuine transit reason ("Moon in Rohini today") and a short astrologer-written paragraph. |
| Head-term difficulty | They hold head terms through brand strength (I). | Do not fight "free kundli online" first. Target long-tail and specific intents: "kundli with dasha and navamsa", "sade sati calculator by date of birth", "manglik dosh check", "kundli milan 36 gunas with explanation", plus Hindi equivalents, and city/state-specific intents only where unique value exists (not thin city pages). |
| Language depth | 13 languages but Hindi page is just a differently laid out copy, with plain-link switcher (V). | Launch Hindi first with natively written content (not translation), then Marathi/Gujarati/Bengali/Tamil by traffic. Add hreflang properly. |
| Speed/UX | Heavy modals and promo blocks in the markup (V); speed itself unmeasured (U). | Ship a lightweight, SSR/static page; target LCP under 2.0 s and INP under 200 ms on mid-range Android over 4G; measure with PageSpeed/CrUX before claiming an advantage. |
| Backlinks | Unmeasured (U). | Earn links with unique assets: free ephemeris/panchang data pages, embeddable kundli widget, Hindi festival calendar, PR with named astrologers, directory and Hindi-news mentions. |

Suggested 90-day order: (1) tool plus 3 deep supporting guides and author pages; (2) sitemap, schema, hreflang, speed baseline; (3) 20 long-tail pages (EN and HI); (4) link-asset launch; (5) refresh cadence with visible "updated" dates.

## 4. Limitations and next steps

- WebFetch strips `<head>`, so title, meta description, canonical, hreflang, JSON-LD and Core Web Vitals were not verified. Run view-source or Screaming Frog/Lighthouse on `/kundli/`, `/rashifal/`, `hindi.astrosage.com/` to settle them.
- Sitemap and total page count not found: try the sitemap in Google Search (`site:astrosage.com`) or Ahrefs/Semrush for indexed page count, top organic pages, and referring domains.
- Several guessed URLs (`/kundli-matching/`, `/sade-sati/` on www, `hindi.../kundli/`) returned 404; this is a fetch limit, not proof that the pages are missing.
- User-count and market-share numbers are AstroSage's own claims.
