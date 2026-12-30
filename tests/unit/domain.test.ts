import { existsSync, readdirSync, readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';
import { demoMeals, demoRecipes } from '../../src/data/demo';
import { applyDraft, newIngredient, newStep, parseQuantity, toDraft, toFile } from '../../src/domain/edit';
import { chosenRecipes, completeMeals, formatClock, mealOptions, NO_MEAL, mealTimeline, toggleSide } from '../../src/domain/meal';
import type { StoredRecipe } from '../../src/domain/recipe';
import { allTags, filterRecipes, NO_FILTERS } from '../../src/domain/search';
import { fold, formatMinutes, formatQuantity } from '../../src/domain/text';

const json = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: false });
(addFormats as unknown as (a: unknown) => void)(ajv);
ajv.addSchema(json('schemas/recipe.schema.json'));
ajv.addSchema(json('schemas/recipe-batch.schema.json'));
const one = ajv.getSchema('https://shared-recipe-book.local/schemas/recipe.schema.json')!;
const batch = ajv.getSchema('https://shared-recipe-book.local/schemas/recipe-batch.schema.json')!;
const wrap = (recipe: StoredRecipe) => { const { photo: _photo, ...r } = recipe; return { format: 'sharedRecipeBook.recipe', schemaVersion: '1.0', recipe: r }; };
const demo = demoRecipes();
const titles = (f: Partial<typeof NO_FILTERS>) => filterRecipes(demo, { ...NO_FILTERS, ...f }).map((r) => r.id);

describe('contrat JSON 1.2', () => {
  it('les exemples officiels sont valides', () => { expect(one(json('examples/recipe.json'))).toBe(true); expect(batch(json('examples/recipe-batch.json'))).toBe(true); });
  it.each(demo.map((r) => [r.title, r] as const))('recette fictive conforme : %s', (_, r) => { one(wrap(r)); expect(one.errors).toBeNull(); });
  it.each([
    ['titre vide', (r: any) => { r.title = ' '; }], ['titre absent', (r: any) => { delete r.title; }], ['catégorie inconnue', (r: any) => { r.category = 'soupe'; }],
    ['quantité 0', (r: any) => { r.ingredients[0].quantity = 0; }], ['quantité en texte', (r: any) => { r.ingredients[0].quantity = '1/2'; }], ['intervalle sans minimum', (r: any) => { r.ingredients[8].quantityMax = 3; }],
    ['portions 0', (r: any) => { r.servings = 0; }], ['champ inconnu', (r: any) => { r.titre = 'x'; }], ['aucun ingrédient', (r: any) => { r.ingredients = []; }], ['durée d’étape 0', (r: any) => { r.steps[0].minutes = 0; }], ['lien dangereux', (r: any) => { r.source.url = 'javascript:alert(1)'; }],
  ])('fichier refusé : %s', (_, f) => { const x = json('examples/recipe.json'); f(x.recipe); expect(one(x)).toBe(false); });
  it('lit encore la version 1.0 et refuse une version inconnue', () => { const x = json('examples/recipe.json'); x.schemaVersion = '1.0'; expect(one(x)).toBe(true); x.schemaVersion = '2.0'; expect(one(x)).toBe(false); });
});

describe('recherche et filtres', () => {
  it('ignore accents, casse et ligatures', () => { expect(titles({ query: 'CREPES' })).toEqual(['demo-crepes']); expect(titles({ query: 'oeufs' })).toContain('demo-crepes'); });
  it('cherche dans les ingrédients et les tags', () => { expect(titles({ query: 'cumin' })).toEqual(['demo-legumes']); expect(titles({ query: 'mijoteuse' })).toEqual(['demo-lentilles']); });
  it('exige tous les mots', () => expect(titles({ query: 'lait cannelle' })).toEqual(['demo-chocolat']));
  it('combine catégorie et tous les tags', () => {
    expect(titles({ category: 'breakfast', tags: ['Rapide'] })).toEqual(['demo-crepes', 'demo-gruau']);
    expect(titles({ category: 'breakfast', tags: ['Rapide', 'santé'] })).toEqual(['demo-gruau']);
    expect(titles({ category: 'dessert', tags: ['Rapide'] })).toEqual([]);
  });
  it('classe les tags par usage', () => {
    expect(allTags(demo)[0]).toBe('Rapide');
  });
});

