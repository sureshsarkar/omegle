import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'node:fs';
import path from 'node:path';

/**
 * SEO plugin: injects the public site URL into index.html (canonical, OG, JSON-LD)
 * and emits robots.txt + sitemap.xml at build time. Set VITE_SITE_URL to your real domain.
 */
function seo(siteUrl) {
  const site = siteUrl.replace(/\/$/, '');
  return {
    name: 'seo',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', site),
    closeBundle() {
      const out = path.resolve('dist');
      if (!fs.existsSync(out)) return;
      fs.writeFileSync(
        path.join(out, 'robots.txt'),
        `User-agent: *\nAllow: /\nDisallow: /chat\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`
      );
      const today = new Date().toISOString().slice(0, 10);
      fs.writeFileSync(
        path.join(out, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${site}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`
      );
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = env.VITE_SITE_URL || 'http://localhost:5173';
  const target = env.VITE_PROXY_TARGET || 'http://localhost:5000';

  return {
    plugins: [
      react(),
      seo(siteUrl),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false,
        includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
        manifest: {
          id: '/',
          name: 'Omegle – Random Video Chat',
          short_name: 'Omegle',
          description: 'Free random video and text chat with strangers. No login.',
          start_url: '/?source=pwa',
          scope: '/',
          display: 'standalone',
          orientation: 'any',
          background_color: '#0b0b14',
          theme_color: '#0b0b14',
          categories: ['social', 'communication'],
          icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
          shortcuts: [
            { name: 'Start Video Chat', short_name: 'Video', url: '/?start=video', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
            { name: 'Text Chat', short_name: 'Text', url: '/?start=text', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
          globIgnores: ['og-image.png'],
          navigateFallback: '/index.html',
          // Never let the service worker touch API or realtime socket traffic
          navigateFallbackDenylist: [/^\/api\//, /^\/socket\.io\//],
          cleanupOutdatedCaches: true,
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: { cacheName: 'google-fonts', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 } },
            },
          ],
        },
      }),
    ],
    server: {
      port: 5173,
      host: true,
      proxy: {
        '/api': { target, changeOrigin: true },
        '/socket.io': { target, ws: true, changeOrigin: true },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            icons: ['lucide-react'],
            socket: ['socket.io-client'],
          },
        },
      },
    },
  };
});
