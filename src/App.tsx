import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useBook } from './data/store';
import { chosenRecipes, NO_MEAL, type MealChoice } from './domain/meal';
import { NO_FILTERS, type Filters } from './domain/search';
import { Library } from './screens/Library';
import { MealBuilder } from './screens/MealBuilder';
import { MealCook } from './screens/MealCook';
import { RecipeDetail } from './screens/RecipeDetail';
import { RecipeEdit } from './screens/RecipeEdit';
import { Icon, type IconName } from './ui/Icon';

const TABS: { to: string; label: string; icon: IconName }[] = [
  { to: 'bibliotheque', label: 'Bibliothèque', icon: 'book' }, { to: 'repas', label: 'Fais ton repas', icon: 'plate' }, { to: 'favoris', label: 'Favoris', icon: 'heart' },
];
const useHash = () => useSyncExternalStore((l) => { addEventListener('hashchange', l); return () => removeEventListener('hashchange', l); }, () => location.hash.slice(1));

export function App() {
  const { recipes, meals, fullMeals } = useBook();
  const [page = '', rawId] = (useHash() || 'bibliotheque').split('/');
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [favFilters, setFavFilters] = useState<Filters>(NO_FILTERS);
  const [meal, setMeal] = useState<MealChoice>(NO_MEAL);
  /** Les rangs des ingrédients ont pu changer : la mise en place de cette recette est à recocher. */
  const uncheck = (id: string) => setPrepped((p) => new Set([...p].filter((k) => !k.startsWith(`${id}/`))));
  /** Fin du chrono du repas, gardée ici pour survivre à un détour par une fiche. */
  const [endAt, setEndAt] = useState<number | null>(null);
  const [prepped, setPrepped] = useState<ReadonlySet<string>>(new Set());
  const cooking = chosenRecipes(meals, fullMeals, meal);
  const scroll = useRef<Record<string, number>>({});
  const route = `${page}/${rawId ?? ''}`;
  let id = rawId; try { id = rawId && decodeURIComponent(rawId); } catch { /* lien abîmé : recette introuvable */ }
  const recipe = id ? recipes.find((r) => r.id === id) : undefined;

  // Retrouver sa place dans une liste au retour d'une fiche ; commencer en haut ailleurs.
  useLayoutEffect(() => { scrollTo(0, page === 'bibliotheque' || page === 'favoris' || page === 'repas' ? scroll.current[route] ?? 0 : 0); }, [route]);
  useEffect(() => { const at = location.hash; const f = () => { if (location.hash === at) scroll.current[route] = scrollY; }; addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, [route]);
  useEffect(() => { document.title = ((page === 'recette' || page === 'modifier') && recipe?.title) || 'Livre de recettes'; }, [page, recipe?.title]);

  const screen = () => {
    if (page === 'bibliotheque') return <Library filters={filters} setFilters={setFilters} />;
    if (page === 'favoris') return <Library favorites filters={favFilters} setFilters={setFavFilters} />;
    if (page === 'repas' && rawId === 'cuisine' && cooking.length) return <MealCook list={cooking} endAt={endAt} setEndAt={setEndAt} prepped={prepped} setPrepped={setPrepped} />;
    if (page === 'repas' && (!rawId || rawId === 'cuisine')) return <MealBuilder choice={meal} setChoice={(c) => { setMeal(c); setEndAt(null); setPrepped(new Set()); }} />;
    if (page === 'recette' && recipe) return <RecipeDetail r={recipe} />;
    if (page === 'modifier' && recipe) return <RecipeEdit key={recipe.id} r={recipe} onSaved={() => uncheck(recipe.id)} />;
    return <main className="wrap plain"><h1>Recette introuvable</h1><p>Elle a peut-être été retirée du livre.</p><a className="btn" href="#bibliotheque">Retour à la bibliothèque</a></main>;
  };
  return (
    <>
      {screen()}
      <nav className="tabs" aria-label="Navigation principale">{TABS.map((t) => <a key={t.to} href={`#${t.to}`} aria-current={page === t.to || ((page === 'recette' || page === 'modifier') && t.to === 'bibliotheque') ? 'page' : undefined}><span><Icon name={t.icon} /></span>{t.label}</a>)}</nav>
    </>
  );
}
