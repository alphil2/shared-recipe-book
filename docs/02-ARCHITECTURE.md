# Architecture

Réécrite le 2026-12-26 selon D-11 à D-17 ([05-DECISIONS.md](05-DECISIONS.md)).

## 1. Vue d'ensemble

```
livre/recettes/*.json  +  livre/photos/*.jpg  +  src/
        │  branche → PR → contrôles → fusion dans main
        ▼
site statique (GitHub Pages) → téléphone : consultation, hors ligne, favoris locaux
```

React, TypeScript et Vite. Aucun serveur, aucune base de données, aucun compte.

## 2. Code

| Endroit | Rôle |
|---|---|
| `livre/` | une recette par fichier, une photo facultative du même nom ; `repas.json` pour « Fais ton repas » |
| `src/data/store.ts` | réunit les fichiers du livre à la compilation ; garde les favoris sur l'appareil, et les recettes modifiées jusqu'à leur publication |
| `src/data/github.ts` | lit et enregistre une recette par l'API de GitHub, avec la clé gardée sur l'appareil |
| `src/domain/` | modèle, recherche, composition d'un repas, affichage des quantités ; sans interface |
| `src/screens/`, `src/ui/` | bibliothèque, « Fais ton repas », favoris, fiche |
| `src/data/demo.ts` | recettes fictives, pour les tests seulement |

Le site est compilé pour l'adresse `/shared-recipe-book/` (`base` dans `vite.config.ts`).

## 3. Commandes

| Commande | Effet |
|---|---|
| `npm install` | installer |
| `npm run dev` | ouvrir le site sur http://localhost:5180/shared-recipe-book/ |
| `npm test` | règles et contrôle de chaque fichier du livre |
| `npm run test:e2e` | parcours Chromium et WebKit, avec les recettes fictives |
| `npm run build` | compiler dans `dist/` |

## 4. Contrôles et publication

- GitHub Actions lance les contrôles et les tests sur chaque PR et sur `main`.
- Après une fusion dans `main`, si tout réussit, le site est publié sur <https://alphil2.github.io/shared-recipe-book/>. Une PR ne publie jamais rien.
- **À faire une seule fois**, par le propriétaire du dépôt : **Settings › Pages › Build and deployment › Source : GitHub Actions**. Sans ce réglage, l'étape « publier » échoue et rien n'est mis en ligne.
- Relancer une publication : onglet **Actions**, « Tests et publication », **Run workflow**.
- Retirer le site : **Settings › Pages**, menu du site, **Unpublish site**.

## 5. Sécurité et vie privée

- Tout le dépôt est public, historique compris. Règles dans [CLAUDE.md](../CLAUDE.md).
- Le texte des recettes est affiché comme du texte, jamais comme du HTML ; seuls les liens `http(s)` sont ouverts.
- Pour la famille, le site n'envoie aucune donnée. Seul l'écran « Modifier » appelle l'API de GitHub (D-23).
- La clé GitHub est dans le stockage local du navigateur, jamais dans le dépôt. Une clé par personne, limitée à ce dépôt et à la permission **Contents**. Téléphone perdu : la supprimer sur GitHub.
- Tous les sites publiés sous `alphil2.github.io` partagent ce stockage : ne rien y publier dont on n'est pas sûr.
- « Modifier » enregistre directement dans `main`. Si les contrôles échouent, l'ancienne version du site reste en ligne ; Git permet de revenir en arrière.

## 6. Limites

GitHub Pages : site de 1 Go au maximum, environ 100 Go de trafic par mois ([limites](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). Toutes les photos sont gardées hors ligne : à revoir si le livre en compte plus d'une centaine.

## 7. Éléments réutilisables de HYBRID 2027

Analyse en lecture seule : copie locale au commit `443a301` (V1.2.9), puis comparaison avec `origin/main` au commit `0b76017` (V1.2.12). Le schéma et l'importateur de la bibliothèque sont identiques dans les deux.

À **copier et adapter**, sans dépendance :

| Élément | Fichier HYBRID | Usage |
|---|---|---|
| Lecture tolérante du JSON collé de ChatGPT | `src/logic/importProgram.ts` (`parseJSONText`) | Import |
| Normalisation des unités et des accents | `src/logic/foodLibrary.ts` (`normUnit`, `fold`) | Import, recherche, doublons |
| États d'import et aperçu avant écriture | `src/logic/foodLibrary.ts` | Import |
| Ajustement des quantités | `src/logic/family.ts` (`scaledQuantity`) | Mode cuisine |
| Partage de fichier sur iPhone | `src/logic/fileSave.ts` | Export |
| Réduction des photos | `src/logic/photos.ts` (1280 px, JPEG 0,72) | Photos |
| Composants et style (feuille, pastilles, messages, champs de 16 px, zones sûres iOS) | `src/ui/kit.tsx`, `src/styles.css` | Interface |

**Non repris** : le stockage uniquement local, la compilation en un seul fichier, l'historique complet des versions, les modules de menu, d'épicerie et de suivi.
