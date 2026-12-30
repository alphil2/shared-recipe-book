/** Le livre vient des fichiers du dépôt, réunis à la compilation. L'appareil garde les favoris et, le temps de la publication, les recettes qu'on vient de modifier. */
import { useSyncExternalStore } from 'react';
import { completeMeals, mealOptions, type MealFile } from '../domain/meal';
import type { Recipe, StoredRecipe } from '../domain/recipe';
import { demoMeals, demoRecipes } from './demo';

const files = import.meta.glob<{ recipe: Recipe }>('/livre/recettes/*.json', { eager: true, import: 'default' });
const photos = import.meta.glob<string>('/livre/photos/*.jpg', { eager: true, import: 'default', query: '?url' });
const book = (): StoredRecipe[] => Object.values(files).map(({ recipe: r }) => ({ ...r, photo: photos[`/livre/photos/${r.id}.jpg`] ?? null }));

/** Le mode « exemple » sert aux tests : recettes fictives, toujours les mêmes. */
const demo = import.meta.env.MODE === 'exemple';
const published: StoredRecipe[] = demo ? demoRecipes() : book();

/** « Fais ton repas » : les associations de livre/repas.json, rattachées aux recettes. */
const mealFile = import.meta.glob<MealFile>('/livre/repas.json', { eager: true, import: 'default' })['/livre/repas.json'];
const associations = demo ? demoMeals : mealFile ?? { proteines: [] };

const EDITS = 'livre-recettes.modifiees';
const revision = (r?: Recipe) => r?.revision ?? 1;
/** Une modification faite ici s'affiche tout de suite. Elle s'efface dès que le site publié l'a rattrapée. */
function readEdits(): Recipe[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(EDITS) ?? '[]');
    return Array.isArray(v) ? (v as Recipe[]).filter((e) => published.some((r) => r.id === e?.id && revision(e) > revision(r))) : [];
  } catch { return []; }
}
function assemble(edits: Recipe[]) {
  const recipes = published.map((r): StoredRecipe => { const e = edits.find((x) => x.id === r.id); return e ? { ...e, photo: r.photo } : r; });
  return { recipes, meals: mealOptions(associations, recipes), fullMeals: completeMeals(associations, recipes), /** Modifiées ici, pas encore publiées. */ pending: new Set(edits.map((e) => e.id)) };
}
let edits = readEdits();
let current = assemble(edits);
const watchers = new Set<() => void>();
export const useBook = () => useSyncExternalStore((l) => { watchers.add(l); return () => watchers.delete(l); }, () => current);
export function keepEdit(r: Recipe) {
  edits = [...edits.filter((e) => e.id !== r.id), r];
  current = assemble(edits);
  try { localStorage.setItem(EDITS, JSON.stringify(edits)); } catch { /* stockage bloqué : visible le temps de la visite */ }
  watchers.forEach((l) => l());
}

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
