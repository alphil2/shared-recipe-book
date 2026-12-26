import { useStore } from '../data/store';
import { CATEGORIES, CATEGORY_LABELS } from '../domain/recipe';
import { allTags, filterRecipes, NO_FILTERS, type Filters } from '../domain/search';
import { fold } from '../domain/text';
import { Icon } from '../ui/Icon';
import { RecipeCard } from '../ui/kit';

export function Library({ favorites, filters: f, setFilters }: { favorites?: boolean; filters: Filters; setFilters: (f: Filters) => void }) {
  const store = useStore();
  const all = favorites ? store.recipes.filter((r) => store.favorites.has(r.id)) : store.recipes;
  const list = filterRecipes(all, f);
  const known = allTags(all);
  // Un tag choisi reste visible même si plus aucune recette ne le porte.
  const tags = [...known, ...f.tags.filter((t) => !known.some((k) => fold(k) === fold(t)))];
  const active = !!(f.query.trim() || f.category || f.tags.length);
  const toggle = (t: string) => setFilters({ ...f, tags: f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t] });

  return (
    <main className="wrap library">
      <header className="masthead"><h1>{favorites ? 'Nos favoris' : 'Notre livre de recettes'}</h1></header>
      {(all.length > 0 || active) && <>
        <div className="search" role="search">
          <Icon name="search" size={21} />
          <input id="recherche" type="search" enterKeyHint="search" autoComplete="off" aria-label="Rechercher une recette" placeholder="Titre, ingrédient ou tag" value={f.query} onChange={(e) => setFilters({ ...f, query: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
          {f.query && <button aria-label="Effacer la recherche" onClick={() => setFilters({ ...f, query: '' })}><Icon name="close" size={19} /></button>}
        </div>
        <div className="pills" role="group" aria-label="Catégories">
          <button aria-pressed={!f.category} onClick={() => setFilters({ ...f, category: null })}>Toutes</button>
          {CATEGORIES.map((c) => <button key={c} aria-pressed={f.category === c} onClick={() => setFilters({ ...f, category: f.category === c ? null : c })}>{CATEGORY_LABELS[c]}</button>)}
        </div>
        {tags.length > 0 && <div className="pills small" role="group" aria-label="Tags">{tags.map((t) => <button key={t} aria-pressed={f.tags.includes(t)} onClick={() => toggle(t)}>{t}</button>)}</div>}
        <div className="count"><p role="status">{list.length === 0 ? 'Aucune recette' : list.length === 1 ? '1 recette' : `${list.length} recettes`}</p>{active && <button className="link" onClick={() => setFilters(NO_FILTERS)}>Tout afficher</button>}</div>
      </>}
      {list.length > 0 ? <div className="grid">{list.map((r) => <RecipeCard key={r.id} r={r} />)}</div>
        : <div className="empty">{active ? <><h2>Rien ne correspond</h2><p>Essayez un autre mot ou retirez un filtre.</p></>
          : favorites ? <><h2>Pas encore de favori</h2><p>Touchez le cœur d’une recette pour la retrouver ici.</p></>
          : <><h2>Votre livre est vide</h2><p>Ajoutez une première recette pour commencer.</p></>}</div>}
      <a className="add" href="#ajouter" aria-label="Ajouter une recette"><Icon name="plus" size={27} /><span>Ajouter</span></a>
    </main>
  );
}
