// Runs only for the paths listed in wrangler.jsonc `assets.run_worker_first`.
// /.well-known/* has no real documents here, and the SPA fallback would answer
// every such URL with the app's HTML and a 200 (a soft 404 that makes agent and
// crawler discovery clients treat the HTML as a manifest). Return a real 404.
export default {
  async fetch(): Promise<Response> {
    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  },
};
