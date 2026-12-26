/** Formulaire ⇄ recette. Un champ vide redevient « inconnu » ; les champs non modifiables sont conservés. */
import { groupBySection, type Category, type Nutrition, type Source, type StoredRecipe } from './recipe';
import { parseQuantity, quantityToText } from './text';

let n = 0;
const key = () => `k${++n}`;
export interface DraftIngredient { key: string; name: string; quantity: string; unit: string; note: string }
export interface DraftStep { key: string; text: string }
export interface Group<T> { key: string; section: string; items: T[] }
const NUTRIENTS = ['kcal', 'proteinG', 'carbsG', 'fatG', 'fiberG'] as const;
export type Nutrient = (typeof NUTRIENTS)[number];

export interface Draft {
  title: string; category: Category | null; tags: string[]; description: string; photo: string | null;
  servings: string; yieldQuantity: string; yieldUnit: string; prepMinutes: string; cookMinutes: string;
  ingredients: Group<DraftIngredient>[]; steps: Group<DraftStep>[];
  notes: string; variants: string; storage: string;
  source: { type: string; name: string; author: string; page: string; url: string };
  nutrition: Record<Nutrient, string>;
}
export const newIngredient = (): DraftIngredient => ({ key: key(), name: '', quantity: '', unit: '', note: '' });
export const newStep = (): DraftStep => ({ key: key(), text: '' });
export const newGroup = <T,>(items: T[], section = ''): Group<T> => ({ key: key(), section, items });
const num = (v?: number | null) => (v == null ? '' : String(v).replace('.', ','));

export function toDraft(r?: StoredRecipe): Draft {
  const ing = r ? groupBySection(r.ingredients).map((g) => newGroup(g.items.map((i): DraftIngredient => ({ key: key(), name: i.name, quantity: quantityToText(i, i.unit), unit: i.unit ?? '', note: i.note ?? '' })), g.section)) : [];
  const steps = r ? groupBySection(r.steps).map((g) => newGroup(g.items.map((s): DraftStep => ({ key: key(), text: s.text })), g.section)) : [];
  const nutrition = Object.fromEntries(NUTRIENTS.map((k) => [k, num(r?.nutrition?.[k])])) as Record<Nutrient, string>;
  return {
    title: r?.title ?? '', category: r?.category ?? null, tags: r?.tags ?? [], description: r?.description ?? '', photo: r?.photo ?? null,
    servings: num(r?.servings), yieldQuantity: num(r?.yield?.quantity), yieldUnit: r?.yield?.unit ?? '', prepMinutes: num(r?.prepMinutes), cookMinutes: num(r?.cookMinutes),
    ingredients: ing.length ? ing : [newGroup([newIngredient()])], steps: steps.length ? steps : [newGroup([newStep()])],
    notes: r?.notes ?? '', variants: (r?.variants ?? []).join('\n'), storage: r?.storage ?? '',
    source: { type: r?.source?.type ?? '', name: r?.source?.name ?? '', author: r?.source?.author ?? '', page: r?.source?.page ?? '', url: r?.source?.url ?? '' }, nutrition,
  };
}

export type Errors = Record<string, string>;
export type Content = Omit<StoredRecipe, 'id' | 'revision' | 'createdAt' | 'updatedAt'>;

export function fromDraft(d: Draft, base?: StoredRecipe): { errors: Errors; content?: Content } {
  const errors: Errors = {};
  const text = (s: string) => s.trim() || null;
  const number = (s: string, field: string, o: { max: number; int?: boolean; zero?: boolean }) => {
    if (!s.trim()) return null;
    const v = Number(s.trim().replace(',', '.'));
    if (!Number.isFinite(v) || v < 0 || (!o.zero && v === 0) || v > o.max || (o.int && !Number.isInteger(v))) {
      errors[field] = `Entrez un nombre ${o.int ? 'entier ' : ''}${o.zero ? 'de 0' : 'plus grand que 0,'} ${o.zero ? 'à' : 'jusqu’à'} ${o.max}, ou laissez vide.`;
      return null;
    }
    return v;
  };
  if (!d.title.trim()) errors.title = 'Donnez un titre à la recette.';
  if (!d.category) errors.category = 'Choisissez une catégorie.';
  const servings = number(d.servings, 'servings', { max: 200 });
  const prepMinutes = number(d.prepMinutes, 'prepMinutes', { max: 20160, int: true, zero: true });
  const cookMinutes = number(d.cookMinutes, 'cookMinutes', { max: 20160, int: true, zero: true });
  const yq = number(d.yieldQuantity, 'yield', { max: 100000 });
  if (!errors.yield && (yq !== null) !== !!d.yieldUnit.trim()) errors.yield = 'Indiquez le nombre et l’élément, par exemple 24 et biscuits.';

  const ingredients = d.ingredients.flatMap((g) => g.items.flatMap((i) => {
    if (!i.name.trim() && !i.quantity.trim() && !i.unit.trim() && !i.note.trim()) return [];
    if (!i.name.trim()) errors[i.key] = 'Nommez cet ingrédient ou retirez-le.';
    // Quantité laissée telle quelle dans le formulaire : garder la valeur exacte d'origine (0.333, pas ⅓ relu).
    const same = base?.ingredients.find((o) => o.name === i.name.trim() && quantityToText(o, o.unit) === i.quantity.trim() && i.quantity.trim() !== '');
    const q = same ? { quantity: same.quantity ?? null, quantityMax: same.quantityMax ?? null } : parseQuantity(i.quantity);
    if (q === 'error') { errors[i.key] = 'Quantité illisible. Exemples : 2, 1/2, 1,5 ou 2 à 3.'; return []; }
    return [{ name: i.name.trim(), quantity: q.quantity, quantityMax: q.quantityMax, unit: text(i.unit), note: text(i.note), section: text(g.section) }];
  }));
  if (!ingredients.length && !Object.keys(errors).some((k) => /^k\d/.test(k))) errors.ingredients = 'Ajoutez au moins un ingrédient.';
  const steps = d.steps.flatMap((g) => g.items.filter((s) => s.text.trim()).map((s) => ({ text: s.text.trim(), section: text(g.section) })));

  if (d.source.url.trim() && !/^https?:\/\//.test(d.source.url.trim())) errors.url = 'Le lien doit commencer par http:// ou https://.';
  const src: Source = { type: (d.source.type || null) as Source['type'], name: text(d.source.name), author: text(d.source.author), page: text(d.source.page), url: text(d.source.url) };
  const values = Object.fromEntries(NUTRIENTS.map((k) => [k, number(d.nutrition[k], 'nutrition', { max: k === 'kcal' ? 20000 : 2000, zero: true })])) as Record<Nutrient, number | null>;
  const unchanged = base?.nutrition && NUTRIENTS.every((k) => (base.nutrition![k] ?? null) === values[k]);
  const nutrition: Nutrition | null = unchanged ? base.nutrition! : NUTRIENTS.some((k) => values[k] !== null) ? { ...values, source: 'manual', precision: null } : null;

  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    content: {
      title: d.title.trim(), category: d.category!, tags: d.tags, description: text(d.description), photo: d.photo, servings,
      yield: yq !== null ? { quantity: yq, unit: d.yieldUnit.trim() } : null, prepMinutes, cookMinutes, ingredients, steps,
      notes: text(d.notes), variants: d.variants.split('\n').map((v) => v.trim()).filter(Boolean), storage: text(d.storage),
      source: Object.values(src).some(Boolean) ? src : null, nutrition, ...(base?.interop ? { interop: base.interop } : {}),
    },
  };
}
