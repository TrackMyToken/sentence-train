import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves the site under /<repo>/
const base = process.env.GITHUB_PAGES ? '/sentence-train/' : '/';

export default defineConfig({
  base,
  plugins: [
    react(),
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
        // lesson art and voice are kept the first time a day is opened, then work offline.
        // A voice file never changes (its name comes from the text); a better picture arrives in the background.
        runtimeCaching: [
          { urlPattern: /\/audio\//, handler: 'CacheFirst', options: { cacheName: 'lesson-media', expiration: { maxEntries: 9000 } } },
          { urlPattern: /\/art\//, handler: 'StaleWhileRevalidate', options: { cacheName: 'lesson-art', expiration: { maxEntries: 2000 } } },
        ],
      },
    }),
  ],
});
