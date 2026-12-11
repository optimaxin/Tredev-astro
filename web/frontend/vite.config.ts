import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { cloudflare } from '@cloudflare/vite-plugin'
import { seoPlugin } from './seoPlugin.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Public origin used for canonical URLs, sitemap.xml and robots.txt.
  // Set SITE_URL (or VITE_SITE_URL) at build time if the domain differs.
  const siteUrl = (env.SITE_URL || env.VITE_SITE_URL || 'https://tredevaastro.com').replace(/\/+$/, '')
  return {
    define: { __SITE_URL__: JSON.stringify(siteUrl) },
    plugins: [react(), cloudflare(), seoPlugin({ siteUrl, apiUrl: env.VITE_API_URL })],
    server: {
      watch: {
        ignored: ['**/Extra/**', '**/public/*.mp4', '**/.git/**']
      }
    }
  }
})
