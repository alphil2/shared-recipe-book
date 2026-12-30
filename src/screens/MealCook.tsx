import { useEffect, useState } from 'react';
import { useKey } from '../data/github';
import { formatClock, mealTimeline } from '../domain/meal';
import type { StoredRecipe } from '../domain/recipe';
import { formatQuantity } from '../domain/text';
import { Icon } from '../ui/Icon';

function useNow(on: boolean) {
  const [now, set] = useState(Date.now);
  useEffect(() => { if (!on) return; set(Date.now()); const i = setInterval(() => set(Date.now()), 500); return () => clearInterval(i); }, [on]);
  return now;
}
/** Garde l'écran allumé pendant le chrono, si l'appareil le permet. */
function useAwake(on: boolean) {
  useEffect(() => {
    if (!on || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | undefined, gone = false;
    navigator.wakeLock.request('screen').then((l) => { if (gone) void l.release(); else lock = l; }, () => { /* refusé : l'écran suit son réglage habituel */ });
    return () => { gone = true; void lock?.release(); };
  }, [on]);
}

const NONE: ReadonlySet<string> = new Set();

export function MealCook({ list, endAt, setEndAt, prepped = NONE, setPrepped }: { list: StoredRecipe[]; endAt: number | null; setEndAt: (t: number | null) => void; /** Ingrédients déjà prêts, « recette/rang ». */ prepped?: ReadonlySet<string>; setPrepped: (s: ReadonlySet<string>) => void }) {
  const author = useKey() !== null;
  const t = mealTimeline(list);
  const timed = t.items.length > 0;
  const [view, setView] = useState<'chrono' | 'recettes'>(timed ? 'chrono' : 'recettes');
  const [prep, setPrep] = useState(false);
  const count = list.reduce((n, r) => n + r.ingredients.length, 0);
  const ready = list.reduce((n, r) => n + r.ingredients.filter((_, j) => prepped.has(`${r.id}/${j}`)).length, 0);
  const check = (key: string) => { const next = new Set(prepped); if (!next.delete(key)) next.add(key); setPrepped(next); };
  const running = endAt !== null;
  const now = useNow(running);
  useAwake(running);
  const left = running ? Math.max(0, Math.round((endAt - now) / 1000)) : t.total * 60;
  const started = running ? t.items.filter((i) => i.at * 60 >= left) : [];
  const current = started.length ? started[started.length - 1].at : null;
  const next = running ? t.items.find((i) => i.at * 60 < left) : undefined;

  return (
    <main className="wrap cook">
      <header className="masthead"><a className="link" href="#repas"><Icon name="back" size={20} />Changer le repas</a><h1>Cuisiner ce repas</h1></header>
      <section aria-labelledby="h-ing">
        <div className="pills" role="group" aria-label="Ingrédients ou mise en place">
          <button aria-pressed={!prep} onClick={() => setPrep(false)}>Ingrédients</button>
          <button aria-pressed={prep} onClick={() => setPrep(true)}>Chef prep</button>
        </div>
        <div className={`ingredients ${prep ? 'prep' : ''}`}><h2 id="h-ing">{prep ? 'Chef prep' : 'Ingrédients'}</h2>
          {prep && <p className="muted">Comme les grands chefs : coupe, mesure et mets tout en petits bols avant de partir le chrono. Coche à mesure.</p>}
          {list.map((r) => <div key={r.id}><h3>{r.title}</h3><ul>{r.ingredients.map((i, j) => {
            const q = formatQuantity(i), key = `${r.id}/${j}`, line = <>{q && <b>{q} </b>}{i.name}{i.note && <span>, {i.note}</span>}</>;
            return <li key={j}>{prep ? <label><input type="checkbox" checked={prepped.has(key)} onChange={() => check(key)} /><span>{line}</span></label> : line}</li>;
          })}</ul>{author && <a className="link" href={`#modifier/${encodeURIComponent(r.id)}`} aria-label={`Modifier : ${r.title}`}>Modifier</a>}</div>)}
          {prep && <p className="count" role="status">{ready === count ? 'Tout est prêt. Il ne reste qu’à cuisiner !' : `${ready} sur ${count} prêts`}</p>}
        </div>
      </section>
      <section aria-labelledby="h-prep"><h2 id="h-prep">Préparation</h2>
        {timed && <div className="pills" role="group" aria-label="Présentation">
          <button aria-pressed={view === 'chrono'} onClick={() => setView('chrono')}>Un seul chrono</button>
          <button aria-pressed={view === 'recettes'} onClick={() => setView('recettes')}>Par recette</button>
        </div>}
        {view === 'chrono' && timed ? <>
          <div className="chrono">
            <div><p className="clock" role="timer" aria-label="Temps restant">{formatClock(left)}</p>
              <p className="muted" role="status">{!running ? 'Prépare tes ingrédients, puis pars le chrono.' : left === 0 ? 'C’est prêt, on sert !' : next ? `Prochaine étape dans ${formatClock(left - next.at * 60)}` : `On sert dans ${formatClock(left)}`}</p></div>
            <button className="btn" onClick={() => setEndAt(running ? null : Date.now() + t.total * 60_000)}>{running ? 'Arrêter' : 'Partir le chrono'}</button>
          </div>
          <ol className="timeline">
            {t.items.map((i, k) => <li key={k} className={running && i.at * 60 >= left && i.at !== current ? 'done' : undefined} aria-current={running && left > 0 && i.at === current ? 'step' : undefined}><b>{i.at} min</b><div><p className="cat">{i.recipe.title}</p><p>{i.text}</p></div></li>)}
            <li aria-current={running && left === 0 ? 'step' : undefined}><b>0 min</b><div><p>On sert !</p></div></li>
          </ol>
          {t.untimed.length > 0 && <p className="untimed">Sans durée connue, à placer toi-même : {t.untimed.map((r, k) => <span key={r.id}>{k > 0 && ', '}<a href={`#recette/${encodeURIComponent(r.id)}`}>{r.title}</a></span>)}.</p>}
        </> : <div className="steps">{list.map((r) => <div key={r.id}><h3>{r.title}</h3>
          {r.steps.length === 0 ? <p className="muted">Étapes non précisées.</p> : <ol>{r.steps.map((s, j) => <li key={j}><b aria-hidden="true">{j + 1}</b><p>{s.text}</p></li>)}</ol>}</div>)}</div>}
      </section>
    </main>
  );
}
