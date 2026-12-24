import { readdirSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves the site under /<repo>/
const base = process.env.GITHUB_PAGES ? '/sentence-train/' : '/';

/** the names of all recorded sentences and all pictures, so that the app can fetch a lesson ahead */
const files = (): Plugin => ({
  name: 'files',
  resolveId: (id) => (id === 'virtual:files' ? '\0files' : undefined),
  load(id) {
    if (id !== '\0files') return;
    const clips = readdirSync('public/audio').filter((f) => f.endsWith('.m4a')).map((f) => f.slice(0, 8)).join('');
    const art = readdirSync('public/art', { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => readdirSync(`public/art/${d.name}`).filter((f) => f.endsWith('.webp')).map((f) => `${d.name}/${f.slice(0, -5)}`));
    return `export const clips = ${JSON.stringify(clips)};\nexport const art = ${JSON.stringify(art)};`;
  },
});

export default defineConfig({
  base,
  plugins: [
    react(),
    files(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'Sentence Train',
        short_name: 'Sentences',
        description: 'Learn to make English sentences with Hoot the owl',
        theme_color: '#2f8fd8',
        background_color: '#46a8f0',
        display: 'standalone',
        orientation: 'portrait',
        start_url: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        // lesson art and voice are fetched when a lesson opens (src/engine/ahead.ts) and kept, then they work offline.
        // A voice file never changes (its name comes from the text); a better picture arrives in the background.
        // Players ask for a piece of a file, so the kept file is handed out in pieces too (rangeRequests).
        // They also ask with another "Accept-Encoding" than fetch does, and GitHub Pages answers "Vary: Accept-Encoding":
        // without ignoreVary a kept voice is never found again, and without internet the phone's own robot voice speaks.
        runtimeCaching: [
          { urlPattern: /\/audio\//, handler: 'CacheFirst', options: { cacheName: 'lesson-media', matchOptions: { ignoreVary: true }, rangeRequests: true, expiration: { maxEntries: 9000 } } },
          { urlPattern: /\/art\//, handler: 'StaleWhileRevalidate', options: { cacheName: 'lesson-art', matchOptions: { ignoreVary: true }, expiration: { maxEntries: 2000 } } },
        ],
      },
    }),
  ],
});
