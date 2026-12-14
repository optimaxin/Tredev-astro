// Pure schema.org builders shared by the SPA (useSeo.ts, runtime) and the
// build-time plugin (seoPlugin.ts, which bakes them into each prerendered
// shell so crawlers that don't run JavaScript still see structured data).
// No browser/React imports on purpose.

import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from './routes.ts';
import type { RouteDef } from './routes.ts';

type Node = Record<string, unknown>;
const CTX = 'https://schema.org';
const abs = (u: string) => (/^https?:\/\//.test(u) ? u : SITE_URL + (u.startsWith('/') ? u : '/' + u));

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const orgLd = (): Node => ({
  '@context': CTX,
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE_NAME,
  alternateName: ['Tredeva Astro', 'Tredeva Astrology', 'tredevaastro.com'],
  url: SITE_URL + '/',
  logo: abs(DEFAULT_OG_IMAGE),
  description: 'Vedic astrology platform: free kundli, daily horoscope, panchang, astrologer consultations and astrology reports.',
});

export const websiteLd = (): Node => ({
  '@context': CTX,
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  alternateName: ['Tredeva Astro', 'tredevaastro.com'],
  url: SITE_URL + '/',
  inLanguage: 'en-IN',
  publisher: { '@id': ORG_ID },
});

export const breadcrumbLd = (name: string, url: string): Node => ({
  '@context': CTX,
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
    { '@type': 'ListItem', position: 2, name, item: url },
  ],
});

// Free interactive calculators/tools on the site.
const TOOL_PAGES = new Set([
  'free-kundli', 'kundli-matching', 'horoscope', 'panchang', 'choghadiya', 'muhurat-finder',
  'abhijit-muhurat', 'nakshatra-finder', 'sade-sati', 'kaal-sarp-dosha', 'pitra-dosha',
  'rahu-ketu-transit', 'moon-sign', 'ascendant', 'numerology', 'life-path-number',
  'name-numerology', 'numerology-match', 'flames', 'lucky', 'baby-name', 'lal-kitab',
  'chinese-zodiac', 'vastu-calculator', 'numerology-horoscope',
]);

/** Page-type node for a static route: WebApplication for tools, WebPage otherwise. */
export function pageLd(r: Pick<RouteDef, 'page' | 'title' | 'description'>, url: string): Node {
  const name = r.title.split(' — ')[0];
  if (TOOL_PAGES.has(r.page)) {
    return {
      '@context': CTX,
      '@type': 'WebApplication',
      name,
      url,
      description: r.description,
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      inLanguage: 'en-IN',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      provider: { '@id': ORG_ID },
    };
  }
  return {
    '@context': CTX,
    '@type': r.page === 'about' ? 'AboutPage' : 'WebPage',
    name,
    url,
    description: r.description,
    isPartOf: { '@id': WEBSITE_ID },
  };
}

/** All JSON-LD nodes for a static, indexable route. */
export function routeLd(r: Pick<RouteDef, 'page' | 'title' | 'description'>, url: string): Node[] {
  if (r.page === 'home') return [orgLd(), websiteLd()];
  return [breadcrumbLd(r.title.split(' — ')[0], url), pageLd(r, url)];
}

export const jsonLdScript = (nodes: Node[]): string =>
  `<script type="application/ld+json" data-seo-jsonld>${JSON.stringify(nodes.length === 1 ? nodes[0] : nodes).replace(/</g, '\\u003c')}</script>`;
