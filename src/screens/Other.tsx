import { useState } from 'react';
import { resetDemo, useStore } from '../data/store';
import { Confirm, report, toast } from '../ui/kit';

export const ImportScreen = () => (
  <main className="wrap plain"><h1>Importer</h1>
    <div className="panel"><h2>Bientôt ici</h2><p>Vous pourrez coller les recettes préparées par ChatGPT ou choisir un fichier, les vérifier, puis les ajouter au livre.</p><p>D’ici là, conservez vos fichiers JSON : ils serviront tels quels.</p></div>
    <a className="btn" href="#ajouter">Ajouter une recette à la main</a></main>
);

export function Settings() {
  const { recipes, persistent } = useStore();
  const [asking, setAsking] = useState(false);
  return (
    <main className="wrap plain"><h1>Réglages</h1>
      <div className="panel"><h2>Version d’essai</h2>
        <p>{persistent ? 'Les recettes sont gardées sur cet appareil seulement et ne sont pas partagées.' : 'Le stockage est bloqué ici : vos changements disparaîtront à la fermeture.'}</p>
        <p>N’y mettez pas encore vos vraies recettes : elles ne seront pas reprises dans la version partagée.</p></div>
      <div className="panel"><h2>Recettes d’exemple</h2><p>Le livre contient {recipes.length} {recipes.length > 1 ? 'recettes' : 'recette'}. Vous pouvez revenir aux exemples du départ.</p><button className="btn" onClick={() => setAsking(true)}>Rétablir les exemples</button></div>
      <p className="muted">Version 0.1.0</p>
      {asking && <Confirm title="Rétablir les exemples ?" ok="Rétablir" onOk={() => { resetDemo().then(() => toast('Exemples rétablis.'), report); }} onClose={() => setAsking(false)}>Vos ajouts, vos modifications et vos favoris seront effacés.</Confirm>}
    </main>
  );
}

export const NotFound = () => <main className="wrap plain"><h1>Recette introuvable</h1><p>Elle a peut-être été supprimée.</p><a className="btn" href="#bibliotheque">Retour à la bibliothèque</a></main>;
