import { expect, test, type Page } from '@playwright/test';

const cards = (p: Page) => p.locator('.card');
const card = (p: Page, id: string) => p.locator(`.card[data-id="${id}"]`);
const noOverflow = async (p: Page) => expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const list: string[] = []; errors.set(page, list);
  page.on('pageerror', (e) => list.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') list.push(m.text()); });
  await page.goto('./');
  await expect(cards(page)).toHaveCount(11);
});
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

test('la bibliothèque est l’accueil, avec recherche et navigation', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Notre livre de recettes');
  await expect(page.getByRole('navigation').getByRole('link')).toHaveText(['Bibliothèque', 'Fais ton repas', 'Favoris']);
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
  await expect(cards(page)).toHaveCount(11);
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
  await page.goto('./#recette/demo-tisane');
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

test('fais ton repas : la protéine décide de la sauce et des accompagnements', async ({ page }) => {
  await page.getByRole('link', { name: 'Fais ton repas' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fais ton repas');
  await expect(page.getByRole('group', { name: 'Sauce' })).toHaveCount(0);
  const pick = (group: string, name: string) => page.getByRole('group', { name: group }).getByRole('button', { name }).click();
  await pick('Protéine', 'Poulet rôti au citron et au thym');
  await pick('Sauce', 'Sauce au yogourt et à l’aneth');
  await pick('Accompagnements', 'Carottes rôties au miel');
  await pick('Accompagnements', 'Salade de pommes de terre tiède à la moutarde');
  await expect(cards(page)).toHaveCount(4);
  await noOverflow(page);
  await card(page, 'demo-sauce').getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sauce au yogourt et à l’aneth');
  await page.getByRole('button', { name: 'Retour' }).click();
  await expect(cards(page)).toHaveCount(4);
  await pick('Protéine', 'Mijoté de lentilles au paprika');
  await expect(page.getByRole('group', { name: 'Sauce' })).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Accompagnements' }).getByRole('button')).toHaveCount(1);
  await expect(cards(page)).toHaveCount(1);
});

test('fais ton repas : un repas complet se choisit seul', async ({ page }) => {
  await page.getByRole('link', { name: 'Fais ton repas' }).click();
  const kind = (name: string) => page.getByRole('group', { name: 'Sorte de repas' }).getByRole('button', { name }).click();
  const full = page.getByRole('group', { name: 'Repas complet' }).getByRole('button');
  await page.getByRole('group', { name: 'Protéine' }).getByRole('button', { name: 'Poulet rôti' }).click();
  await kind('Repas complet');
  await expect(cards(page)).toHaveCount(0);
  await expect(full).toHaveText(['Mijoté de lentilles au paprika', 'Poulet rôti au citron et au thym']);
  await full.first().click();
  await expect(full).toHaveCount(1);
  await expect(cards(page)).toHaveCount(1);
  await noOverflow(page);
  await page.getByRole('link', { name: 'Cuisiner ce repas' }).click();
  await expect(page.locator('.ingredients')).toContainText('Lentilles vertes sèches');
  await expect(page.locator('.steps ol')).toHaveCount(1);
  await page.getByRole('link', { name: 'Changer le repas' }).click();
  await expect(full).toHaveCount(1);
  await page.getByRole('button', { name: 'Voir tous les repas complets' }).click();
  await expect(full).toHaveCount(2);
  await kind('À composer');
  await expect(page.getByRole('group', { name: 'Protéine' })).toBeVisible();
});

const compose = async (page: Page) => {
  await page.goto('./#repas'); await page.reload(); // repartir d'un repas vide
  const pick = (group: string, name: string) => page.getByRole('group', { name: group }).getByRole('button', { name }).click();
  await pick('Protéine', 'Poulet rôti au citron et au thym');
  await pick('Sauce', 'Sauce au yogourt et à l’aneth');
  await pick('Accompagnements', 'Carottes rôties au miel');
  await pick('Accompagnements', 'Salade de pommes de terre tiède à la moutarde');
  await page.getByRole('link', { name: 'Cuisiner ce repas' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cuisiner ce repas');
};

test('cuisiner : tous les ingrédients, par recette ou sur un seul chrono', async ({ page }) => {
  await compose(page);
  const ing = page.locator('.ingredients');
  await expect(ing).toContainText('Poulet entier'); await expect(ing).toContainText('Aneth frais'); await expect(ing).toContainText('Cumin moulu'); await expect(ing).toContainText('Moutarde à l’ancienne');
  await page.getByRole('button', { name: 'Chef prep' }).click();
  await expect(ing.getByRole('checkbox')).toHaveCount(19);
  await expect(ing.getByRole('status')).toHaveText('0 sur 19 prêts');
  await ing.getByRole('checkbox', { name: /Aneth frais/ }).check();
  await page.getByRole('button', { name: 'Ingrédients', exact: true }).click();
  await expect(ing.getByRole('checkbox')).toHaveCount(0);
  await page.getByRole('button', { name: 'Chef prep' }).click();
  await expect(ing.getByRole('checkbox', { name: /Aneth frais/ })).toBeChecked();
  await expect(ing.getByRole('status')).toHaveText('1 sur 19 prêts');
  await noOverflow(page);
  const clock = page.getByRole('timer');
  await expect(clock).toHaveText('115:00');
  await expect(page.locator('.timeline li')).toHaveCount(10);
  await expect(page.locator('.timeline li').first()).toContainText('115 min');
  await expect(page.locator('.untimed')).toContainText('Salade de pommes de terre');
  await noOverflow(page);
  await page.getByRole('button', { name: 'Par recette' }).click();
  await expect(page.locator('.steps ol')).toHaveCount(4);
  await page.getByRole('button', { name: 'Un seul chrono' }).click();
  await page.clock.install();
  await page.getByRole('button', { name: 'Partir le chrono' }).click();
  await page.clock.fastForward('06:00');
  await expect(clock).toHaveText('109:00');
  await expect(page.locator('.timeline li[aria-current]')).toContainText('110 min');
  await expect(page.getByText('Prochaine étape dans 9:00')).toBeVisible();
  await page.clock.fastForward('01:49:00');
  await expect(page.getByText('C’est prêt, on sert !')).toBeVisible();
  await page.getByRole('button', { name: 'Arrêter' }).click();
  await expect(clock).toHaveText('115:00');
  await page.goto('./#repas/cuisine');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fais ton repas');
});

test('petit écran et liens inconnus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const h of ['bibliotheque', 'recette/demo-lentilles', 'favoris', 'repas']) { await page.goto(`./#${h}`); await expect(page.locator('h1')).toBeVisible(); await noOverflow(page); }
  await page.goto('./#recette/nexiste-pas');
  await expect(page.getByRole('heading', { name: 'Recette introuvable' })).toBeVisible();
  await page.goto('./#modifier/demo-poulet');
  await expect(page.getByRole('heading', { name: 'Recette introuvable' })).toBeVisible();
});

test('contraste AA des textes et cibles tactiles d’au moins 44 px', async ({ page }) => {
  for (const h of ['bibliotheque', 'recette/demo-pouding-erable', 'favoris', 'repas', 'cuisine', 'recette/absente']) {
    if (h === 'cuisine') { await compose(page); await page.getByRole('button', { name: 'Chef prep' }).click(); await page.getByRole('checkbox').first().check(); } else await page.goto(`./#${h}`);
    await expect(page.locator('h1')).toBeVisible();
    if (h === 'repas') for (const g of ['Protéine', 'Sauce', 'Accompagnements']) await page.getByRole('group', { name: g }).getByRole('button').first().click();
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
        if (el.matches('button, .btn, .link, .round, .tabs a, summary')) { const r = el.getBoundingClientRect(); if (r.height < 43.5 || r.width < 43.5) out.push(`cible ${r.width}x${r.height} : ${el.textContent!.slice(0, 30)}`); }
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
  await expect(cards(page)).toHaveCount(11);
});
