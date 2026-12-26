import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

const pwa = VitePWA({
  registerType: 'autoUpdate',
  injectRegister: 'script-defer',
  includeAssets: ['icons/*.png', 'icon.svg'],
  workbox: { globPatterns: ['**/*.{js,css,html,woff2,png,svg}'], globIgnores: ['**/*{cyrillic,vietnamese,math,symbols,extra}*'] },
  manifest: {
    name: 'Livre de recettes', short_name: 'Recettes', description: 'Les recettes de la famille, à portée de main.', lang: 'fr-CA',
    start_url: '/', scope: '/', display: 'standalone', background_color: '#FAF6EF', theme_color: '#FAF6EF',
    icons: [
      { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
});

// Mode « apercu » : un seul fichier HTML, sans service worker, pour l'aperçu privé.
export default defineConfig(({ mode }) => ({
  plugins: mode === 'apercu' ? [react(), { name: 'sans-icones', transformIndexHtml: (h: string) => h.replace(/<link rel="(icon|apple-touch-icon)"[^>]*>\n?/g, '') }, viteSingleFile()] : [react(), pwa],
  publicDir: mode === 'apercu' ? false : 'public',
  build: { outDir: mode === 'apercu' ? 'dist-apercu' : 'dist' },
  server: { port: 5180 },
  preview: { port: 4180, strictPort: true },
  test: { include: ['tests/unit/**/*.test.ts'] },
}));
