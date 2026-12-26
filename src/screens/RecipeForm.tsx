import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { preparePhoto } from '../data/photo';
import { saveRecipe, useStore } from '../data/store';
import { fromDraft, newGroup, newIngredient, newStep, toDraft, type Draft, type Errors, type Group, type Nutrient } from '../domain/draft';
import { CATEGORIES, CATEGORY_LABELS, type StoredRecipe } from '../domain/recipe';
import { addTag, allTags } from '../domain/search';
import { Icon } from '../ui/Icon';
import { Confirm, report, toast } from '../ui/kit';
import { SOURCE_LABELS } from './RecipeDetail';

const UNITS = ['g', 'kg', 'ml', 'l', 'oz', 'lb', 'unité', 'tasse', 'c. à soupe', 'c. à thé', 'tranche', 'sachet', 'boîte', 'bouteille', 'canette', 'pot', 'poignée', 'pincée', 'gousse', 'branche'];
const NUTRIENTS: [Nutrient, string][] = [['kcal', 'Énergie (kcal)'], ['proteinG', 'Protéines (g)'], ['carbsG', 'Glucides (g)'], ['fatG', 'Lipides (g)'], ['fiberG', 'Fibres (g)']];
/** Saisies non enregistrées : un retour accidentel ne fait rien perdre tant que l'application reste ouverte. */
const unsaved = new Map<string, Draft>();

function Field({ label, id, error, children, ...p }: { label: string; id: string; error?: string; children?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return <div className="field"><label htmlFor={id}>{label}</label>{children ?? <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} autoComplete="off" {...p} />}{error && <p className="err" id={`${id}-e`}>{error}</p>}</div>;
}

