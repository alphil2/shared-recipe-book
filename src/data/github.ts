/** Enregistre une recette dans le dépôt. La clé GitHub reste sur l'appareil ; elle n'est jamais dans le site ni dans le dépôt. */
import { useSyncExternalStore } from 'react';
import type { RecipeFile } from '../domain/edit';

const API = 'https://api.github.com/repos/alphil2/shared-recipe-book/contents/livre/recettes/';
/** Ouvre GitHub avec le nom, la durée et la permission déjà remplis ; il reste à choisir le dépôt. */
export const NEW_KEY_URL = 'https://github.com/settings/personal-access-tokens/new?name=Livre+de+recettes&target_name=alphil2&expires_in=365&contents=write';

const KEY = 'livre-recettes.cle-github';
function read(): string | null { try { return localStorage.getItem(KEY); } catch { return null; } }
let key = read();
const listeners = new Set<() => void>();
export const useKey = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => key);
export function setKey(k: string | null) {
  key = k;
  try { if (k) localStorage.setItem(KEY, k); else localStorage.removeItem(KEY); } catch { /* stockage bloqué : la clé dure le temps de la visite */ }
  listeners.forEach((l) => l());
}

/** conflict : la recette a changé sur GitHub depuis l'ouverture du formulaire. */
export class SaveError extends Error { constructor(message: string, readonly kind: 'key' | 'conflict' | 'other' = 'other') { super(message); } }

async function call(id: string, init?: RequestInit): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch(`${API}${encodeURIComponent(id)}.json${init ? '' : '?ref=main'}`, { ...init, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${key}` } });
  } catch { throw new SaveError('GitHub ne répond pas. Vérifiez la connexion Internet, puis réessayez.'); }
  if (res.ok) return await res.json() as Record<string, unknown>;
  if (res.status === 401) throw new SaveError('La clé est refusée : elle est mal copiée, expirée ou annulée.', 'key');
  if (res.status === 409) throw new SaveError('Cette recette a changé sur GitHub entre-temps.', 'conflict');
  if (init && (res.status === 403 || res.status === 404)) throw new SaveError('Cette clé ne permet pas d’enregistrer dans le livre.', 'key');
  if (res.status === 404) throw new SaveError('Cette recette n’est pas encore dans le livre publié.');
  throw new SaveError(`GitHub a refusé la demande (${res.status}). Réessayez dans quelques minutes.`);
}

const decode = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)));
const encode = (s: string) => btoa(Array.from(new TextEncoder().encode(s), (b) => String.fromCharCode(b)).join(''));

/** Toujours la version actuelle du dépôt, pas celle du site, qui peut avoir quelques minutes de retard. */
export async function loadFile(id: string): Promise<{ file: RecipeFile; sha: string }> {
  const x = await call(id);
  return { file: JSON.parse(decode(String(x.content))) as RecipeFile, sha: String(x.sha) };
}
export async function saveFile(file: RecipeFile, sha: string): Promise<void> {
  await call(file.recipe.id, { method: 'PUT', body: JSON.stringify({ message: `Modifier « ${file.recipe.title} » depuis le site`, content: encode(`${JSON.stringify(file, null, 2)}\n`), sha, branch: 'main' }) });
}
