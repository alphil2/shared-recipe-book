import { useState } from 'react';
import { useBook } from '../data/store';
import { chosenRecipes, NO_MEAL, toggleSide, type MealChoice } from '../domain/meal';
import type { StoredRecipe } from '../domain/recipe';
import { RecipeCard } from '../ui/kit';

function Choices({ label, list, on, pick }: { label: string; list: StoredRecipe[]; on: (id: string) => boolean; pick: (id: string) => void }) {
  return <div className="choices" role="group" aria-label={label}>{list.map((r) => <button key={r.id} aria-pressed={on(r.id)} onClick={() => pick(r.id)}>{r.title}</button>)}</div>;
}

export function MealBuilder({ choice: c, setChoice }: { choice: MealChoice; setChoice: (c: MealChoice) => void }) {
  const { meals, fullMeals } = useBook();
  const opt = meals.find((m) => m.protein.id === c.protein);
  const chosen = chosenRecipes(meals, fullMeals, c);
  const [full, setFull] = useState(c.complete !== null);
  const show = (f: boolean) => { if (f !== full) { setFull(f); setChoice(NO_MEAL); } };
  return (
    <main className="wrap meal">
      <header className="masthead"><h1>Fais ton repas</h1><p className="muted">{full ? 'Un plat qui contient déjà tout.' : 'Une protéine, une sauce, deux accompagnements.'}</p></header>
      {fullMeals.length > 0 && <div className="pills" role="group" aria-label="Sorte de repas">
        <button aria-pressed={!full} onClick={() => show(false)}>À composer</button>
        <button aria-pressed={full} onClick={() => show(true)}>Repas complet</button>
      </div>}
      {full ? <section><h2>Ton plat</h2>
        <Choices label="Repas complet" list={c.complete ? chosen : fullMeals} on={(id) => id === c.complete} pick={(id) => setChoice(id === c.complete ? NO_MEAL : { ...NO_MEAL, complete: id })} />
        {c.complete && <button className="link" onClick={() => setChoice(NO_MEAL)}>Voir tous les repas complets</button>}
      </section> : meals.length === 0 ? <div className="empty"><h2>Pas encore de repas à composer</h2><p>Les premières idées arrivent bientôt.</p></div> : <>
        <section><h2>1. Ta protéine</h2>
          <Choices label="Protéine" list={meals.map((m) => m.protein)} on={(id) => id === c.protein} pick={(id) => setChoice(id === c.protein ? NO_MEAL : { ...NO_MEAL, protein: id })} />
        </section>
        {opt && opt.sauces.length > 0 && <section><h2>2. Ta sauce</h2>
          <Choices label="Sauce" list={opt.sauces} on={(id) => id === c.sauce} pick={(id) => setChoice({ ...c, sauce: id === c.sauce ? null : id })} />
        </section>}
        {opt && opt.sides.length > 0 && <section><h2>3. Tes accompagnements</h2><p className="muted">Deux au maximum.</p>
          <Choices label="Accompagnements" list={opt.sides} on={(id) => c.sides.includes(id)} pick={(id) => setChoice({ ...c, sides: toggleSide(c.sides, id) })} />
        </section>}
      </>}
      {chosen.length > 0 && <section aria-labelledby="h-repas"><h2 id="h-repas">Ton repas</h2><div className="grid">{chosen.map((r) => <RecipeCard key={r.id} r={r} />)}</div><a className="btn cook-go" href="#repas/cuisine">Cuisiner ce repas</a></section>}
    </main>
  );
}
