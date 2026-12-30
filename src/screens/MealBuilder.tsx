import { meals } from '../data/store';
import { NO_MEAL, toggleSide, type MealChoice } from '../domain/meal';
import type { StoredRecipe } from '../domain/recipe';
import { RecipeCard } from '../ui/kit';

function Choices({ label, list, on, pick }: { label: string; list: StoredRecipe[]; on: (id: string) => boolean; pick: (id: string) => void }) {
  return <div className="choices" role="group" aria-label={label}>{list.map((r) => <button key={r.id} aria-pressed={on(r.id)} onClick={() => pick(r.id)}>{r.title}</button>)}</div>;
}

export function MealBuilder({ choice: c, setChoice }: { choice: MealChoice; setChoice: (c: MealChoice) => void }) {
  const opt = meals.find((m) => m.protein.id === c.protein);
  const chosen = opt ? [opt.protein, ...opt.sauces.filter((r) => r.id === c.sauce), ...opt.sides.filter((r) => c.sides.includes(r.id))] : [];
  return (
    <main className="wrap meal">
      <header className="masthead"><h1>Fais ton repas</h1><p className="muted">Une protéine, une sauce, deux accompagnements.</p></header>
      {meals.length === 0 ? <div className="empty"><h2>Pas encore de repas à composer</h2><p>Les premières idées arrivent bientôt.</p></div> : <>
        <section><h2>1. Ta protéine</h2>
          <Choices label="Protéine" list={meals.map((m) => m.protein)} on={(id) => id === c.protein} pick={(id) => setChoice(id === c.protein ? NO_MEAL : { ...NO_MEAL, protein: id })} />
        </section>
        {opt && opt.sauces.length > 0 && <section><h2>2. Ta sauce</h2>
          <Choices label="Sauce" list={opt.sauces} on={(id) => id === c.sauce} pick={(id) => setChoice({ ...c, sauce: id === c.sauce ? null : id })} />
        </section>}
        {opt && opt.sides.length > 0 && <section><h2>3. Tes accompagnements</h2><p className="muted">Deux au maximum.</p>
          <Choices label="Accompagnements" list={opt.sides} on={(id) => c.sides.includes(id)} pick={(id) => setChoice({ ...c, sides: toggleSide(c.sides, id) })} />
        </section>}
        {opt && <section aria-labelledby="h-repas"><h2 id="h-repas">Ton repas</h2><div className="grid">{chosen.map((r) => <RecipeCard key={r.id} r={r} />)}</div></section>}
      </>}
    </main>
  );
}
