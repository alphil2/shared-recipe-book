import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';

const pwa = VitePWA({
  registerType: 'autoUpdate',
  injectRegister: 'script-defer',
  includeAssets: ['icons/*.png', 'icon.svg'],
  workbox: { globPatterns: ['**/*.{js,css,html,woff2,png,svg,jpg}'], globIgnores: ['**/*{cyrillic,vietnamese,math,symbols,extra}*'] },
  manifest: {
    name: 'Livre de recettes', short_name: 'Recettes', description: 'Les recettes de la famille, à portée de main.', lang: 'fr-CA',
    display: 'standalone', background_color: '#FAF6EF', theme_color: '#FAF6EF',
    icons: [
      { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
});

// Le site vit sous https://alphil2.github.io/shared-recipe-book/. Le mode « exemple » sert aux tests.
export default defineConfig(({ mode }) => ({
  base: '/shared-recipe-book/',
  plugins: [react(), pwa],
  build: { outDir: mode === 'exemple' ? 'dist-exemple' : 'dist' },
  server: { port: 5180 },
  preview: { port: 4180, strictPort: true },
  test: { include: ['tests/unit/**/*.test.ts'] },
}));
