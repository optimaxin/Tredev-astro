import { useEffect } from 'react';
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL, pathFor, seoForLocation } from './routes';

export interface SeoOverride {
  title?: string;
  description?: string;
  image?: string;
  /** schema.org node(s) merged into the page's JSON-LD. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  /** Force noindex (e.g. entity failed to load). */
  noindex?: boolean;
}

// Entity pages (astrologer, blog post…) load their data after the route's
// static metadata has already been applied; they push a refinement here and
// the hook folds it in. Module-level so any page component can call
// useSeoOverride without prop drilling.
let override: SeoOverride | null = null;
const listeners = new Set<() => void>();

export function useSeoOverride(o: SeoOverride | null) {
  const key = o ? JSON.stringify(o) : '';
  useEffect(() => {
    override = o;
    listeners.forEach(l => l());
    return () => {
      override = null;
      listeners.forEach(l => l());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function setJsonLd(nodes: Record<string, unknown>[]) {
  let el = document.head.querySelector<HTMLScriptElement>('script[data-seo-jsonld]');
  if (!nodes.length) { el?.remove(); return; }
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.setAttribute('data-seo-jsonld', '');
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(nodes.length === 1 ? nodes[0] : nodes);
}

const abs = (u: string) => (/^https?:\/\//.test(u) ? u : SITE_URL + (u.startsWith('/') ? u : '/' + u));

const ORG_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: SITE_URL,
  logo: abs(DEFAULT_OG_IMAGE),
};
const WEBSITE_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
};

/** Applies title / description / canonical / robots / OG / Twitter / JSON-LD for the current page. */
export function useSeo(page: string, selectedId: number | string | null, isWorkspace: boolean) {
  useEffect(() => {
    const apply = () => {
      const base = seoForLocation(page, selectedId);
      const o = override;
      const rawTitle = o?.title || base.title;
      const title = base.page === 'home' || rawTitle.includes(SITE_NAME) ? rawTitle : `${rawTitle} | ${SITE_NAME}`;
      const description = (o?.description || base.description).slice(0, 300);
      const index = base.index && !o?.noindex && !isWorkspace;
      // not-found keeps whatever URL was requested; canonical is moot (noindex).
      const path = pathFor(page, selectedId) ?? window.location.pathname;
      const canonical = SITE_URL + (path === '/' ? '/' : path);
      const image = abs(o?.image || DEFAULT_OG_IMAGE);

      document.title = title;
      setMeta('name', 'description', description);
      setMeta('name', 'robots', index ? 'index, follow, max-image-preview:large' : 'noindex, nofollow');
      setLink('canonical', canonical);
      setMeta('property', 'og:title', title);
      setMeta('property', 'og:description', description);
      setMeta('property', 'og:url', canonical);
      setMeta('property', 'og:site_name', SITE_NAME);
      setMeta('property', 'og:image', image);
      setMeta('property', 'og:type', base.page === 'blog-detail' ? 'article' : 'website');
      setMeta('name', 'twitter:card', 'summary_large_image');
      setMeta('name', 'twitter:title', title);
      setMeta('name', 'twitter:description', description);
      setMeta('name', 'twitter:image', image);

      const nodes: Record<string, unknown>[] = [];
      if (index) {
        if (base.page === 'home') nodes.push(ORG_LD, WEBSITE_LD);
        else if (path !== '/') {
          nodes.push({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
              { '@type': 'ListItem', position: 2, name: rawTitle.split(' — ')[0], item: canonical },
            ],
          });
        }
        if (o?.jsonLd) nodes.push(...(Array.isArray(o.jsonLd) ? o.jsonLd : [o.jsonLd]));
      }
      setJsonLd(nodes);
    };
    apply();
    listeners.add(apply);
    return () => { listeners.delete(apply); };
  }, [page, selectedId, isWorkspace]);
}
