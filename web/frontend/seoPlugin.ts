import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Plugin } from 'vite';
import { disallowedPaths, routeForPage, staticSitemapRoutes } from './src/seo/routes.ts';
import type { RouteDef } from './src/seo/routes.ts';
import { jsonLdScript, routeLd } from './src/seo/jsonld.ts';
import { CONTENT_DISCLAIMER, TOOL_CONTENT } from './src/seo/toolContent.ts';
import { CITIES } from './src/seo/cities.ts';
import { cityPanchangHtml, cityPanchangMeta, cityPanchangPath } from './src/seo/panchangPages.ts';
import type { EmbeddedPanchang, PanchangData } from './src/seo/panchangPages.ts';

// Build-time SEO output, driven by src/seo/routes.ts:
//   • sitemap.xml  — every indexable static page, plus (best effort) every
//                    astrologer / report / blog post fetched from the API
//   • robots.txt   — blocks private/transactional/panel paths, points at the sitemap
//   • <route>/index.html — one HTML shell per indexable page with its own
//                    <title>, description, canonical, OG/Twitter tags and a
//                    crawlable link list, so crawlers and link-preview bots
//                    that don't run JavaScript still get correct metadata.
//                    (Cloudflare Workers Assets serves /about -> about/index.html.)
// Entity pages (/astrologers/12, /blog/3 …) fall back to the SPA shell and
// get their metadata at runtime (useSeoOverride); they are in the sitemap.

