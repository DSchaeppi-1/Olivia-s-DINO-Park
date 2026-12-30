import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
  // Relative paths, so the game works at any address, including under the GitHub Pages folder.
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: {
    target: 'es2022',
    // Phaser alone is over the default warning size.
    chunkSizeWarningLimit: 2500,
    assetsInlineLimit: 0,
  },
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/sim/**/*.test.ts'],
    // The rules of the zoo must stay tested.
    coverage: { include: ['src/core/**'], thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 } },
  },
  plugins: [
    VitePWA({
      // "prompt" with no prompt shown: a new version waits, and takes over the next time
      // the game is opened. It never reloads while she is playing.
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        name: "Olivia's DINO Park",
        short_name: 'DINO Park',
        description: 'Hatch, feed and play with baby dinosaurs.',
        lang: 'en',
        start_url: './',
        scope: './',
        display: 'fullscreen',
        orientation: 'landscape',
        background_color: '#8ed66b',
        theme_color: '#2f8f43',
        categories: ['education', 'games', 'kids'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,svg,png,webp,ogg,woff2,json}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
