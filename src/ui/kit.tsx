import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { toggleFavorite, useStore } from '../data/store';
import { CATEGORY_LABELS, type StoredRecipe } from '../domain/recipe';
import { formatMinutes } from '../domain/text';
import { CategoryArt, Icon } from './Icon';

/* Messages brefs, avec action facultative (« Annuler »). */
interface Toast { text: string; action?: { label: string; run: () => void } }
let current: Toast | null = null, timer = 0;
const subs = new Set<() => void>();
const show = (t: Toast | null) => { current = t; subs.forEach((s) => s()); };
export function toast(text: string, action?: Toast['action']) { clearTimeout(timer); show({ text, action }); timer = window.setTimeout(() => show(null), action ? 8000 : 3500); }
export const report = (e: unknown) => toast(e instanceof Error && e.message ? `Rien n’a été enregistré : ${e.message}` : 'Rien n’a été enregistré. Réessayez.');
export function ToastHost() {
  const t = useSyncExternalStore((l) => { subs.add(l); return () => subs.delete(l); }, () => current);
  return <div className="toast-zone" role="status">{t && <div className="toast"><span>{t.text}</span>{t.action && <button onClick={() => { show(null); t.action!.run(); }}>{t.action.label}</button>}</div>}</div>;
}

export function Confirm({ title, children, ok, onOk, onClose }: { title: string; children?: ReactNode; ok: string; onOk: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="dlg">
      <h2 id="dlg">{title}</h2>{children && <p>{children}</p>}
      <div className="row"><button className="btn" autoFocus onClick={onClose}>Annuler</button><button className="btn danger" onClick={() => { onClose(); onOk(); }}>{ok}</button></div>
    </dialog>
  );
}

export function FavButton({ id, title }: { id: string; title: string }) {
  const on = useStore().favorites.has(id);
  return <button className="round fav" aria-pressed={on} aria-label={`Favori : ${title}`} onClick={() => { toggleFavorite(id).catch(report); }}><Icon name="heart" size={21} fill={on} /></button>;
}

/** Temps total si les deux temps sont connus ; sinon celui qui l'est, nommé. */
export function timeLabel(r: StoredRecipe): string | null {
  const p = r.prepMinutes ?? null, c = r.cookMinutes ?? null;
  if (p !== null && c !== null) return p + c ? formatMinutes(p + c) : null;
  if (p !== null) return `Préparation ${formatMinutes(p)}`;
  return c !== null ? `Cuisson ${formatMinutes(c)}` : null;
}

export function RecipeCard({ r }: { r: StoredRecipe }) {
  const time = timeLabel(r);
  return (
    <article className="card" data-id={r.id}>
      <div className="pic">{r.photo ? <img src={r.photo} alt="" loading="lazy" /> : <CategoryArt category={r.category} />}</div>
      <div className="body">
        <p className="cat">{CATEGORY_LABELS[r.category]}</p>
        <h2><a href={`#recette/${encodeURIComponent(r.id)}`}>{r.title}</a></h2>
        {time && <p className="time"><Icon name="clock" size={15} />{time}</p>}
        {r.tags.length > 0 && <ul className="tags" aria-label="Tags">{r.tags.slice(0, 2).map((t) => <li key={t}>{t}</li>)}{r.tags.length > 2 && <li aria-label={`et ${r.tags.length - 2} de plus`}>+{r.tags.length - 2}</li>}</ul>}
      </div>
      <FavButton id={r.id} title={r.title} />
    </article>
  );
}