interface Options {
  siteUrl: string;
  apiUrl?: string;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function getJson(url: string): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

interface DynamicUrl { path: string; priority: number; changefreq: string; page?: string; title?: string; description?: string; body?: string[]; kicker?: string }

/** Append the brand to a title only when it still fits in ~60 characters. */
const withSite = (t: string): string => (`${t} | TredevaAstro`.length <= 60 ? `${t} | TredevaAstro` : t);

async function dynamicUrls(apiUrl: string | undefined, warn: (m: string) => void): Promise<DynamicUrl[]> {
  if (!apiUrl) {
    warn('[seo] VITE_API_URL not set — sitemap will only contain static pages.');
    return [];
  }
  const out: DynamicUrl[] = [];
  const safe = async (label: string, fn: () => Promise<void>) => {
    try { await fn(); } catch (e) { warn(`[seo] could not fetch ${label} for sitemap: ${(e as Error).message}`); }
  };
  await safe('blog posts', async () => {
    const j = await getJson(`${apiUrl}/api/blog`) as { data?: { id: number; title?: string; excerpt?: string; content?: string; category?: string; date?: string; readTime?: string | number }[] };
    for (const p of j.data ?? []) out.push({ path: `/blog/${p.id}`, priority: 0.6, changefreq: 'monthly', page: 'blog-detail',
      title: p.title ? withSite(p.title) : undefined, description: p.excerpt,
      body: String(p.content ?? '').split(/\n{2,}/).map(x => x.trim()).filter(Boolean),
      kicker: [p.category, p.date, p.readTime ? `${p.readTime}${typeof p.readTime === 'number' ? ' min read' : ''}` : ''].filter(Boolean).join(' · ') });
  });
  await safe('reports', async () => {
    const j = await getJson(`${apiUrl}/api/reports`) as { data?: { id: number; title?: string; subtitle?: string; description?: string; pages?: number; sections?: number; category?: string }[] };
    for (const r of j.data ?? []) out.push({ path: `/reports/${r.id}`, priority: 0.7, changefreq: 'weekly', page: 'report-detail',
      title: r.title ? withSite(r.title.toLowerCase().includes('report') ? r.title : `${r.title} — Astrology Report`) : undefined,
      description: r.description || r.subtitle,
      body: [r.subtitle, r.description,
        r.pages || r.sections ? `This personalized report runs to ${[r.pages ? `${r.pages} pages` : '', r.sections ? `${r.sections} sections` : ''].filter(Boolean).join(' across ')}, prepared from the birth details you provide.` : '',
      ].filter((x): x is string => !!x),
      kicker: r.category });
  });
  // Astrologer profiles are deliberately not listed: the catalogue currently
  // holds demo data, and a profile page has no prerendered shell of its own.
  return out;
}

function buildSitemap(siteUrl: string, routes: RouteDef[], dyn: DynamicUrl[]): string {
  const today = new Date().toISOString().slice(0, 10);
  const entry = (path: string, changefreq: string, priority: number) =>
    `  <url>\n    <loc>${esc(siteUrl + path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority.toFixed(1)}</priority>\n  </url>`;
  const items = [
    ...routes.map(r => entry(r.path, r.changefreq ?? 'monthly', r.priority ?? 0.5)),
    ...dyn.map(d => entry(d.path, d.changefreq, d.priority)),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.join('\n')}\n</urlset>\n`;
}

function buildRobots(siteUrl: string): string {
  const lines = ['User-agent: *', 'Allow: /'];
  for (const p of disallowedPaths()) lines.push(`Disallow: ${p}`);
  lines.push('', `Sitemap: ${siteUrl}/sitemap.xml`, '');
  return lines.join('\n');
}

function renderShell(base: string, r: RouteDef, siteUrl: string, links: RouteDef[], extra?: { root?: string; afterRoot?: string }): string {
  const url = siteUrl + (r.path === '/' ? '/' : r.path);
  const title = r.page === 'home' || r.title.includes('TredevaAstro') ? r.title : `${r.title} | TredevaAstro`;
  const t = esc(title);
  const d = esc(r.description);
  const setAttr = (html: string, re: RegExp, value: string) => html.replace(re, (_m, a: string, b: string) => a + value + b);
  let html = base.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${t}</title>`);
  html = setAttr(html, /(<meta name="description" content=")[^"]*(")/, d);
  html = setAttr(html, /(<link rel="canonical" href=")[^"]*(")/, esc(url));
  html = setAttr(html, /(<meta property="og:title" content=")[^"]*(")/, t);
  html = setAttr(html, /(<meta property="og:description" content=")[^"]*(")/, d);
  html = setAttr(html, /(<meta property="og:url" content=")[^"]*(")/, esc(url));
  html = setAttr(html, /(<meta name="twitter:title" content=")[^"]*(")/, t);
  html = setAttr(html, /(<meta name="twitter:description" content=")[^"]*(")/, d);
  // Replace the home-page JSON-LD inherited from index.html with this route's own.
  const ld = jsonLdScript(routeLd(r, url));
  html = /<script type="application\/ld\+json" data-seo-jsonld>[\s\S]*?<\/script>/.test(html)
    ? html.replace(/<script type="application\/ld\+json" data-seo-jsonld>[\s\S]*?<\/script>/, () => ld)
    : html.replace('</head>', () => `${ld}\n  </head>`);
  const nav = links.map(l => `<a href="${esc(l.path)}">${esc(l.title.split(' — ')[0])}</a>`).join(' ');
  const hidden = 'position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;';
  // Tool pages with explainer copy get visible, real content (replaced by the
  // app on mount); everything else keeps the compact metadata shell.
  const tc = TOOL_CONTENT[r.page === 'guidance-info' ? `guidance-info:${r.path.split('/').pop()}` : r.page];
  const rootHtml = extra?.root !== undefined ? `<div id="root">${extra.root}</div>${extra.afterRoot ?? ''}` : tc
    ? `<div id="root"><main style="max-width:760px;margin:0 auto;padding:32px 20px;line-height:1.6"><h1>${esc(tc.h1 ?? r.title.split(' — ')[0])}</h1><p>${d}</p>${tc.about.map(p => `<p>${esc(p)}</p>`).join('')}<h2>What you will see</h2><ul>${tc.shows.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${tc.faq ? `<h2>Frequently asked questions</h2>${tc.faq.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}` : ''}${tc.links ? `<h2>${esc(tc.links[0].heading)}</h2><p>${tc.links.map(l => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join(' · ')}</p>` : ''}<p><small>${esc(CONTENT_DISCLAIMER)}</small></p><nav aria-label="More tools"><h2>More tools</h2>${nav}</nav></main></div>`
    : `<div id="root"><div style="${hidden}"><h1>${t}</h1><p>${d}</p><nav aria-label="Site">${nav}</nav></div></div>`;
  html = html.replace(/<div id="root">[\s\S]*?<\/div>/, () => rootHtml);
  return html;
}


const IST_MS = 5.5 * 3600_000;
const addDays = (date: string, n: number) => new Date(Date.parse(date + 'T00:00:00Z') + n * 86_400_000).toISOString().slice(0, 10);

// Daily city panchang pages. Each page is computed at build time with the
// backend panchang engine (read at sunrise, so output never depends on when the
// build ran). PANCHANG_DAYS (default 45, 0 disables) sets the rolling window;
// a daily rebuild keeps the window and the "today" hub fresh.
async function buildCityPanchangPages(
  base: string, siteUrl: string, warn: (m: string) => void,
  emit: (fileName: string, source: string) => void, urls: DynamicUrl[],
): Promise<void> {
  const days = Number(process.env.PANCHANG_DAYS ?? 45);
  if (!(days > 0)) return;
  let calculatePanchang: (d: string, lat: number, lon: number, o?: { sunriseConvention?: boolean }) => unknown;
  try {
    // Variable specifier on purpose: keeps the backend's sources (and their
    // untyped `astronomia` import) out of this file's own type-check.
    // Resolved from the project root: the bundled config lives in node_modules/.vite-temp.
    const enginePath = pathToFileURL(resolve(process.cwd(), '../../backend/app/services/astrology/panchang.ts')).href;
    ({ calculatePanchang } = await import(/* @vite-ignore */ enginePath));
  } catch (e) {
    warn(`[seo] city panchang pages skipped — engine failed to load: ${(e as Error).message}`);
    return;
  }
  const today = new Date(Date.now() + IST_MS).toISOString().slice(0, 10);
  const dates = Array.from({ length: days }, (_, i) => addDays(today, i));
  const hidden = 'max-width:860px;margin:0 auto;padding:32px 20px;line-height:1.6';
  let count = 0;
  for (const city of CITIES) {
    for (let i = 0; i < dates.length; i++) {
      const date = dates[i];
      const hub = i === 0;
      try {
        const data = calculatePanchang(date, city.lat, city.lon, { sunriseConvention: true }) as PanchangData;
        const opts = {
          hub,
          prevDate: i > 1 ? dates[i - 1] : null,
          nextDate: dates[i + 1] ?? null,
          upcomingDates: hub ? dates.slice(1, 15) : undefined,
        };
        const meta = cityPanchangMeta(city, hub ? null : date);
        const path = cityPanchangPath(city.slug, hub ? undefined : date);
        const route: RouteDef = { page: 'city-panchang', path, title: meta.title, description: meta.description, index: true };
        const embedded: EmbeddedPanchang = { city: city.slug, date, data, opts };
        const json = JSON.stringify(embedded).replace(/</g, '\\u003c');
        const html = renderShell(base, route, siteUrl, [], {
          root: `<main style="${hidden}">${cityPanchangHtml(city, date, data, opts)}</main>`,
          afterRoot: `<script type="application/json" id="panchang-data">${json}</script>`,
        });
        emit(`${path.slice(1)}/index.html`, html);
        urls.push({ path, priority: hub ? 0.7 : 0.4, changefreq: 'daily' });
        count++;
      } catch (e) {
        warn(`[seo] panchang ${city.slug} ${date} skipped: ${(e as Error).message}`);
      }
    }
  }
  console.log(`[seo] prerendered ${count} city panchang pages (${CITIES.length} cities × ${days} days)`);
}

export function seoPlugin(opts: Options): Plugin {
  const siteUrl = opts.siteUrl.replace(/\/+$/, '');
  const apiUrl = opts.apiUrl?.replace(/\/+$/, '');
  return {
    name: 'tredevastro-seo',
    apply: 'build',
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        // The Cloudflare plugin adds a worker environment; only the client
        // build carries index.html and the public assets.
        const env = (this as unknown as { environment?: { name: string } }).environment;
        if (env && env.name !== 'client') return;
        const indexAsset = bundle['index.html'];
        if (!indexAsset || indexAsset.type !== 'asset') return;
        const base = String(indexAsset.source);

        const routes = staticSitemapRoutes();
        const warn = (m: string) => this.warn(m);

        for (const r of routes) {
          if (r.path === '/') {
            // index.html already carries the home metadata; only its #root
            // placeholder is swapped for the visible intro copy.
            const home = renderShell(base, r, siteUrl, routes);
            const rootDiv = /<div id="root">[\s\S]*?<\/div>/.exec(home);
            if (rootDiv) indexAsset.source = base.replace(/<div id="root">[\s\S]*?<\/div>/, () => rootDiv[0]);
            continue;
          }
          this.emitFile({ type: 'asset', fileName: `${r.path.slice(1)}/index.html`, source: renderShell(base, r, siteUrl, routes) });
        }
        const cityUrls: DynamicUrl[] = [];
        await buildCityPanchangPages(base, siteUrl, warn,
          (fileName, source) => this.emitFile({ type: 'asset', fileName, source }), cityUrls);
        const apiUrls = await dynamicUrls(apiUrl, warn);
        // Give each blog post / report its own prerendered shell (title,
        // description, canonical) so the raw HTML isn't the homepage's.
        for (const d of apiUrls) {
          if (!d.page || !d.title) continue;
          const base0 = routeForPage(d.page);
          const desc = (d.description ?? base0.description).replace(/\s+/g, ' ').trim().slice(0, 158);
          const h1 = d.title.replace(/ \| TredevaAstro$/, '');
          const root = d.body?.length
            ? `<main style="max-width:760px;margin:0 auto;padding:32px 20px;line-height:1.7"><article><h1>${esc(h1)}</h1>${d.kicker ? `<p><small>${esc(d.kicker)}</small></p>` : ''}${d.body.map(x => `<p>${esc(x)}</p>`).join('')}</article><nav aria-label="More"><a href="${d.page === 'blog-detail' ? '/blog' : '/reports'}">${d.page === 'blog-detail' ? 'All articles' : 'All reports'}</a> · <a href="/free-kundli">Free Kundli</a> · <a href="/panchang">Aaj Ka Panchang</a></nav></main>`
            : undefined;
          this.emitFile({ type: 'asset', fileName: `${d.path.slice(1)}/index.html`,
            source: renderShell(base, { ...base0, path: d.path, title: d.title, description: desc }, siteUrl, routes, root ? { root } : undefined) });
        }
        const dyn = [...apiUrls, ...cityUrls];
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemap(siteUrl, routes, dyn) });
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: buildRobots(siteUrl) });
      },
    },
  };
}
