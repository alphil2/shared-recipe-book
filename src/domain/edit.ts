/** Formulaire « Modifier » : passe d'une recette à des champs de texte, et retour. Un champ vide reste inconnu (null), jamais 0. */
import type { Ingredient, Recipe, Step } from './recipe';

export interface IngredientDraft { from: Ingredient; quantity: string; unit: string; name: string; note: string }
export interface StepDraft { from: Step; text: string; minutes: string }
export interface Draft { servings: string; prep: string; cook: string; ingredients: IngredientDraft[]; steps: StepDraft[]; notes: string }

const text = (n: number | null | undefined) => (n == null ? '' : String(n).replace('.', ','));
const clean = (s: string) => s.trim() || null;

export function toDraft(r: Recipe): Draft {
  return {
    servings: text(r.servings), prep: text(r.prepMinutes), cook: text(r.cookMinutes), notes: r.notes ?? '',
    ingredients: r.ingredients.map((i) => ({ from: i, quantity: i.quantityMax == null ? text(i.quantity) : `${text(i.quantity)} à ${text(i.quantityMax)}`, unit: i.unit ?? '', name: i.name, note: i.note ?? '' })),
    steps: r.steps.map((s) => ({ from: s, text: s.text, minutes: text(s.minutes) })),
  };
}
/** Une ligne ajoutée suit la section de la dernière. */
export const newIngredient = (list: IngredientDraft[]): IngredientDraft => ({ from: { name: '', section: list[list.length - 1]?.from.section ?? null }, quantity: '', unit: '', name: '', note: '' });
export const newStep = (list: StepDraft[]): StepDraft => ({ from: { text: '', section: list[list.length - 1]?.from.section ?? null }, text: '', minutes: '' });

const GLYPHS: Record<string, string> = { '⅛': '1/8', '¼': '1/4', '⅓': '1/3', '⅜': '3/8', '½': '1/2', '⅝': '5/8', '⅔': '2/3', '¾': '3/4', '⅞': '7/8' };
/** « 1,5 », « 1/2 », « 1 ½ ». null : illisible ou nul. */
function parseNumber(s: string): number | null {
  const m = /^(?:(\d+(?:\.\d+)?)|(?:(\d+)\s+)?(\d+)\/(\d+))$/.exec(s.replace(/[⅛-⅞¼-¾⅓⅔]/g, (g) => ` ${GLYPHS[g] ?? '?'}`).replace(',', '.').trim());
  if (!m) return null;
  const n = m[1] ? Number(m[1]) : Number(m[2] ?? 0) + Number(m[3]) / Number(m[4]);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 1000) / 1000 : null;
}
/** « 2 à 3 » donne un intervalle ; un champ vide, une quantité inconnue. undefined : illisible. */
export function parseQuantity(s: string): { quantity: number | null; quantityMax: number | null } | undefined {
  if (!s.trim()) return { quantity: null, quantityMax: null };
  const parts = s.split(/\s+à\s+|\s*[-–]\s*/).map(parseNumber);
  const [a, b] = parts;
  if (parts.length > 2 || a == null || b === null || (b !== undefined && b <= a)) return undefined;
  return { quantity: a, quantityMax: b ?? null };
}
/** Minutes entières. undefined : illisible ou hors limites. */
function parseMinutes(s: string, min: number, max: number): number | null | undefined {
  if (!s.trim()) return null;
  const n = Number(s.trim());
  return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
}

/** Applique le formulaire à la recette. Les champs hors formulaire (titre, photo, liens HYBRID…) ne bougent pas. */
export function applyDraft(r: Recipe, d: Draft): { recipe: Recipe; changed: boolean; errors: string[] } {
  const errors: string[] = [];
  const servings = d.servings.trim() ? parseNumber(d.servings) : null;
  if (d.servings.trim() && (servings === null || servings > 200)) errors.push('Portions : écrire un nombre, comme 4.');
  const time = (s: string, label: string) => { const m = parseMinutes(s, 0, 20160); if (m === undefined) errors.push(`${label} : écrire des minutes entières, comme 25.`); return m ?? null; };
  const prepMinutes = time(d.prep, 'Préparation'), cookMinutes = time(d.cook, 'Cuisson');

  const ingredients = d.ingredients.flatMap((i, k): Ingredient[] => {
    if (![i.name, i.quantity, i.unit, i.note].some((s) => s.trim())) return [];
    const name = i.name.trim(), q = parseQuantity(i.quantity);
    if (!name) errors.push(`Ingrédient ${k + 1} : il manque le nom.`);
    else if (name.length > 200) errors.push(`Ingrédient ${k + 1} : le nom est trop long.`);
    if (!q) errors.push(`${name || `Ingrédient ${k + 1}`} : quantité illisible. Écrire 250, 1,5, 1/2 ou 2 à 3.`);
    const { quantityMax: _max, ...from } = i.from;
    return [{ ...from, name, quantity: q?.quantity ?? null, ...(q?.quantityMax != null ? { quantityMax: q.quantityMax } : 'quantityMax' in i.from ? { quantityMax: null } : {}), unit: clean(i.unit), note: clean(i.note) }];
  });
  if (!ingredients.length) errors.push('Garder au moins un ingrédient.');

  const steps = d.steps.flatMap((s, k): Step[] => {
    if (!s.text.trim() && !s.minutes.trim()) return [];
    const minutes = parseMinutes(s.minutes, 1, 1440);
    if (!s.text.trim()) errors.push(`Étape ${k + 1} : il manque le texte.`);
    if (minutes === undefined) errors.push(`Étape ${k + 1} : écrire des minutes entières, comme 12.`);
    return [{ ...s.from, text: s.text.trim(), ...(minutes != null || 'minutes' in s.from ? { minutes: minutes ?? null } : {}) }];
  });

  const recipe: Recipe = { ...r, servings, prepMinutes, cookMinutes, ingredients, steps, notes: clean(d.notes) };
  const visible = (x: Recipe) => JSON.stringify(toDraft(x), (k, v: unknown) => (k === 'from' ? undefined : v));
  const changed = visible(recipe) !== visible(r);
  return { recipe: { ...recipe, revision: (r.revision ?? 1) + 1 }, changed, errors };
}

export interface RecipeFile { format: string; schemaVersion: string; recipe: Recipe; [k: string]: unknown }
/** Le fichier à enregistrer. Une durée d'étape exige la version 1.1 du contrat. */
export function toFile(file: RecipeFile, recipe: Recipe): RecipeFile {
  return { ...file, schemaVersion: file.schemaVersion === '1.0' && recipe.steps.some((s) => s.minutes != null) ? '1.1' : file.schemaVersion, recipe };
}
