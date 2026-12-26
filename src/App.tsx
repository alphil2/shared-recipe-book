import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useStore } from './data/store';
import { NO_FILTERS, type Filters } from './domain/search';
import { Library } from './screens/Library';
import { ImportScreen, NotFound, Settings } from './screens/Other';
import { RecipeDetail } from './screens/RecipeDetail';
import { RecipeForm } from './screens/RecipeForm';
import { Icon, type IconName } from './ui/Icon';
import { ToastHost } from './ui/kit';

const TABS: { to: string; label: string; icon: IconName }[] = [
  { to: 'bibliotheque', label: 'Bibliothèque', icon: 'book' }, { to: 'favoris', label: 'Favoris', icon: 'heart' },
  { to: 'importer', label: 'Importer', icon: 'tray' }, { to: 'reglages', label: 'Réglages', icon: 'sliders' },
];
const useHash = () => useSyncExternalStore((l) => { addEventListener('hashchange', l); return () => removeEventListener('hashchange', l); }, () => location.hash.slice(1));

export function App() {
  const { ready, recipes } = useStore();
  const [page = '', rawId] = (useHash() || 'bibliotheque').split('/');
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [favFilters, setFavFilters] = useState<Filters>(NO_FILTERS);
  const scroll = useRef<Record<string, number>>({});
  const route = `${page}/${rawId ?? ''}`;
  let id = rawId; try { id = rawId && decodeURIComponent(rawId); } catch { /* lien abîmé : recette introuvable */ }
  const recipe = id ? recipes.find((r) => r.id === id) : undefined;

  // Retrouver sa place dans une liste au retour d'une fiche ; commencer en haut ailleurs.
  useLayoutEffect(() => { if (ready) scrollTo(0, page === 'bibliotheque' || page === 'favoris' ? scroll.current[route] ?? 0 : 0); }, [route, ready]);
  useEffect(() => { const at = location.hash; const f = () => { if (location.hash === at) scroll.current[route] = scrollY; }; addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, [route]);
  useEffect(() => { document.title = (page === 'recette' && recipe?.title) || 'Livre de recettes'; }, [page, recipe?.title]);

  const form = page === 'ajouter' || page === 'modifier';
  const screen = () => {
    if (!ready) return <main className="wrap" aria-busy="true" />;
    if (page === 'bibliotheque') return <Library filters={filters} setFilters={setFilters} />;
    if (page === 'favoris') return <Library favorites filters={favFilters} setFilters={setFavFilters} />;
    if (page === 'importer') return <ImportScreen />;
    if (page === 'reglages') return <Settings />;
    if (page === 'ajouter') return <RecipeForm key="new" />;
    if (page === 'recette' && recipe) return <RecipeDetail r={recipe} />;
    if (page === 'modifier' && recipe) return <RecipeForm key={recipe.id} base={recipe} />;
    return <NotFound />;
  };
  return (
    <>
      {screen()}
      {!form && <nav className="tabs" aria-label="Navigation principale">{TABS.map((t) => <a key={t.to} href={`#${t.to}`} aria-current={page === t.to || (page === 'recette' && t.to === 'bibliotheque') ? 'page' : undefined}><span><Icon name={t.icon} /></span>{t.label}</a>)}</nav>}
      <ToastHost />
    </>
  );
}
