import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';
import { demoRecipes } from '../../src/data/demo';
import { fromDraft, toDraft } from '../../src/domain/draft';
import type { StoredRecipe } from '../../src/domain/recipe';
import { addTag, allTags, filterRecipes, NO_FILTERS } from '../../src/domain/search';
import { formatMinutes, formatQuantity, parseQuantity } from '../../src/domain/text';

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

describe('contrat JSON 1.0', () => {
  it('les exemples officiels sont valides', () => { expect(one(json('examples/recipe.json'))).toBe(true); expect(batch(json('examples/recipe-batch.json'))).toBe(true); });
  it.each(demo.map((r) => [r.title, r] as const))('recette fictive conforme : %s', (_, r) => { one(wrap(r)); expect(one.errors).toBeNull(); });
  it.each([
    ['titre vide', (r: any) => { r.title = ' '; }], ['titre absent', (r: any) => { delete r.title; }], ['catégorie inconnue', (r: any) => { r.category = 'soupe'; }],
    ['quantité 0', (r: any) => { r.ingredients[0].quantity = 0; }], ['quantité en texte', (r: any) => { r.ingredients[0].quantity = '1/2'; }], ['intervalle sans minimum', (r: any) => { r.ingredients[8].quantityMax = 3; }],
    ['portions 0', (r: any) => { r.servings = 0; }], ['champ inconnu', (r: any) => { r.titre = 'x'; }], ['aucun ingrédient', (r: any) => { r.ingredients = []; }], ['lien dangereux', (r: any) => { r.source.url = 'javascript:alert(1)'; }],
  ])('fichier refusé : %s', (_, f) => { const x = json('examples/recipe.json'); f(x.recipe); expect(one(x)).toBe(false); });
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
  it('classe les tags par usage et évite les doublons', () => {
    expect(allTags(demo)[0]).toBe('Rapide');
    expect(addTag(['Santé'], ' sante ', ['Santé'])).toEqual(['Santé']);
    expect(addTag([], 'proteine', ['Protéiné'])).toEqual(['Protéiné']);
  });
});

describe('quantités et temps', () => {
  it.each([[{ quantity: 1.5, unit: 'tasse' }, '1 ½ tasse'], [{ quantity: 0.333, unit: 'tasse' }, '⅓ tasse'], [{ quantity: 2, quantityMax: 3, unit: 'gousse' }, '2 à 3 gousses'], [{ quantity: 3, unit: 'unité' }, '3'], [{ quantity: 1.5, unit: 'kg' }, '1,5 kg'], [{ quantity: 2, unit: 'c. à soupe' }, '2 c. à soupe'], [{ quantity: null }, '']])('%o → %s', (i, t) => expect(formatQuantity(i)).toBe(t));
  it.each([['2', 2, null], ['1,5', 1.5, null], ['1/2', 0.5, null], ['1 1/2', 1.5, null], ['1 ½', 1.5, null], ['2 à 3', 2, 3], ['', null, null]])('lit « %s »', (t, q, m) => expect(parseQuantity(t)).toEqual({ quantity: q, quantityMax: m }));
  it.each(['un peu', '0', '3 à 2', '1/0', '-2'])('refuse « %s »', (t) => expect(parseQuantity(t)).toBe('error'));
  it('durées', () => { expect(formatMinutes(45)).toBe('45 min'); expect(formatMinutes(90)).toBe('1 h 30'); expect(formatMinutes(60)).toBe('1 h'); });
});

describe('formulaire', () => {
  const norm = (r: any) => JSON.parse(JSON.stringify(r, (_, v) => (v === null || (Array.isArray(v) && !v.length) ? undefined : v)));
  it.each(demo.map((r) => [r.title, r] as const))('ouvrir puis enregistrer ne change rien : %s', (_, r) => {
    const { errors, content } = fromDraft(toDraft(r), r);
    expect(errors).toEqual({});
    const { id: _i, revision: _r, createdAt: _c, updatedAt: _u, ...before } = r;
    expect(norm(content)).toEqual(norm(before));
  });
  it('laisse inconnu ce qui est vide, et garde un vrai zéro', () => {
    const d = toDraft(); d.title = 'Essai'; d.category = 'meal'; d.ingredients[0].items[0].name = 'Riz'; d.cookMinutes = '0';
    const { content } = fromDraft(d);
    expect(content).toMatchObject({ servings: null, prepMinutes: null, cookMinutes: 0, nutrition: null, source: null, yield: null, steps: [] });
    expect(content!.ingredients[0].quantity).toBeNull();
    expect(one(wrap({ ...content!, id: 'x', revision: 1, createdAt: '2026-12-26T12:00:00Z', updatedAt: '2026-12-26T12:00:00Z' }))).toBe(true);
  });
  it('signale les champs manquants ou illisibles', () => {
    const d = toDraft(); expect(Object.keys(fromDraft(d).errors).sort()).toEqual(['category', 'ingredients', 'title']);
    d.ingredients[0].items[0] = { ...d.ingredients[0].items[0], name: 'Riz', quantity: 'beaucoup' }; d.servings = '0';
    expect(fromDraft(d).errors).toMatchObject({ [d.ingredients[0].items[0].key]: expect.stringContaining('illisible'), servings: expect.any(String) });
  });
  it('conserve les données HYBRID à la modification', () => {
    const r = { ...demo[0], interop: { hybrid2027: { version: 4 } } };
    expect(fromDraft({ ...toDraft(r), title: 'Autre' }, r).content!.interop).toEqual({ hybrid2027: { version: 4 } });
  });
});
