// Captures d'écran pour validation visuelle : npm run build, npx vite preview, puis node scripts/captures.mjs <dossier>
import { mkdirSync } from 'node:fs';
import { devices, webkit } from '@playwright/test';
const out = process.argv[2] ?? 'test-results/captures';
mkdirSync(out, { recursive: true });
const b = await webkit.launch();
const c = await b.newContext({ ...devices['iPhone 15'], locale: 'fr-CA' });
const p = await c.newPage();
const url = 'http://localhost:4180/';
const shot = async (name, hash, fullPage = false) => { await p.goto(`${url}#${hash}`); await p.waitForTimeout(250); await p.screenshot({ path: `${out}/${name}.png`, fullPage }); };
await p.goto(url); await p.waitForSelector('.card');
await shot('1-bibliotheque', 'bibliotheque'); await shot('2-fiche', 'recette/demo-pouding-erable'); await shot('3-fiche-complete', 'recette/demo-lentilles', true);
await shot('4-formulaire', 'modifier/demo-lentilles', true); await shot('5-reglages', 'reglages'); await shot('6-bibliotheque-complete', 'bibliotheque', true);
const w = await b.newPage({ viewport: { width: 1200, height: 850 } });
await w.goto(url); await w.waitForSelector('.card'); await w.screenshot({ path: `${out}/7-large.png` });
await w.goto(`${url}#recette/demo-pouding-erable`); await w.waitForTimeout(250); await w.screenshot({ path: `${out}/8-large-fiche.png` });
await b.close();
