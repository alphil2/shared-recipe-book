/**
 * Données du lot 1 : gardées dans ce navigateur (IndexedDB). Le lot 2 remplacera ce fichier par Supabase ;
 * les écrans n'utilisent que les fonctions exportées ici.
 */
import { useSyncExternalStore } from 'react';
import type { Content } from '../domain/draft';
import type { StoredRecipe } from '../domain/recipe';
import { demoRecipes } from './demo';

interface State { ready: boolean; recipes: StoredRecipe[]; favorites: ReadonlySet<string>; persistent: boolean }
let state: State = { ready: false, recipes: [], favorites: new Set(), persistent: true };
const listeners = new Set<() => void>();
const set = (p: Partial<State>) => { state = { ...state, ...p }; listeners.forEach((l) => l()); };
export const useStore = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state);

const NAME = 'livre-recettes-lot1';
let conn: Promise<IDBDatabase> | null = null;
function open(): Promise<IDBDatabase> {
  // iOS peut fermer la connexion en arrière-plan : on la rouvre au besoin (leçon de HYBRID 2027, BUG-NUT-001).
  return (conn ??= new Promise<IDBDatabase>((res, rej) => {
    const q = indexedDB.open(NAME, 1);
    q.onupgradeneeded = () => { q.result.createObjectStore('recipes', { keyPath: 'id' }); q.result.createObjectStore('meta'); };
    q.onsuccess = () => { q.result.onclose = () => { conn = null; }; q.result.onversionchange = () => { q.result.close(); conn = null; }; res(q.result); };
    q.onerror = () => rej(q.error);
  }).catch((e) => { conn = null; throw e; }));
}
async function run<T>(mode: IDBTransactionMode, fn: (r: IDBObjectStore, m: IDBObjectStore) => IDBRequest<T> | void, retry = true): Promise<T | undefined> {
  const db = await open();
  let tx: IDBTransaction;
  try { tx = db.transaction(['recipes', 'meta'], mode); } catch (e) { conn = null; if (retry) return run(mode, fn, false); throw e; }
  return new Promise((res, rej) => {
    const q = fn(tx.objectStore('recipes'), tx.objectStore('meta'));
    tx.oncomplete = () => res(q ? q.result : undefined);
    tx.onerror = tx.onabort = () => rej(tx.error);
  });
}
/** Écrit d'abord, affiche ensuite : un échec d'enregistrement n'est jamais caché. */
async function write(fn: (r: IDBObjectStore, m: IDBObjectStore) => void) { if (state.persistent) await run('readwrite', fn); }

export async function load() {
  try {
    if (!(await run<number>('readonly', (_, m) => m.get('seeded')))) await run('readwrite', (r, m) => { demoRecipes().forEach((x) => r.put(x)); m.put(1, 'seeded'); });
    const recipes = (await run<StoredRecipe[]>('readonly', (r) => r.getAll())) ?? [];
    const favorites = (await run<string[]>('readonly', (_, m) => m.get('favorites'))) ?? [];
    set({ ready: true, recipes, favorites: new Set(favorites) });
  } catch {
    // Stockage refusé (navigation privée, cadre d'aperçu) : l'application fonctionne, sans rien garder.
    set({ ready: true, recipes: demoRecipes(), favorites: new Set(), persistent: false });
  }
}

export async function saveRecipe(content: Content, id?: string): Promise<StoredRecipe> {
  const prev = id ? state.recipes.find((r) => r.id === id) : undefined;
  if (id && !prev) throw new Error('Cette recette n’existe plus.');
  const now = new Date().toISOString();
  const rec: StoredRecipe = { ...content, id: prev?.id ?? crypto.randomUUID(), revision: (prev?.revision ?? 0) + 1, createdAt: prev?.createdAt ?? now, updatedAt: now };
  await write((r) => { r.put(rec); });
  set({ recipes: [...state.recipes.filter((r) => r.id !== rec.id), rec] });
  return rec;
}
/** Supprime et renvoie de quoi annuler. */
export async function deleteRecipe(id: string): Promise<() => Promise<void>> {
  const rec = state.recipes.find((r) => r.id === id);
  if (!rec) return async () => {};
  const fav = state.favorites.has(id);
  const without = new Set(state.favorites); without.delete(id);
  await write((r, m) => { r.delete(id); m.put([...without], 'favorites'); });
  set({ recipes: state.recipes.filter((r) => r.id !== id), favorites: without });
  return async () => {
    const back = new Set(state.favorites); if (fav) back.add(id);
    await write((r, m) => { r.put(rec); m.put([...back], 'favorites'); });
    set({ recipes: [...state.recipes.filter((r) => r.id !== id), rec], favorites: back });
  };
}
export async function toggleFavorite(id: string) {
  const next = new Set(state.favorites);
  if (!next.delete(id)) next.add(id);
  await write((_, m) => { m.put([...next], 'favorites'); });
  set({ favorites: next });
}
export async function resetDemo() {
  const recipes = demoRecipes();
  await write((r, m) => { r.clear(); recipes.forEach((x) => r.put(x)); m.put([], 'favorites'); });
  set({ recipes, favorites: new Set() });
}
