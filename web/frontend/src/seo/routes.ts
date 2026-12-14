// Single source of truth for page <-> URL <-> SEO metadata.
//
// Pure TypeScript with no browser/React imports on purpose: the SPA
// (AppContext, useSeo) AND the build-time plugin (seoPlugin.ts, which writes
// sitemap.xml and per-route HTML shells) both import this file.

import { cityPanchangMeta, parseCityPanchangId } from './panchangPages.ts';

// Injected at build time by vite.config.ts (SITE_URL env); the fallback keeps
// this file usable from plain Node and tests.
declare const __SITE_URL__: string | undefined;
export const SITE_URL: string =
  (typeof __SITE_URL__ !== 'undefined' && __SITE_URL__) || 'https://tredevaastro.com';
export const SITE_NAME = 'TredevaAstro';
export const DEFAULT_OG_IMAGE = '/logo.png';


export interface RouteDef {
  /** Internal page id (the `page` value in AppContext). */
  page: string;
  /** URL pattern; `:id` marks the selectedId segment. */
  path: string;
  title: string;
  description: string;
  /** false => <meta robots noindex>, excluded from sitemap, Disallow in robots.txt. */
  index: boolean;
  priority?: number;
  changefreq?: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

const pub = (
  page: string, path: string, title: string, description: string,
  priority = 0.7, changefreq: RouteDef['changefreq'] = 'monthly',
): RouteDef => ({ page, path, title, description, index: true, priority, changefreq });

const priv = (page: string, path: string, title: string): RouteDef => ({
  page, path, title, description: `${title} on ${SITE_NAME}.`, index: false,
});

export const ROUTES: RouteDef[] = [
  // ── Public, indexable ──────────────────────────────────────────────────
  pub('home', '/', 'TredevaAstro — Your Sky. Your Story.',
    'Personalized Vedic astrology: free kundli, daily horoscope, panchang, verified astrologer consultations, detailed astrology reports and spiritual products.', 1.0, 'daily'),
  pub('free-kundli', '/free-kundli', 'Free Kundli — Online Janam Kundli & Birth Chart',
    'Generate your free Vedic kundli online with birth chart, planetary positions, nakshatra, dashas and yogas from your date, time and place of birth.', 0.9, 'weekly'),
  pub('horoscope', '/horoscope', 'Daily Horoscope — Today’s Rashifal for All 12 Zodiac Signs',
    'Read today’s Vedic horoscope for all twelve moon signs: love, career, money and health predictions, updated daily.', 0.9, 'daily'),
  pub('panchang', '/panchang', 'Aaj Ka Panchang — Today’s Tithi, Nakshatra, Yoga & Karana',
    'Daily Hindu panchang for your city: tithi, nakshatra, yoga, karana, sunrise, sunset, Rahu Kaal and auspicious timings.', 0.9, 'daily'),
  pub('choghadiya', '/choghadiya', 'Aaj Ka Choghadiya — Today’s Shubh & Ashubh Muhurat Timings',
    'Today’s day and night choghadiya table for your location with auspicious and inauspicious periods.', 0.7, 'daily'),
  pub('muhurat-finder', '/muhurat-finder', 'Muhurat Finder — Auspicious Dates for Marriage, Griha Pravesh & More',
    'Find auspicious muhurat dates and times for weddings, housewarming, vehicle purchase, business launches and other events.', 0.7, 'weekly'),
  pub('abhijit-muhurat', '/abhijit-muhurat', 'Abhijit Muhurat Today — Most Auspicious Time of the Day',
    'Know today’s Abhijit Muhurat start and end time for your city, the most auspicious window of the day in Vedic astrology.', 0.6, 'daily'),
  pub('kundli-matching', '/kundli-matching', 'Kundli Matching (Kundli Milan) — Ashtakoot Gun Milan for Marriage',
    'Free kundli matching by name and birth details: Ashtakoot gun milan score, Manglik dosha check and compatibility analysis.', 0.9, 'monthly'),
  pub('nakshatra-finder', '/nakshatra-finder', 'Nakshatra Finder — Find Your Birth Star',
    'Find your janma nakshatra, pada, ruling planet and characteristics from your date, time and place of birth.', 0.7),
  pub('sade-sati', '/sade-sati', 'Shani Sade Sati Calculator — Check Saturn’s 7½ Year Phase',
    'Check whether you are under Shani Sade Sati or Dhaiya, which phase you are in, its dates and remedies.', 0.8),
  pub('kaal-sarp-dosha', '/kaal-sarp-dosha', 'Kaal Sarp Dosh Calculator — Check Your Kundli',
    'Find out if your birth chart has Kaal Sarp Dosha, its type and effects, based on Rahu and Ketu placement.', 0.8),
  pub('pitra-dosha', '/pitra-dosha', 'Pitra Dosh Calculator — Check Ancestral Dosha & Remedies',
    'Check your birth chart for Pitra Dosha and understand its indications and traditional remedies.', 0.7),
  pub('rahu-ketu-transit', '/rahu-ketu-transit', 'Rahu Ketu Transit — Effects on Your Moon Sign',
    'See how the current Rahu and Ketu transit affects your moon sign, with dates and remedies.', 0.7, 'monthly'),
  pub('moon-sign', '/moon-sign', 'Moon Sign Calculator — Find Your Rashi',
    'Find your Vedic moon sign (Rashi) and what it says about your mind, emotions and temperament.', 0.7),
  pub('ascendant', '/ascendant', 'Ascendant (Lagna) Calculator — Find Your Rising Sign',
    'Calculate your Vedic ascendant (Lagna) from birth time and place and learn what your rising sign means.', 0.7),
  pub('numerology', '/numerology', 'Numerology Calculator — Destiny, Soul & Personality Numbers',
    'Free numerology calculator for your core numbers, with meanings, lucky traits and guidance.', 0.7),
  pub('life-path-number', '/life-path-number', 'Life Path Number Calculator — Numerology',
    'Calculate your numerology life path number from your date of birth and read what it means.', 0.7),
  pub('name-numerology', '/name-numerology', 'Name Numerology Calculator — Name Number Meaning',
    'Find the numerology number of your name and see how it influences your personality and fortune.', 0.7),
  pub('numerology-match', '/numerology-match', 'Numerology Compatibility — Match Two Names or Dates',
    'Check numerology compatibility between two people using names and birth dates.', 0.6),
  pub('flames', '/flames', 'FLAMES Calculator — Friends, Love, Affection, Marriage',
    'Play the classic FLAMES game: enter two names and see the relationship result.', 0.4),
  pub('lucky', '/lucky', 'Lucky Number, Color & Day — Personalized Lucky Calculator',
    'Discover your lucky numbers, colors, days and gemstones based on your birth details.', 0.6),
  pub('baby-name', '/baby-name', 'Baby Name Finder — Names by Nakshatra & Rashi',
    'Find auspicious baby names by nakshatra, rashi and starting letter, with meanings.', 0.7),
  pub('lal-kitab', '/lal-kitab', 'Lal Kitab Horoscope — Predictions & Remedies',
    'Read your Lal Kitab horoscope with planetary predictions and simple traditional upay.', 0.7),
  pub('chinese-zodiac', '/chinese-zodiac', 'Chinese Zodiac Calculator — Find Your Animal Sign',
    'Find your Chinese zodiac animal and element from your birth year, with traits and compatibility.', 0.5),
  pub('vastu-calculator', '/vastu-calculator', 'Vastu Calculator — Directions & Home Vastu Tips',
    'Free vastu calculator to check directions and zones of your home or office, with practical remedies.', 0.6),
  pub('numerology-horoscope', '/numerology-horoscope', 'Numerology Horoscope — Daily Predictions by Birth Number',
    'Daily numerology horoscope based on your birth number.', 0.5, 'daily'),
  pub('astrology-tools', '/astrology-tools', 'Free Astrology Tools & Calculators',
    'All free Vedic astrology tools in one place: kundli, matching, doshas, numerology, panchang, muhurat and more.', 0.8, 'weekly'),
  pub('astrologers', '/astrologers', 'Talk to Verified Astrologers — Chat, Call & Video Consultation',
    'Consult verified Vedic astrologers by chat, call or video for marriage, career, money, family and spiritual guidance.', 0.9, 'daily'),
  pub('pooja', '/pooja', 'Online Pooja & Vedic Rituals',
    'Book authentic online pooja and Vedic rituals performed by experienced pandits.', 0.7),
  pub('reports', '/reports', 'Astrology Reports — Detailed Personalized Kundli Reports',
    'Detailed, personalized astrology reports for love, marriage, career, wealth and life purpose, prepared from your birth chart.', 0.8, 'weekly'),
  pub('premium-report', '/premium-report', 'Premium Astrology Report — In-depth Personalized Analysis',
    'Order a premium, in-depth personalized Vedic astrology report with charts, dashas and remedies.', 0.8),
  pub('store', '/store', 'Astrology Store — Gemstones, Rudraksha & Yantras',
    'Shop certified gemstones, rudraksha, yantras and other spiritual products selected with astrological guidance.', 0.7, 'weekly'),
  pub('academy', '/academy', 'Astrology Academy — Learn Vedic Astrology Online',
    'Online courses in Vedic astrology, numerology and vastu, from beginner to advanced.', 0.7, 'weekly'),
  pub('ask-tredevastro', '/ask-tredevastro', 'Ask TredevaAstro — AI Astrology Guidance',
    'Ask questions about your chart and get instant AI-assisted Vedic astrology guidance.', 0.7),
  pub('blog', '/blog', 'Astrology Blog — Articles on Vedic Astrology & Spirituality',
    'Articles, guides and insights on Vedic astrology, planetary transits, remedies and spiritual living.', 0.8, 'weekly'),
  pub('about', '/about', 'About TredevaAstro', 'Learn about TredevaAstro, our mission and how we bring authentic Vedic astrology to you.', 0.5, 'yearly'),
  pub('terms', '/terms', 'Terms & Conditions', 'The terms and conditions for using TredevaAstro.', 0.3, 'yearly'),
  pub('privacy', '/privacy', 'Privacy Policy', 'How TredevaAstro collects, uses and protects your personal information.', 0.3, 'yearly'),
  pub('safety', '/safety', 'Safety & Trust', 'How TredevaAstro keeps consultations and your data safe.', 0.3, 'yearly'),
  pub('our-approach', '/our-approach', 'Our Approach', 'How TredevaAstro approaches astrology: tradition, transparency and responsibility.', 0.4, 'yearly'),
  pub('careers', '/careers', 'Careers at TredevaAstro', 'Open roles and life at TredevaAstro.', 0.4, 'monthly'),
  pub('press', '/press', 'Press & Media', 'Press coverage, media kit and contact for TredevaAstro.', 0.3, 'monthly'),
  pub('help-centre', '/help-centre', 'Help Centre', 'Answers to common questions about consultations, payments, reports and your account.', 0.5, 'monthly'),
  pub('contact-us', '/contact-us', 'Contact Us', 'Get in touch with the TredevaAstro team.', 0.5, 'yearly'),
  pub('raghav-booking', '/raghav-booking', 'Book a Consultation with Raghav',
    'Book a one-to-one astrology consultation with Raghav.', 0.6),
  pub('apply-astrologer', '/apply-astrologer', 'Become an Astrologer — Join TredevaAstro',
    'Apply to join TredevaAstro as a verified astrologer and consult with clients across India.', 0.6),

  // ── Public detail pages (id in URL). Titles are refined at runtime from
  //    the loaded entity via useSeoOverride; these are the fallbacks. ────────
  pub('astrologer-profile', '/astrologers/:id', 'Astrologer Profile',
    'View this verified astrologer’s experience, specialities, languages, reviews and consultation rates.', 0.7, 'weekly'),
  pub('report-detail', '/reports/:id', 'Astrology Report',
    'Details, sample and pricing for this personalized astrology report.', 0.7, 'weekly'),
  pub('blog-detail', '/blog/:id', 'Article',
    'Read this article on Vedic astrology from the TredevaAstro journal.', 0.6, 'monthly'),
  pub('product-detail', '/store/:id', 'Product',
    'Product details, benefits and pricing.', 0.5, 'monthly'),
  pub('course-detail', '/academy/:id', 'Course',
    'Course details, curriculum and pricing.', 0.6, 'monthly'),
  pub('city-panchang', '/panchang/:id', 'City Panchang',
    'Daily panchang for Indian cities: tithi, nakshatra, Rahu Kaal, Abhijit Muhurat and choghadiya.', 0.6, 'daily'),
  pub('guidance-info', '/guidance/:id', 'Astrology Guidance',
    'Vedic astrology guidance and remedies, with verified astrologers to consult.', 0.7, 'monthly'),

  // ── Private / transactional — never indexed ────────────────────────────
  priv('auth', '/login', 'Sign in'),
  priv('kundli-result', '/free-kundli/result', 'Your Kundli'),
  priv('consultation-booking', '/astrologers/:id/book', 'Book consultation'),
  priv('consultation-waiting', '/consultation/waiting', 'Consultation'),
  priv('premium-report-status', '/premium-report/:id/status', 'Premium report status'),
  priv('premium-report-view', '/premium-report/:id/view', 'Premium report'),
  priv('my-premium-reports', '/account/premium-reports', 'My premium reports'),
  priv('cart', '/cart', 'Cart'),
  priv('checkout', '/checkout', 'Checkout'),
  priv('course-learning', '/academy/:id/learn', 'Course'),
  priv('my-reports', '/account/reports', 'My reports'),
  priv('my-consultations', '/account/consultations', 'My consultations'),
  priv('my-orders', '/account/orders', 'My orders'),
  // Workspace panels: user profile, astrologer workspace, staff/admin console.
  priv('profile', '/profile', 'My account'),
  priv('dashboard', '/dashboard', 'Workspace'),
  priv('my-jyotish', '/my-jyotish', 'My Jyotish'),
];

const ROUTE_LIST = ROUTES;
const BY_PAGE = new Map(ROUTE_LIST.map(r => [r.page, r]));

const NOT_FOUND: RouteDef = {
  page: 'not-found', path: '', title: 'Page not found',
  description: 'This page could not be found.', index: false,
};

export function routeForPage(page: string): RouteDef {
  return BY_PAGE.get(page) ?? NOT_FOUND;
}

/** Real URL path for a page (+ selectedId). null => keep the current URL. */
export function pathFor(page: string, selectedId?: number | string | null): string | null {
  const r = BY_PAGE.get(page);
  if (!r) return null;
  if (!r.path.includes(':id')) return r.path;
  if (selectedId === null || selectedId === undefined || selectedId === '') {
    // Detail page with no id (shouldn't happen): fall back to its list page.
    return r.path.split('/:id')[0] || '/';
  }
  return r.path.replace(':id', encodeURIComponent(String(selectedId)));
}

const MATCHERS = ROUTE_LIST.map(r => {
  const re = new RegExp('^' + r.path.replace(':id', '([^/]+)') + '$');
  return { r, re, hasId: r.path.includes(':id') };
});

/** Resolve a location.pathname back to a page (+ selectedId). */
export function resolvePath(pathname: string): { page: string; selectedId: number | string | null } {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  for (const { r, re, hasId } of MATCHERS) {
    const m = re.exec(p);
    if (!m) continue;
    if (!hasId) return { page: r.page, selectedId: null };
    const raw = decodeURIComponent(m[1]);
    return { page: r.page, selectedId: /^\d+$/.test(raw) ? Number(raw) : raw };
  }
  return { page: 'not-found', selectedId: null };
}

export const GUIDANCE_IDS = ['marriage', 'career', 'money', 'family', 'growth', 'spirituality'] as const;

const GUIDANCE_SEO: Record<string, { title: string; description: string }> = {
  marriage: { title: 'Marriage Astrology — Kundli Matching, Timing & Remedies', description: 'Vedic marriage astrology: when you will marry, compatibility, manglik dosha and remedies, with verified astrologers.' },
  career: { title: 'Career & Business Astrology — Timing, Strengths & Guidance', description: 'Career and business astrology: best fields, job and business timing and dasha-based guidance from verified astrologers.' },
  money: { title: 'Money & Finance Astrology — Wealth Yogas & Timing', description: 'Wealth astrology: dhana yogas, financial timing, investments and remedies read from your birth chart.' },
  family: { title: 'Family Astrology — Harmony, Children & Relationships', description: 'Family astrology: relationships, children, parents and household harmony, with practical remedies.' },
  growth: { title: 'Personal Growth Astrology — Purpose & Self-Discovery', description: 'Understand your strengths, life purpose and growth path through your Vedic birth chart.' },
  spirituality: { title: 'Spiritual Astrology — Dharma, Karma & Inner Growth', description: 'Explore dharma, karma and spiritual practice through Vedic astrology with experienced guides.' },
};

/** Static (non-entity) metadata for the current location. */
export function seoForLocation(page: string, selectedId?: number | string | null): RouteDef {
  const r = routeForPage(page);
  if (page === 'city-panchang') {
    const parsed = selectedId != null ? parseCityPanchangId(String(selectedId)) : null;
    if (!parsed) return { ...r, index: false };
    return { ...r, ...cityPanchangMeta(parsed.city, parsed.date) };
  }
  if (page === 'guidance-info' && selectedId != null) {
    const g = GUIDANCE_SEO[String(selectedId)];
    if (g) return { ...r, ...g };
    return { ...r, index: false };
  }
  return r;
}

/** URLs the build plugin should emit in sitemap.xml / prerender (static ones). */
export function staticSitemapRoutes(): RouteDef[] {
  const out: RouteDef[] = [];
  for (const r of ROUTE_LIST) {
    if (!r.index) continue;
    if (r.page === 'guidance-info') {
      for (const id of GUIDANCE_IDS) {
        out.push({ ...r, path: `/guidance/${id}`, ...GUIDANCE_SEO[id] });
      }
    } else if (!r.path.includes(':id')) {
      out.push(r);
    }
  }
  return out;
}

/** Path prefixes robots.txt should keep crawlers out of. */
export function disallowedPaths(): string[] {
  const broad = ['/account/', '/consultation/', '/cart', '/checkout'];
  const set = new Set<string>(broad);
  for (const r of ROUTE_LIST) {
    if (r.index) continue;
    const p = r.path.replace(':id', '*');
    if (p !== '/' && !broad.some(b => p.startsWith(b))) set.add(p);
  }
  return [...set].sort();
}
