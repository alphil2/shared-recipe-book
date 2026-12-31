/** « Fais ton repas » : une protéine, puis la sauce et les accompagnements qui vont avec. Forme de livre/repas.json. */
import type { StoredRecipe } from './recipe';

export interface MealFile { proteines: { recette: string; sauces: string[]; accompagnements: string[] }[]; /** Plats qui contiennent déjà tout. */ complets?: string[] }
export interface MealOption { protein: StoredRecipe; sauces: StoredRecipe[]; sides: StoredRecipe[] }
export interface MealChoice { protein: string | null; sauce: string | null; sides: string[]; /** Un repas complet, choisi seul. */ complete: string | null }
export const NO_MEAL: MealChoice = { protein: null, sauce: null, sides: [], complete: null };
export const MAX_SIDES = 2;

/** Rattache les identifiants aux recettes du livre. Un identifiant sans recette est écarté. */
export function mealOptions(file: MealFile, recipes: StoredRecipe[]): MealOption[] {
  const find = (ids: string[]) => ids.map((id) => recipes.find((r) => r.id === id)).filter((r) => r !== undefined);
  return file.proteines.flatMap((p) => { const [protein] = find([p.recette]); return protein ? [{ protein, sauces: find(p.sauces), sides: find(p.accompagnements) }] : []; });
}

/** Les repas complets, dans l'ordre alphabétique. Un identifiant sans recette est écarté. */
export function completeMeals(file: MealFile, recipes: StoredRecipe[]): StoredRecipe[] {
  return recipes.filter((r) => file.complets?.includes(r.id)).sort((a, b) => a.title.localeCompare(b.title, 'fr'));
}

/** Deux accompagnements au plus : un troisième remplace le plus ancien. */
export function toggleSide(sides: string[], id: string): string[] {
  return sides.includes(id) ? sides.filter((s) => s !== id) : [...sides, id].slice(-MAX_SIDES);
}

/** Les recettes du repas choisi : un repas complet, ou protéine, sauce, accompagnements. */
export function chosenRecipes(options: MealOption[], complete: StoredRecipe[], c: MealChoice): StoredRecipe[] {
  if (c.complete) return complete.filter((r) => r.id === c.complete);
  const o = options.find((m) => m.protein.id === c.protein);
  return o ? [o.protein, ...o.sauces.filter((r) => r.id === c.sauce), ...o.sides.filter((r) => c.sides.includes(r.id))] : [];
}

export interface TimelineItem { /** Minutes restantes au chrono quand l'étape commence. */ at: number; minutes: number; recipe: StoredRecipe; text: string }
/**
 * Un seul compte à rebours : chaque recette est placée pour finir à zéro, au moment de servir.
 * Une recette dont une étape n'a pas de durée n'est pas placée : sa durée n'est pas devinée.
 */
export function mealTimeline(list: StoredRecipe[]): { total: number; items: TimelineItem[]; untimed: StoredRecipe[] } {
  const items: TimelineItem[] = [], untimed: StoredRecipe[] = [];
  for (const r of list) {
    if (!r.steps.length || r.steps.some((s) => s.minutes == null)) { untimed.push(r); continue; }
    const own: TimelineItem[] = [];
    let at = 0;
    for (const s of [...r.steps].reverse()) { at += s.minutes!; own.unshift({ at, minutes: s.minutes!, recipe: r, text: s.text }); }
    items.push(...own);
  }
  items.sort((a, b) => b.at - a.at);
  return { total: items[0]?.at ?? 0, items, untimed };
}

/** 2715 s → « 45:15 ». */
export const formatClock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
