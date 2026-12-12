import type { Plugin } from 'vite';
import { disallowedPaths, staticSitemapRoutes } from './src/seo/routes.ts';
import type { RouteDef } from './src/seo/routes.ts';
import { jsonLdScript, routeLd } from './src/seo/jsonld.ts';
import { CONTENT_DISCLAIMER, TOOL_CONTENT } from './src/seo/toolContent.ts';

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

interface DynamicUrl { path: string; priority: number; changefreq: string }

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
    const j = await getJson(`${apiUrl}/api/blog`) as { data?: { id: number }[] };
    for (const p of j.data ?? []) out.push({ path: `/blog/${p.id}`, priority: 0.6, changefreq: 'monthly' });
  });
  await safe('reports', async () => {
    const j = await getJson(`${apiUrl}/api/reports`) as { data?: { id: number }[] };
    for (const r of j.data ?? []) out.push({ path: `/reports/${r.id}`, priority: 0.7, changefreq: 'weekly' });
  });
  await safe('astrologers', async () => {
    for (let page = 1; page <= 40; page++) {
      const j = await getJson(`${apiUrl}/api/astrologers/catalog?limit=50&page=${page}`) as
        { data?: { id: number }[]; pagination?: { total: number } };
      const rows = j.data ?? [];
      for (const a of rows) out.push({ path: `/astrologers/${a.id}`, priority: 0.7, changefreq: 'weekly' });
      if (rows.length < 50 || page * 50 >= (j.pagination?.total ?? 0)) break;
    }
  });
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

function renderShell(base: string, r: RouteDef, siteUrl: string, links: RouteDef[]): string {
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
  const tc = TOOL_CONTENT[r.page];
  const rootHtml = tc
    ? `<div id="root"><main style="max-width:760px;margin:0 auto;padding:32px 20px;line-height:1.6"><h1>${esc(r.title.split(' — ')[0])}</h1><p>${d}</p>${tc.about.map(p => `<p>${esc(p)}</p>`).join('')}<h2>What you will see</h2><ul>${tc.shows.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${tc.faq ? `<h2>Frequently asked questions</h2>${tc.faq.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}` : ''}<p><small>${esc(CONTENT_DISCLAIMER)}</small></p><nav aria-label="More tools"><h2>More tools</h2>${nav}</nav></main></div>`
    : `<div id="root"><div style="${hidden}"><h1>${t}</h1><p>${d}</p><nav aria-label="Site">${nav}</nav></div></div>`;
  html = html.replace(/<div id="root">[\s\S]*?<\/div>/, () => rootHtml);
  return html;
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
          if (r.path === '/') continue; // index.html itself already carries the home metadata
          this.emitFile({ type: 'asset', fileName: `${r.path.slice(1)}/index.html`, source: renderShell(base, r, siteUrl, routes) });
        }
        const dyn = await dynamicUrls(apiUrl, warn);
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemap(siteUrl, routes, dyn) });
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: buildRobots(siteUrl) });
      },
    },
  };
}
