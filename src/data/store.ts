/** Le livre vient des fichiers du dépôt, réunis à la compilation. Seuls les favoris sont gardés sur l'appareil. */
import { useSyncExternalStore } from 'react';
import { completeMeals, mealOptions, type MealFile } from '../domain/meal';
import type { Recipe, StoredRecipe } from '../domain/recipe';
import { demoMeals, demoRecipes } from './demo';

const files = import.meta.glob<{ recipe: Recipe }>('/livre/recettes/*.json', { eager: true, import: 'default' });
const photos = import.meta.glob<string>('/livre/photos/*.jpg', { eager: true, import: 'default', query: '?url' });
const book = (): StoredRecipe[] => Object.values(files).map(({ recipe: r }) => ({ ...r, photo: photos[`/livre/photos/${r.id}.jpg`] ?? null }));

/** Le mode « exemple » sert aux tests : recettes fictives, toujours les mêmes. */
const demo = import.meta.env.MODE === 'exemple';
export const recipes: StoredRecipe[] = demo ? demoRecipes() : book();

/** « Fais ton repas » : les associations de livre/repas.json, rattachées aux recettes. */
const mealFile = import.meta.glob<MealFile>('/livre/repas.json', { eager: true, import: 'default' })['/livre/repas.json'];
const associations = demo ? demoMeals : mealFile ?? { proteines: [] };
export const meals = mealOptions(associations, recipes);
export const fullMeals = completeMeals(associations, recipes);

const KEY = 'livre-recettes.favoris';
function read(): ReadonlySet<string> {
  try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return new Set(Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []); } catch { return new Set(); }
}
let favorites = read();
const listeners = new Set<() => void>();
export const useFavorites = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => favorites);
export function toggleFavorite(id: string) {
  const next = new Set(favorites);
  if (!next.delete(id)) next.add(id);
  favorites = next;
  try { localStorage.setItem(KEY, JSON.stringify([...next])); } catch { /* stockage bloqué : le favori dure le temps de la visite */ }
  listeners.forEach((l) => l());
}
