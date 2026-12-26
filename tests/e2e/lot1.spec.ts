import { expect, test, type Page } from '@playwright/test';

const cards = (p: Page) => p.locator('.card');
const card = (p: Page, id: string) => p.locator(`.card[data-id="${id}"]`);
const noOverflow = async (p: Page) => expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const list: string[] = []; errors.set(page, list);
  page.on('pageerror', (e) => list.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') list.push(m.text()); });
  await page.goto('/');
  await expect(cards(page)).toHaveCount(10);
});
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

test('la bibliothèque est l’accueil, avec recherche et navigation', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Notre livre de recettes');
  await expect(page.getByRole('navigation').getByRole('link')).toHaveText(['Bibliothèque', 'Favoris', 'Importer', 'Réglages']);
  await expect(page.getByLabel('Rechercher une recette')).toBeInViewport();
  await noOverflow(page);
});

test('recherche, catégorie et tags se combinent', async ({ page }) => {
  await page.getByLabel('Rechercher une recette').fill('CREPES');
  await expect(cards(page)).toHaveCount(1);
  await page.getByLabel('Effacer la recherche').click();
  await page.getByRole('group', { name: 'Catégories' }).getByRole('button', { name: 'Déjeuners' }).click();
  await expect(cards(page)).toHaveCount(2);
  await page.getByRole('group', { name: 'Tags' }).getByRole('button', { name: 'Santé' }).click();
  await expect(cards(page)).toHaveCount(1);
  await page.getByRole('group', { name: 'Catégories' }).getByRole('button', { name: 'Desserts' }).click();
  await expect(page.getByText('Rien ne correspond')).toBeVisible();
  await page.getByRole('button', { name: 'Tout afficher' }).click();
  await expect(cards(page)).toHaveCount(10);
});

