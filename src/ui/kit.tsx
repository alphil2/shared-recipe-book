import { toggleFavorite, useFavorites } from '../data/store';
import { CATEGORY_LABELS, type StoredRecipe } from '../domain/recipe';
import { formatMinutes } from '../domain/text';
import { CategoryArt, Icon } from './Icon';

export function FavButton({ id, title }: { id: string; title: string }) {
  const on = useFavorites().has(id);
  return <button className="round fav" aria-pressed={on} aria-label={`Favori : ${title}`} onClick={() => toggleFavorite(id)}><Icon name="heart" size={21} fill={on} /></button>;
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
        {r.category && <p className="cat">{CATEGORY_LABELS[r.category]}</p>}
        <h2><a href={`#recette/${encodeURIComponent(r.id)}`}>{r.title}</a></h2>
        {time && <p className="time"><Icon name="clock" size={15} />{time}</p>}
        {r.tags.length > 0 && <ul className="tags" aria-label="Tags">{r.tags.slice(0, 2).map((t) => <li key={t}>{t}</li>)}{r.tags.length > 2 && <li aria-label={`et ${r.tags.length - 2} de plus`}>+{r.tags.length - 2}</li>}</ul>}
      </div>
      <FavButton id={r.id} title={r.title} />
    </article>
  );
}