describe('fais ton repas', () => {
  it('rattache protéine, sauces et accompagnements aux recettes', () => {
    const [m, l] = mealOptions(demoMeals, demo);
    expect([m.protein.id, m.sauces.map((r) => r.id), m.sides.map((r) => r.id)]).toEqual(['demo-poulet', ['demo-sauce'], ['demo-legumes', 'demo-salade']]);
    expect(l.sauces).toEqual([]);
  });
  it('écarte un identifiant sans recette', () => {
    expect(mealOptions({ proteines: [{ recette: 'absente', sauces: [], accompagnements: [] }, { recette: 'demo-poulet', sauces: ['absente'], accompagnements: [] }] }, demo).map((m) => [m.protein.id, m.sauces.length])).toEqual([['demo-poulet', 0]]);
  });
  it('repas complets : en ordre alphabétique, choisis seuls, identifiant inconnu écarté', () => {
    const full = completeMeals({ proteines: [], complets: ['demo-poulet', 'absente', 'demo-lentilles'] }, demo);
    expect(full.map((r) => r.id)).toEqual(['demo-lentilles', 'demo-poulet']);
    expect(chosenRecipes(mealOptions(demoMeals, demo), full, { ...NO_MEAL, complete: 'demo-poulet' }).map((r) => r.id)).toEqual(['demo-poulet']);
    expect(completeMeals({ proteines: [] }, demo)).toEqual([]);
  });
  it('deux accompagnements au plus', () => { expect(toggleSide(['a', 'b'], 'c')).toEqual(['b', 'c']); expect(toggleSide(['a', 'b'], 'a')).toEqual(['b']); expect(toggleSide([], 'a')).toEqual(['a']); });
});

describe('un seul chrono', () => {
  const pick = (...ids: string[]) => ids.map((id) => demo.find((r) => r.id === id)!);
  it('chaque recette finit à zéro ; la plus longue donne le total', () => {
    const t = mealTimeline(pick('demo-poulet', 'demo-sauce', 'demo-legumes'));
    expect(t.total).toBe(115);
    expect(t.items.map((i) => [i.at, i.recipe.id])).toEqual([[115, 'demo-poulet'], [110, 'demo-poulet'], [100, 'demo-poulet'], [40, 'demo-legumes'], [35, 'demo-legumes'], [30, 'demo-legumes'], [15, 'demo-sauce'], [10, 'demo-poulet'], [10, 'demo-sauce']]);
    expect(t.untimed).toEqual([]);
  });
  it('ne devine pas une durée inconnue', () => {
    const t = mealTimeline(pick('demo-salade', 'demo-tisane', 'demo-sauce'));
    expect([t.total, t.items.length, t.untimed.map((r) => r.id)]).toEqual([15, 2, ['demo-salade', 'demo-tisane']]);
    expect(mealTimeline(pick('demo-salade')).total).toBe(0);
  });
  it('affiche le temps restant', () => { expect(formatClock(2715)).toBe('45:15'); expect(formatClock(6900)).toBe('115:00'); expect(formatClock(5)).toBe('0:05'); });
});

describe('quantités et temps', () => {
  it.each([[{ quantity: 1.5, unit: 'tasse' }, '1 ½ tasse'], [{ quantity: 0.333, unit: 'tasse' }, '⅓ tasse'], [{ quantity: 2, quantityMax: 3, unit: 'gousse' }, '2 à 3 gousses'], [{ quantity: 3, unit: 'unité' }, '3'], [{ quantity: 1.5, unit: 'kg' }, '1,5 kg'], [{ quantity: 2, unit: 'c. à soupe' }, '2 c. à soupe'], [{ quantity: null }, '']])('%o → %s', (i, t) => expect(formatQuantity(i)).toBe(t));
  it('durées', () => { expect(formatMinutes(45)).toBe('45 min'); expect(formatMinutes(90)).toBe('1 h 30'); expect(formatMinutes(60)).toBe('1 h'); });
});