export function RecipeForm({ base }: { base?: StoredRecipe }) {
  const slot = base?.id ?? '';
  const { recipes } = useStore();
  const [d, setD] = useState<Draft>(() => unsaved.get(slot) ?? toDraft(base));
  const [dirty, setDirty] = useState(() => unsaved.has(slot));
  const [resumed] = useState(dirty);
  const [errors, setErrors] = useState<Errors>({});
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tag, setTag] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const focus = useRef<string | null>(null);
  const known = allTags(recipes);

  const change = (p: Partial<Draft>) => { const next = { ...d, ...p }; setD(next); setDirty(true); unsaved.set(slot, next); };
  useEffect(() => { if (focus.current) { document.getElementById(focus.current)?.focus(); focus.current = null; } });
  useEffect(() => { if (!dirty) return; const f = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, [dirty]);

  const leave = () => { unsaved.delete(slot); if (history.length > 1) history.back(); else location.hash = 'bibliotheque'; };
  const pushTag = () => { if (tag.trim()) { change({ tags: addTag(d.tags, tag, known) }); setTag(''); } };
  const submit = async () => {
    const full = tag.trim() ? { ...d, tags: addTag(d.tags, tag, known) } : d;
    const { errors: e, content } = fromDraft(full, base);
    setErrors(e);
    if (!content) {
      requestAnimationFrame(() => {
        form.current?.querySelectorAll('details').forEach((x) => { if (x.querySelector('.err')) x.open = true; });
        const el = form.current?.querySelector<HTMLElement>('.err');
        el?.scrollIntoView({ block: 'center' });
        el?.closest('.field, fieldset, .item')?.querySelector<HTMLElement>('input, textarea, button')?.focus({ preventScroll: true });
      });
      return;
    }
    setBusy(true);
    const at = location.hash;
    try {
      const saved = await saveRecipe(content, base?.id);
      unsaved.delete(slot);
      toast(base ? 'Recette modifiée.' : 'Recette ajoutée au livre.');
      if (location.hash !== at) return; // la personne est déjà partie ailleurs
      // Revenir à la fiche sans laisser le formulaire dans l'historique.
      if (base && history.length > 1) history.back(); else location.replace(`#recette/${encodeURIComponent(saved.id)}`);
    } catch (x) { report(x); setBusy(false); }
  };

  /* Groupes : sections d'ingrédients ou d'étapes. */
  type Kind = 'ingredients' | 'steps';
  const setGroups = (k: Kind, g: Group<any>[]) => change({ [k]: g } as Partial<Draft>);
  const patchItem = (k: Kind, gi: number, ii: number, p: object) => setGroups(k, (d[k] as Group<any>[]).map((g, a) => (a !== gi ? g : { ...g, items: g.items.map((x: object, b: number) => (b === ii ? { ...x, ...p } : x)) })));
  const removeItem = (k: Kind, gi: number, ii: number) => {
    const g = (d[k] as Group<any>[]).map((x, a) => (a === gi ? { ...x, items: x.items.filter((_: unknown, b: number) => b !== ii) } : x)).filter((x) => x.items.length);
    setGroups(k, g.length ? g : [newGroup<any>([k === 'steps' ? newStep() : newIngredient()])]);
  };
  const moveUp = (k: Kind, gi: number, ii: number) => setGroups(k, (d[k] as Group<any>[]).map((g, a) => { if (a !== gi) return g; const items = [...g.items]; [items[ii - 1], items[ii]] = [items[ii], items[ii - 1]]; return { ...g, items }; }));
  const addItem = (k: Kind, gi: number) => { const it = k === 'steps' ? newStep() : newIngredient(); focus.current = it.key; setGroups(k, (d[k] as Group<any>[]).map((g, a) => (a === gi ? { ...g, items: [...g.items, it] } : g))); };
  const addSection = (k: Kind) => { const g = newGroup<any>([k === 'steps' ? newStep() : newIngredient()]); focus.current = `s-${g.key}`; setGroups(k, [...d[k], g]); };
  const showSections = (k: Kind) => d[k].length > 1 || !!d[k][0]?.section;
  const sectionName = (k: Kind, g: Group<any>, gi: number) => (showSections(k) || focus.current === `s-${g.key}`) && <Field label="Nom de la section" id={`s-${g.key}`} placeholder={gi ? 'Glaçage' : 'Pâte'} value={g.section} onChange={(e) => setGroups(k, (d[k] as Group<any>[]).map((x, a) => (a === gi ? { ...x, section: e.target.value } : x)))} />;
  const tools = (k: Kind, gi: number, ii: number, what: string) => <div className="tools">{ii > 0 && <button type="button" aria-label={`Monter ${what}`} onClick={() => moveUp(k, gi, ii)}><Icon name="up" size={19} /></button>}<button type="button" aria-label={`Retirer ${what}`} onClick={() => removeItem(k, gi, ii)}><Icon name="close" size={19} /></button></div>;

  return (
    <main className="wrap form">
      <header className="formbar"><button type="button" className="link" onClick={() => (dirty ? setAsking(true) : leave())}>Annuler</button><h1>{base ? 'Modifier' : 'Nouvelle recette'}</h1><button type="submit" form="recette" className="btn primary" disabled={busy}>Enregistrer</button></header>
      {resumed && <p className="note" role="status">Votre saisie non enregistrée a été reprise.</p>}
      <form id="recette" ref={form} noValidate onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        <Field label="Titre" id="titre" error={errors.title} maxLength={200} value={d.title} onChange={(e) => change({ title: e.target.value })} />
        <fieldset><legend>Catégorie</legend><div className="pills wrapp">{CATEGORIES.map((c) => <button type="button" key={c} aria-pressed={d.category === c} onClick={() => change({ category: c })}>{CATEGORY_LABELS[c]}</button>)}</div>{errors.category && <p className="err">{errors.category}</p>}</fieldset>
        <div className="photo">
          {d.photo && <img src={d.photo} alt="Photo choisie" />}
          <label className="btn"><Icon name="camera" size={21} />{d.photo ? 'Changer la photo' : 'Ajouter une photo'}<input id="photo" type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) try { const photo = await preparePhoto(f); setD((x) => { const next = { ...x, photo }; unsaved.set(slot, next); return next; }); setDirty(true); } catch (x) { toast((x as Error).message); } }} /></label>
          {d.photo && <button type="button" className="link" onClick={() => change({ photo: null })}>Retirer</button>}
        </div>
        <div className="trio">
          <Field label="Portions" id="portions" inputMode="decimal" value={d.servings} onChange={(e) => change({ servings: e.target.value })} />
          <Field label="Préparation (min)" id="prep" inputMode="numeric" value={d.prepMinutes} onChange={(e) => change({ prepMinutes: e.target.value })} />
          <Field label="Cuisson (min)" id="cuisson" inputMode="numeric" value={d.cookMinutes} onChange={(e) => change({ cookMinutes: e.target.value })} />
        </div>
        {[errors.servings, errors.prepMinutes, errors.cookMinutes].filter(Boolean).map((e, k) => <p className="err" key={k}>{e}</p>)}

        <section><h2>Ingrédients</h2>{errors.ingredients && <p className="err">{errors.ingredients}</p>}
          {d.ingredients.map((g, gi) => <div className="group" key={g.key}>{sectionName('ingredients', g, gi)}
            {g.items.map((i, ii) => <div className="item ing" key={i.key}>
              <input id={i.key} className="name" aria-label="Ingrédient" placeholder="Ingrédient" value={i.name} onChange={(e) => patchItem('ingredients', gi, ii, { name: e.target.value })} />
              <input id={`${i.key}-q`} aria-label="Quantité" placeholder="Quantité" value={i.quantity} onChange={(e) => patchItem('ingredients', gi, ii, { quantity: e.target.value })} />
              <input id={`${i.key}-u`} aria-label="Unité" placeholder="Unité" list="unites" autoCapitalize="none" value={i.unit} onChange={(e) => patchItem('ingredients', gi, ii, { unit: e.target.value })} />
              <input id={`${i.key}-n`} className="precision" aria-label="Précision" placeholder="Précision : haché, au goût…" autoCapitalize="none" value={i.note} onChange={(e) => patchItem('ingredients', gi, ii, { note: e.target.value })} />
              {tools('ingredients', gi, ii, i.name || 'cet ingrédient')}
              {errors[i.key] && <p className="err">{errors[i.key]}</p>}
            </div>)}
            <button type="button" className="link" onClick={() => addItem('ingredients', gi)}><Icon name="plus" size={18} />Ajouter un ingrédient</button></div>)}
          <button type="button" className="link quiet" onClick={() => addSection('ingredients')}>Ajouter une section, comme « Glaçage »</button>
          <datalist id="unites">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
        </section>

        <section><h2>Préparation</h2>
          {d.steps.map((g, gi) => <div className="group" key={g.key}>{sectionName('steps', g, gi)}
            {g.items.map((s, si) => <div className="item step" key={s.key}><textarea id={s.key} aria-label={`Étape ${si + 1}`} placeholder={`Étape ${si + 1}`} rows={2} value={s.text} onChange={(e) => patchItem('steps', gi, si, { text: e.target.value })} />{tools('steps', gi, si, `l’étape ${si + 1}`)}</div>)}
            <button type="button" className="link" onClick={() => addItem('steps', gi)}><Icon name="plus" size={18} />Ajouter une étape</button></div>)}
          <button type="button" className="link quiet" onClick={() => addSection('steps')}>Ajouter une section</button>
        </section>

        <section><h2>Tags</h2>
          {d.tags.length > 0 && <div className="pills small wrapp chosen">{d.tags.map((t) => <button type="button" key={t} aria-label={`Retirer le tag ${t}`} onClick={() => change({ tags: d.tags.filter((x) => x !== t) })}>{t}<Icon name="close" size={15} /></button>)}</div>}
          <div className="tagadd"><input id="tag" aria-label="Nouveau tag" placeholder="Nouveau tag" maxLength={50} autoComplete="off" value={tag} onChange={(e) => setTag(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); pushTag(); } }} /><button type="button" className="btn" onClick={pushTag}>Ajouter</button></div>
          <div className="pills small wrapp">{known.filter((t) => !d.tags.includes(t)).slice(0, 12).map((t) => <button type="button" key={t} aria-label={`Ajouter le tag ${t}`} onClick={() => change({ tags: addTag(d.tags, t, known) })}>{t}</button>)}</div>
        </section>

        <details open={!!(base && (d.description || d.notes || d.variants || d.storage))}><summary>Description, notes et conservation</summary>
          <Field label="Description" id="description" value={d.description} onChange={(e) => change({ description: e.target.value })} />
          <Field label="Notes" id="notes"><textarea id="notes" rows={3} value={d.notes} onChange={(e) => change({ notes: e.target.value })} /></Field>
          <Field label="Variantes, une par ligne" id="variantes"><textarea id="variantes" rows={2} value={d.variants} onChange={(e) => change({ variants: e.target.value })} /></Field>
          <Field label="Conservation" id="conservation" value={d.storage} onChange={(e) => change({ storage: e.target.value })} />
          <div className="duo"><Field label="Donne (nombre)" id="rendement" inputMode="decimal" placeholder="24" value={d.yieldQuantity} onChange={(e) => change({ yieldQuantity: e.target.value })} /><Field label="De quoi" id="rendement-u" placeholder="biscuits" autoCapitalize="none" value={d.yieldUnit} onChange={(e) => change({ yieldUnit: e.target.value })} /></div>
          {errors.yield && <p className="err">{errors.yield}</p>}
        </details>
        <details><summary>Provenance</summary>
          <Field label="Type" id="src-type"><select id="src-type" value={d.source.type} onChange={(e) => change({ source: { ...d.source, type: e.target.value } })}><option value="">Non précisé</option>{Object.entries(SOURCE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
          <Field label="Livre, site ou personne" id="src-nom" value={d.source.name} onChange={(e) => change({ source: { ...d.source, name: e.target.value } })} />
          <div className="duo"><Field label="Auteur" id="src-auteur" value={d.source.author} onChange={(e) => change({ source: { ...d.source, author: e.target.value } })} /><Field label="Page" id="src-page" value={d.source.page} onChange={(e) => change({ source: { ...d.source, page: e.target.value } })} /></div>
          <Field label="Lien" id="src-url" type="url" inputMode="url" placeholder="https://" error={errors.url} value={d.source.url} onChange={(e) => change({ source: { ...d.source, url: e.target.value } })} />
        </details>
        <details><summary>Valeurs nutritionnelles, par portion</summary><div className="duo">{NUTRIENTS.map(([k, l]) => <Field key={k} label={l} id={`n-${k}`} inputMode="decimal" value={d.nutrition[k]} onChange={(e) => change({ nutrition: { ...d.nutrition, [k]: e.target.value } })} />)}</div>{errors.nutrition && <p className="err">{errors.nutrition}</p>}</details>
        <button className="btn primary wide" disabled={busy}>Enregistrer la recette</button>
      </form>
      {asking && <Confirm title="Abandonner la saisie ?" ok="Abandonner" onOk={leave} onClose={() => setAsking(false)}>Les changements non enregistrés seront perdus.</Confirm>}
    </main>
  );
}
