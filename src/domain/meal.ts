/** « Fais ton repas » : une protéine, puis la sauce et les accompagnements qui vont avec. Forme de livre/repas.json. */
import type { StoredRecipe } from './recipe';

export interface MealFile { proteines: { recette: string; sauces: string[]; accompagnements: string[] }[] }
export interface MealOption { protein: StoredRecipe; sauces: StoredRecipe[]; sides: StoredRecipe[] }
export interface MealChoice { protein: string | null; sauce: string | null; sides: string[] }
export const NO_MEAL: MealChoice = { protein: null, sauce: null, sides: [] };
export const MAX_SIDES = 2;

/** Rattache les identifiants aux recettes du livre. Un identifiant sans recette est écarté. */
export function mealOptions(file: MealFile, recipes: StoredRecipe[]): MealOption[] {
  const find = (ids: string[]) => ids.map((id) => recipes.find((r) => r.id === id)).filter((r) => r !== undefined);
  return file.proteines.flatMap((p) => { const [protein] = find([p.recette]); return protein ? [{ protein, sauces: find(p.sauces), sides: find(p.accompagnements) }] : []; });
}

/** Deux accompagnements au plus : un troisième remplace le plus ancien. */
export function toggleSide(sides: string[], id: string): string[] {
  return sides.includes(id) ? sides.filter((s) => s !== id) : [...sides, id].slice(-MAX_SIDES);
}