describe('modifier', () => {
  it.each([['', null, null], ['250', 250, null], ['1,5', 1.5, null], ['1/2', 0.5, null], ['1 ½', 1.5, null], ['¼', 0.25, null], ['2 à 3', 2, 3], ['2-3', 2, 3]] as const)('quantité « %s »', (s, quantity, quantityMax) => expect(parseQuantity(s)).toEqual({ quantity, quantityMax }));
  it.each(['0', '-2', 'deux', '3 à 2', '2 à', '1/0', '1 à 2 à 3'])('quantité refusée « %s »', (s) => expect(parseQuantity(s)).toBeUndefined());
  const base = () => json('examples/recipe.json');
  it('change les champs, garde le reste et augmente la révision', () => {
    const f = base(), d = toDraft(f.recipe);
    d.servings = '6'; d.cook = ''; d.ingredients[0].quantity = '2 à 3'; d.ingredients.push({ ...newIngredient(d.ingredients), name: 'Lime' }, newIngredient(d.ingredients)); d.steps[0].minutes = '12'; d.steps.push(newStep(d.steps)); d.notes = ' ';
    const { recipe, changed, errors } = applyDraft(f.recipe, d);
    expect([errors, changed, recipe.revision]).toEqual([[], true, (f.recipe.revision ?? 1) + 1]);
    expect([recipe.servings, recipe.cookMinutes, recipe.notes, recipe.steps[0].minutes, recipe.steps.length]).toEqual([6, null, null, 12, f.recipe.steps.length]);
    expect(recipe.ingredients[0]).toMatchObject({ quantity: 2, quantityMax: 3 });
    expect(recipe.ingredients.at(-1)).toMatchObject({ name: 'Lime', quantity: null });
    expect([recipe.title, recipe.source, recipe.nutrition, recipe.interop]).toEqual([f.recipe.title, f.recipe.source, f.recipe.nutrition, f.recipe.interop]);
    one(toFile({ ...f, schemaVersion: '1.0' }, recipe)); expect(one.errors).toBeNull();
    expect(toFile({ ...f, schemaVersion: '1.0' }, recipe).schemaVersion).toBe('1.1');
    expect(toFile({ ...f, schemaVersion: '1.2' }, recipe).schemaVersion).toBe('1.2');
  });
  it('refuse une saisie illisible', () => {
    const f = base(), d = toDraft(f.recipe);
    d.servings = '0'; d.prep = '1,5'; d.ingredients = [{ ...d.ingredients[0], name: '' }]; d.steps[0].minutes = '0';
    expect(applyDraft(f.recipe, d).errors).toHaveLength(4);
    expect(applyDraft(f.recipe, { ...toDraft(f.recipe), ingredients: [] }).errors).toEqual(['Garder au moins un ingrédient.']);
  });
});

/* Chaque fichier du livre est contrôlé avant d'être publié. */
const list = (d: string) => (existsSync(d) ? readdirSync(d) : []);
const files = list('livre/recettes'), photos = list('livre/photos').filter((f) => f !== '.gitkeep');
describe('livre', () => {
  it.each(files)('%s', (f) => {
    expect(f, 'nom : minuscules, chiffres et tirets, en .json').toMatch(/^[a-z0-9]+(-[a-z0-9]+)*\.json$/);
    const x = json(`livre/recettes/${f}`);
    one(x); expect(one.errors).toBeNull();
    expect(`${x.recipe.id}.json`, 'l’id doit être le nom du fichier').toBe(f);
    if (x.recipe.steps.some((s: { minutes?: number }) => s.minutes != null)) expect(['1.1', '1.2'], 'une durée d’étape exige schemaVersion 1.1 ou plus').toContain(x.schemaVersion);
    if (x.recipe.category === 'cosmetic') expect(x.schemaVersion, 'la catégorie cosmetic exige schemaVersion 1.2').toBe('1.2');
  });
  it.each(files)('%s s’ouvre dans le formulaire et reste conforme', (f) => {
    const x = json(`livre/recettes/${f}`), d = toDraft(x.recipe);
    expect(applyDraft(x.recipe, d)).toMatchObject({ changed: false, errors: [] });
    d.notes = 'Essai'; d.ingredients[0].quantity = '1 ½';
    one(toFile(x, applyDraft(x.recipe, d).recipe)); expect(one.errors).toBeNull();
  });
  it('aucun titre en double', () => { const t = files.map((f) => fold(json(`livre/recettes/${f}`).recipe.title)); expect(t.filter((x, i) => t.indexOf(x) !== i)).toEqual([]); });
  it('repas.json ne nomme que des recettes du livre, chacune une fois', () => {
    if (!existsSync('livre/repas.json')) return;
    const { proteines, complets = [], ...rest } = json('livre/repas.json');
    expect(rest, 'seuls champs : proteines et complets').toEqual({});
    const ids = files.map((f) => f.replace(/\.json$/, ''));
    for (const id of complets) expect(ids, `recette inconnue : ${id}`).toContain(id);
    expect(new Set(complets).size, 'repas complet en double').toBe(complets.length);
    for (const p of proteines) {
      expect(Object.keys(p).sort()).toEqual(['accompagnements', 'recette', 'sauces']);
      const all = [p.recette, ...p.sauces, ...p.accompagnements];
      for (const id of all) expect(ids, `recette inconnue : ${id}`).toContain(id);
      expect(new Set(all).size, `doublon sous ${p.recette}`).toBe(all.length);
    }
    const prot = proteines.map((p: { recette: string }) => p.recette);
    expect(new Set(prot).size, 'protéine en double').toBe(prot.length);
  });
  it.each(photos)('photo %s', (f) => {
    expect(files, 'la photo porte le nom d’une recette, en .jpg').toContain(f.replace(/\.jpg$/, '.json'));
    const b = readFileSync(`livre/photos/${f}`);
    expect(b.length, '500 Ko au maximum').toBeLessThanOrEqual(500_000);
    expect(b.includes('Exif\0\0'), 'données EXIF (lieu, date) à retirer').toBe(false);
  });
});