test('la fiche montre l’essentiel et le retour garde les filtres et la position', async ({ page }) => {
  await page.getByRole('group', { name: 'Tags' }).getByRole('button', { name: 'Rapide' }).click();
  await expect(cards(page)).toHaveCount(4);
  await page.locator('.card[data-id="demo-gruau"] h2 a').evaluate((a) => a.scrollIntoView({ block: 'center' }));
  await page.waitForFunction(() => scrollY >= 100);
  await page.waitForTimeout(100);
  const y = await page.evaluate(() => scrollY);
  await page.locator('.card[data-id="demo-gruau"] h2 a').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gruau de nuit aux petits fruits');
  await expect(page.getByText('⅓ tasse')).toBeVisible();
  await expect(page.getByText('340 kcal')).toBeHidden();
  await noOverflow(page);
  await page.getByRole('button', { name: 'Retour' }).click();
  await expect(cards(page)).toHaveCount(4);
  expect(Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThan(6);
});

test('l’inconnu n’est jamais affiché comme zéro', async ({ page }) => {
  await page.goto('/#recette/demo-tisane');
  await expect(page.getByText('Étapes non précisées.')).toBeVisible();
  await expect(page.locator('.facts')).toHaveCount(0);
  await expect(page.locator('.sheet')).not.toContainText(/\b0\b/);
});

test('favori : ajouté, retrouvé après rechargement, retiré', async ({ page }) => {
  await card(page, 'demo-crepes').getByRole('button').click();
  await expect(card(page, 'demo-crepes').getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await page.getByRole('link', { name: 'Favoris' }).click();
  await expect(cards(page)).toHaveCount(1);
  await cards(page).getByRole('button').click();
  await expect(page.getByText('Pas encore de favori')).toBeVisible();
});

test('ajouter une recette, puis la retrouver après rechargement', async ({ page }) => {
  await page.getByRole('link', { name: 'Ajouter' }).click();
  await page.getByRole('button', { name: 'Enregistrer la recette' }).click();
  await expect(page.getByText('Donnez un titre à la recette.')).toBeVisible();
  await expect(page.getByText('Choisissez une catégorie.')).toBeVisible();
  await expect(page.getByLabel('Titre')).toBeFocused();
  await page.getByLabel('Titre').fill('Soupe <b>fictive</b> aux pois');
  await page.getByRole('button', { name: 'Repas', exact: true }).click();
  await page.getByLabel('Ingrédient', { exact: true }).fill('Pois cassés');
  await page.getByLabel('Quantité', { exact: true }).fill('beaucoup');
  await page.getByLabel('Unité', { exact: true }).fill('tasse');
  await page.getByLabel('Étape 1', { exact: true }).fill('Mijoter doucement.');
  await page.getByLabel('Nouveau tag').fill('SANTE');
  await page.getByRole('button', { name: 'Enregistrer la recette' }).click();
  await expect(page.getByText('Quantité illisible')).toBeVisible();
  await page.getByLabel('Quantité', { exact: true }).fill('1 1/2');
  await noOverflow(page);
  await page.getByRole('button', { name: 'Enregistrer la recette' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Soupe <b>fictive</b> aux pois');
  await expect(page.locator('.ingredients li')).toHaveText('1 ½ tasse Pois cassés');
  await expect(page.locator('.tags li')).toHaveText('Santé');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Soupe');
  await page.getByRole('link', { name: 'Bibliothèque' }).click();
  await expect(cards(page)).toHaveCount(11);
});

test('modifier garde les sections ; un retour accidentel ne perd pas la saisie', async ({ page }) => {
  await page.goto('/#recette/demo-pouding-erable');
  await page.getByRole('link', { name: 'Modifier la recette' }).click();
  await page.getByLabel('Titre').fill('Pouding modifié');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pouding du dimanche');
  await page.getByRole('link', { name: 'Modifier la recette' }).click();
  await expect(page.getByText('Votre saisie non enregistrée a été reprise.')).toBeVisible();
  await expect(page.getByLabel('Titre')).toHaveValue('Pouding modifié');
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pouding modifié');
  await expect(page.locator('.ingredients h3')).toHaveText(['Sirop', 'Pâte']);
  await expect(page.locator('.ingredients li')).toHaveCount(9);
});

test('abandonner une modification demande confirmation', async ({ page }) => {
  await page.goto('/#recette/demo-poulet');
  await page.getByRole('link', { name: 'Modifier la recette' }).click();
  await page.getByLabel('Titre').fill('Autre');
  await page.getByRole('button', { name: 'Annuler' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Abandonner' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Poulet rôti');
});

test('supprimer demande confirmation et peut être annulé', async ({ page }) => {
  await page.goto('/#recette/demo-poulet');
  const del = page.getByRole('button', { name: 'Supprimer la recette' });
  await del.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Annuler' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await del.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Supprimer' }).click();
  await expect(cards(page)).toHaveCount(9);
  await page.getByRole('button', { name: 'Annuler' }).click();
  await expect(cards(page)).toHaveCount(10);
  await page.reload();
  await expect(cards(page)).toHaveCount(10);
});

test('une photo est réduite et affichée ; un fichier illisible est refusé', async ({ page }) => {
  const b64 = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 2400; c.height = 1600; const x = c.getContext('2d')!; x.fillStyle = '#b5532e'; x.fillRect(0, 0, 2400, 1600); return c.toDataURL('image/png').split(',')[1]; });
  await page.goto('/#modifier/demo-crepes');
  await page.locator('#photo').setInputFiles({ name: 'x.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('pas une image') });
  await expect(page.getByText('Cette image ne peut pas être lue')).toBeVisible();
  await page.locator('#photo').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  await expect(page.getByAltText('Photo choisie')).toBeVisible();
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(page.getByText('Recette modifiée.')).toBeVisible();
  await page.goto('/#bibliotheque');
  const img = card(page, 'demo-crepes').locator('img');
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1280);
});

test('petit écran, liens inconnus et réglages', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const h of ['bibliotheque', 'recette/demo-lentilles', 'modifier/demo-lentilles', 'importer', 'reglages', 'favoris']) { await page.goto(`/#${h}`); await expect(page.locator('h1')).toBeVisible(); await noOverflow(page); }
  await page.goto('/#recette/nexiste-pas');
  await expect(page.getByRole('heading', { name: 'Recette introuvable' })).toBeVisible();
  await page.goto('/#reglages');
  await page.getByRole('button', { name: 'Rétablir les exemples' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Rétablir' }).click();
  await expect(page.getByText('Exemples rétablis.')).toBeVisible();
});

test('contraste AA des textes et cibles tactiles d’au moins 44 px', async ({ page }) => {
  for (const h of ['bibliotheque', 'recette/demo-pouding-erable', 'modifier/demo-pouding-erable', 'reglages']) {
    await page.goto(`/#${h}`); await expect(page.locator('h1')).toBeVisible();
    const bad = await page.evaluate(() => {
      const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number);
      const lum = (c: number[]) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
      const out: string[] = [];
      for (const el of document.querySelectorAll<HTMLElement>('body *')) {
        if (!el.checkVisibility()) continue;
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
        if (own) {
          let p: HTMLElement | null = el, bg = [250, 246, 239];
          while (p) { const c = rgb(getComputedStyle(p).backgroundColor); if (c.length === 3 || c[3] === 1) { bg = c; break; } p = p.parentElement; }
          const a = lum(rgb(getComputedStyle(el).color)), b = lum(bg), k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          if (k < 4.5) out.push(`contraste ${k.toFixed(2)} : ${el.textContent!.slice(0, 30)}`);
        }
        if (el.matches('button, .btn, .add, .round, .tabs a, summary')) { const r = el.getBoundingClientRect(); if (r.height < 43.5 || r.width < 43.5) out.push(`cible ${r.width}x${r.height} : ${el.textContent!.slice(0, 30)}`); }
      }
      return out;
    });
    expect(bad, h).toEqual([]);
  }
});

test('hors ligne : l’application installée s’ouvre avec ses recettes', async ({ page, context, browserName }) => {
  test.skip(browserName === 'webkit', 'Le WebKit de Playwright ne simule pas ce cas ; à vérifier sur un vrai iPhone.');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(cards(page)).toHaveCount(10);
});
