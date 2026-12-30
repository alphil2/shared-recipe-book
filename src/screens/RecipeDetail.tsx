import { useKey } from '../data/github';
import { useBook } from '../data/store';
import { CATEGORY_LABELS, groupBySection, type SourceType, type StoredRecipe } from '../domain/recipe';
import { formatMinutes, formatNumber, formatQuantity } from '../domain/text';
import { CategoryArt, Icon } from '../ui/Icon';
import { FavButton } from '../ui/kit';

const SOURCE_LABELS: Record<SourceType, string> = { cookbook: 'Livre de recettes', handwritten: 'Recette manuscrite', personal: 'Recette personnelle', website: 'Site web', hybrid2027: 'HYBRID 2027', other: 'Autre' };
const VALUE_SOURCE = { product_label: 'étiquette', ai_estimate: 'estimation par IA', recipe_calculated: 'calcul de la recette', manual: 'saisie manuelle', external: 'source externe', unknown: 'provenance inconnue' };
const back = () => { if (history.length > 1) history.back(); else location.hash = 'bibliotheque'; };

export function RecipeDetail({ r }: { r: StoredRecipe }) {
  const author = useKey() !== null, pending = useBook().pending.has(r.id), edit = `#modifier/${encodeURIComponent(r.id)}`;
  const facts: [string, string][] = [];
  if (r.prepMinutes != null) facts.push(['Préparation', formatMinutes(r.prepMinutes)]);
  if (r.cookMinutes != null) facts.push(['Cuisson', r.cookMinutes === 0 ? 'Aucune' : formatMinutes(r.cookMinutes)]);
  if (r.servings != null) facts.push(['Portions', formatNumber(r.servings)]);
  if (r.yield) facts.push(['Donne', `${formatNumber(r.yield.quantity)} ${r.yield.unit}`]);
  const steps = groupBySection(r.steps);
  let n = 0;
  const src = r.source, n9 = r.nutrition;
  const values = n9 ? ([['Énergie', n9.kcal, 'kcal'], ['Protéines', n9.proteinG, 'g'], ['Glucides', n9.carbsG, 'g'], ['Lipides', n9.fatG, 'g'], ['Fibres', n9.fiberG, 'g']] as const).filter(([, v]) => v != null) : [];
  return (
    <main className={`detail ${r.photo ? 'with-photo' : ''}`}>
      <div className="hero">{r.photo ? <img src={r.photo} alt={r.title} /> : <CategoryArt category={r.category} />}
        <div className="bar"><button className="round" aria-label="Retour" onClick={back}><Icon name="back" /></button><span /><FavButton id={r.id} title={r.title} /></div>
      </div>
      <div className="sheet">
        {r.category && <p className="cat">{CATEGORY_LABELS[r.category]}</p>}
        <h1>{r.title}</h1>
        {r.description && <p className="lead">{r.description}</p>}
        {facts.length > 0 && <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {author && <a className="btn edit-go" href={edit}>Modifier</a>}
        {pending && <p className="muted sent" role="status">Modification enregistrée. La famille la verra dans quelques minutes.</p>}
        <div className="cols">
          <section className="ingredients" aria-labelledby="h-ing"><h2 id="h-ing">Ingrédients</h2>
            {groupBySection(r.ingredients).map((g, k) => <div key={k}>{g.section && <h3>{g.section}</h3>}<ul>{g.items.map((i, j) => { const q = formatQuantity(i); return <li key={j}>{q && <b>{q} </b>}{i.name}{i.note && <span>, {i.note}</span>}</li>; })}</ul></div>)}
          </section>
          <section className="steps" aria-labelledby="h-prep"><h2 id="h-prep">Préparation</h2>
            {steps.length === 0 && <p className="muted">Étapes non précisées.</p>}
            {steps.map((g, k) => { const start = n + 1; n += g.items.length; return <div key={k}>{g.section && <h3>{g.section}</h3>}<ol start={start}>{g.items.map((s, j) => <li key={j}><b aria-hidden="true">{start + j}</b><p>{s.text}</p></li>)}</ol></div>; })}
          </section>
        </div>
        {(r.notes || !!r.variants?.length || r.storage) && <section className="extra">
          {r.notes && <><h2>Notes</h2><p className="pre">{r.notes}</p></>}
          {!!r.variants?.length && <><h2>Variantes</h2>{r.variants.map((v) => <p key={v}>{v}</p>)}</>}
          {r.storage && <><h2>Conservation</h2><p className="pre">{r.storage}</p></>}
        </section>}
        {r.tags.length > 0 && <ul className="tags big" aria-label="Tags">{r.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
        {values.length > 0 && <details className="nutri"><summary>Valeurs nutritionnelles, par portion</summary><dl>{values.map(([k, v, u]) => <div key={k}><dt>{k}</dt><dd>{String(v).replace('.', ',')} {u}</dd></div>)}</dl><p className="muted">Provenance : {VALUE_SOURCE[n9!.source]}{n9!.precision && n9!.precision !== 'exact' ? ', valeurs approximatives' : ''}.</p></details>}
        {src && <p className="origin">{[src.name || (src.type && SOURCE_LABELS[src.type]), src.author, src.page && `page ${src.page}`].filter(Boolean).join(', ')}{src.url && /^https?:\/\//.test(src.url) && <> <a href={src.url} target="_blank" rel="noreferrer">Voir la page d’origine</a></>}</p>}
        {!author && <a className="link edit-go" href={edit}>Modifier (auteurs du livre)</a>}
      </div>
    </main>
  );
}
