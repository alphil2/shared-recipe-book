import { useEffect, useState } from 'react';
import { loadFile, NEW_KEY_URL, SaveError, saveFile, setKey, useKey } from '../data/github';
import { keepEdit } from '../data/store';
import { applyDraft, newIngredient, newStep, toDraft, toFile, type Draft, type RecipeFile } from '../domain/edit';
import type { StoredRecipe } from '../domain/recipe';
import { Icon } from '../ui/Icon';

const UNITS = ['g', 'kg', 'ml', 'l', 'unité', 'tasse', 'c. à soupe', 'c. à thé', 'tranche', 'boîte', 'gousse', 'branche', 'pincée'];
/** Saisie en cours, gardée si on quitte l'écran par erreur. */
const drafts = new Map<string, Open>();
interface Open { file: RecipeFile; sha: string; draft: Draft }

function KeyForm() {
  const [v, set] = useState('');
  return (
    <form className="key" onSubmit={(e) => { e.preventDefault(); if (v.trim()) setKey(v.trim()); }}>
      <p>Seuls les auteurs du livre peuvent modifier une recette. Il faut une clé GitHub, à coller une seule fois sur cet appareil.</p>
      <label>Clé GitHub<input type="password" autoComplete="off" autoCapitalize="none" spellCheck={false} value={v} onChange={(e) => set(e.target.value)} /></label>
      <button className="btn main" disabled={!v.trim()}>Garder la clé</button>
      <p className="muted">La clé reste sur cet appareil. Le propriétaire du dépôt peut <a href={NEW_KEY_URL} target="_blank" rel="noreferrer">créer une clé</a> : choisir seulement le dépôt shared-recipe-book.</p>
    </form>
  );
}

