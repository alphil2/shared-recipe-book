import type { Category, Recipe } from './recipe';
import { fold } from './text';

export interface Filters { query: string; category: Category | null; tags: string[] }
export const NO_FILTERS: Filters = { query: '', category: null, tags: [] };

/** Titre, ingrédients et tags. Une recette doit correspondre à tous les mots, à la catégorie et à tous les tags. */
export function filterRecipes<T extends Recipe>(recipes: T[], f: Filters): T[] {
  const words = fold(f.query).split(' ').filter(Boolean);
  const tags = f.tags.map(fold);
  return recipes
    .filter((r) => !f.category || r.category === f.category)
    .filter((r) => { const own = r.tags.map(fold); return tags.every((t) => own.includes(t)); })
    .filter((r) => {
      if (!words.length) return true;
      const hay = fold([r.title, ...r.tags, ...r.ingredients.map((i) => i.name)].join(' | '));
      return words.every((w) => hay.includes(w));
    })
    .sort((a, b) => a.title.localeCompare(b.title, 'fr'));
}

/** Tags existants, du plus utilisé au moins utilisé. */
export function allTags(recipes: Recipe[]): string[] {
  const seen = new Map<string, { name: string; n: number }>();
  for (const r of recipes) for (const t of r.tags) {
    const k = fold(t), e = seen.get(k);
    if (e) e.n++; else seen.set(k, { name: t, n: 1 });
  }
  return [...seen.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, 'fr')).map((t) => t.name);
}

/** Reprend l'orthographe d'un tag existant ; ignore les répétitions. */
export function addTag(current: string[], input: string, known: string[]): string[] {
  const name = input.trim().replace(/\s+/g, ' ').slice(0, 50);
  if (!name || current.some((t) => fold(t) === fold(name))) return current;
  return [...current, known.find((t) => fold(t) === fold(name)) ?? name];
}
