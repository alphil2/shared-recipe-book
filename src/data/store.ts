/** Le livre vient des fichiers du dépôt, réunis à la compilation. Seuls les favoris sont gardés sur l'appareil. */
import { useSyncExternalStore } from 'react';
import type { Recipe, StoredRecipe } from '../domain/recipe';
import { demoRecipes } from './demo';

const files = import.meta.glob<{ recipe: Recipe }>('/livre/recettes/*.json', { eager: true, import: 'default' });
const photos = import.meta.glob<string>('/livre/photos/*.jpg', { eager: true, import: 'default', query: '?url' });
const book = (): StoredRecipe[] => Object.values(files).map(({ recipe: r }) => ({ ...r, photo: photos[`/livre/photos/${r.id}.jpg`] ?? null }));

/** Le mode « exemple » sert aux tests : recettes fictives, toujours les mêmes. */
export const recipes: StoredRecipe[] = import.meta.env.MODE === 'exemple' ? demoRecipes() : book();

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