export function RecipeEdit({ r, onSaved }: { r: StoredRecipe; onSaved: () => void }) {
  const key = useKey();
  const [open, setOpen] = useState<Open | undefined>(() => drafts.get(r.id));
  const [errors, setErrors] = useState<string[]>([]);
  const [failure, setFailure] = useState<SaveError | null>(null);
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!key || open) return;
    let gone = false;
    loadFile(r.id).then(({ file, sha }) => { if (!gone) setOpen({ file, sha, draft: toDraft(file.recipe) }); }, (e: unknown) => { if (!gone) setFailure(e instanceof SaveError ? e : new SaveError('Recette illisible sur GitHub.')); });
    return () => { gone = true; };
  }, [key, open, r.id, attempt]);

  const leave = () => { if (history.length > 1) history.back(); else location.hash = `recette/${encodeURIComponent(r.id)}`; };
  const change = (part: Partial<Draft>) => { if (!open) return; const next = { ...open, draft: { ...open.draft, ...part } }; drafts.set(r.id, next); setOpen(next); };
  const reload = () => { drafts.delete(r.id); setOpen(undefined); setErrors([]); setFailure(null); setAttempt((n) => n + 1); };
  const save = async () => {
    if (!open || saving) return;
    const res = applyDraft(open.file.recipe, open.draft);
    setErrors(res.errors); setFailure(null);
    if (res.errors.length) return;
    if (!res.changed) { drafts.delete(r.id); leave(); return; }
    setSaving(true);
    try {
      await saveFile(toFile(open.file, res.recipe), open.sha);
      drafts.delete(r.id); keepEdit(res.recipe); onSaved(); leave();
    } catch (e) { setFailure(e instanceof SaveError ? e : new SaveError('L’enregistrement a échoué. Réessayez.')); setSaving(false); }
  };

  const problem = failure && <div className="problem" role="alert"><p>{failure.message}</p>
    {failure.kind === 'key' ? <button className="link" onClick={() => { setKey(null); setFailure(null); }}>Changer la clé</button>
      : failure.kind === 'conflict' ? <button className="link" onClick={reload}>Reprendre la version actuelle (efface ma saisie)</button>
      : !open && <button className="link" onClick={reload}>Réessayer</button>}</div>;
  const d = open?.draft;
  return (
    <main className="wrap edit">
      <header className="masthead"><button className="link" onClick={leave}><Icon name="back" size={20} />Retour</button><h1>Modifier</h1><p className="muted">{r.title}</p></header>
      {!key ? <KeyForm /> : !d ? problem || <p className="muted" role="status">Ouverture de la recette…</p> : <form noValidate onSubmit={(e) => { e.preventDefault(); void save(); }}>
        <fieldset className="trio"><legend className="hide">Portions et temps</legend>
          <label>Portions<input inputMode="decimal" value={d.servings} onChange={(e) => change({ servings: e.target.value })} /></label>
          <label>Préparation (min)<input inputMode="numeric" value={d.prep} onChange={(e) => change({ prep: e.target.value })} /></label>
          <label>Cuisson (min)<input inputMode="numeric" value={d.cook} onChange={(e) => change({ cook: e.target.value })} /></label>
        </fieldset>

        <h2>Ingrédients</h2>
        <datalist id="unites">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
        {d.ingredients.map((i, k) => {
          const set = (part: Partial<typeof i>) => change({ ingredients: d.ingredients.map((x, j) => (j === k ? { ...x, ...part } : x)) });
          return <fieldset key={k} className="row"><legend className="hide">Ingrédient {k + 1}</legend>
            {i.from.section && i.from.section !== d.ingredients[k - 1]?.from.section && <p className="cat">{i.from.section}</p>}
            <label className="name">Nom<input value={i.name} onChange={(e) => set({ name: e.target.value })} /></label>
            <label>Quantité<input value={i.quantity} autoComplete="off" onChange={(e) => set({ quantity: e.target.value })} /></label>
            <label>Unité<input value={i.unit} list="unites" autoCapitalize="none" autoComplete="off" onChange={(e) => set({ unit: e.target.value })} /></label>
            <label className="name">Précision<input value={i.note} onChange={(e) => set({ note: e.target.value })} /></label>
            <button type="button" className="link" aria-label={`Retirer ${i.name || `l’ingrédient ${k + 1}`}`} onClick={() => change({ ingredients: d.ingredients.filter((_, j) => j !== k) })}>Retirer</button>
          </fieldset>;
        })}
        <button type="button" className="btn" onClick={() => change({ ingredients: [...d.ingredients, newIngredient(d.ingredients)] })}>Ajouter un ingrédient</button>

        <h2>Étapes</h2>
        {d.steps.map((s, k) => {
          const set = (part: Partial<typeof s>) => change({ steps: d.steps.map((x, j) => (j === k ? { ...x, ...part } : x)) });
          return <fieldset key={k} className="row"><legend className="hide">Étape {k + 1}</legend>
            {s.from.section && s.from.section !== d.steps[k - 1]?.from.section && <p className="cat">{s.from.section}</p>}
            <label className="name">Étape {k + 1}<textarea rows={4} value={s.text} onChange={(e) => set({ text: e.target.value })} /></label>
            <label>Durée (min)<input inputMode="numeric" value={s.minutes} onChange={(e) => set({ minutes: e.target.value })} /></label>
            <button type="button" className="link" aria-label={`Retirer l’étape ${k + 1}`} onClick={() => change({ steps: d.steps.filter((_, j) => j !== k) })}>Retirer</button>
          </fieldset>;
        })}
        <button type="button" className="btn" onClick={() => change({ steps: [...d.steps, newStep(d.steps)] })}>Ajouter une étape</button>

        <h2>Notes</h2>
        <label className="notes"><span className="hide">Notes</span><textarea rows={4} value={d.notes} onChange={(e) => change({ notes: e.target.value })} /></label>

        {open.file.recipe.nutrition && <p className="muted">Les valeurs nutritives ne sont pas recalculées.</p>}
        <p className="muted">Tout ce qui est écrit ici est public.</p>
        {errors.length > 0 && <div className="problem" role="alert"><ul>{errors.map((e) => <li key={e}>{e}</li>)}</ul></div>}
        {problem}
        <div className="save"><button className="btn main" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</button><button type="button" className="link" onClick={() => { drafts.delete(r.id); leave(); }}>Annuler</button></div>
        <button type="button" className="link forget" onClick={() => setKey(null)}>Oublier la clé sur cet appareil</button>
      </form>}
    </main>
  );
}
