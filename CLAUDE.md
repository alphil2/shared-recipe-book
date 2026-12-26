# Livre de recettes partagé

Application web familiale (PWA, mobile d'abord, en français) pour constituer, consulter et partager une bibliothèque de recettes. Projet personnel, non commercial.

**État :** lots 0 et 1 validés le 2026-12-26. Architecture 100 % GitHub adoptée le même jour ; D-11 à D-13 à décider avant le lot 2. **Ne jamais activer GitHub Pages ni publier le site sans autorisation explicite.**

## À lire avant d'agir

| Document | Rôle |
|---|---|
| [docs/01-SPECIFICATIONS.md](docs/01-SPECIFICATIONS.md) | Ce que fait l'application |
| [docs/02-ARCHITECTURE.md](docs/02-ARCHITECTURE.md) | Technique, modèle de données, sécurité |
| [docs/03-JSON-CONTRACT.md](docs/03-JSON-CONTRACT.md) | Formats JSON et conversion HYBRID 2027 |
| [docs/04-EXTRACTION-PROTOCOL.md](docs/04-EXTRACTION-PROTOCOL.md) | Consigne à donner à ChatGPT |
| [docs/05-DECISIONS.md](docs/05-DECISIONS.md) | Registre des décisions et de leur statut |
| [docs/06-BACKLOG.md](docs/06-BACKLOG.md) | Lots, critères et idées reportées |
| [docs/07-AJOUTER-UNE-RECETTE.md](docs/07-AJOUTER-UNE-RECETTE.md) | Verser une recette dans le livre |

## Code

- `src/domain` : règles sans interface, testées. `src/data/store.ts` : **seul** point d'accès aux données ; au lot 2, il lira le livre publié et gardera les brouillons et favoris sur l'appareil.
- Avant chaque commit : `npm test`, `npm run build`, `npm run test:e2e`.
- Couleurs : variables de `src/styles.css`. Le sauge et le terracotta d'origine ne servent pas au texte (contraste insuffisant).

## Règles

1. **Un lot à la fois.** Ne pas commencer un lot avant la validation explicite du précédent.
2. **Rien hors périmètre sans validation.** Une idée va dans le backlog.
3. **Ne pas modifier une décision « Validée »** sans autorisation. Consigner toute nouvelle décision dans `docs/05-DECISIONS.md`, avec le travail qui l'applique.
4. **HYBRID 2027 est en lecture seule.** Aucun fichier de ce projet n'est modifié sans autorisation explicite. Aucune dépendance de code entre les deux applications.
5. **Inconnu ≠ zéro.** Une information absente reste `null` ; elle n'est jamais inventée, ni dans l'interface, ni à l'import, ni à l'export.
6. **Aucun secret dans Git** : phrase de passe du livre, mot de passe, jeton, fichier `.env`. Toute variable `VITE_…` est publique.
7. **Dépôt privé, propriété de Philippe (`alphil2`).** Les vraies recettes et leurs photos vont seulement dans `livre/`. Jamais de sauvegarde HYBRID (données de santé) ni de photo de personne. `examples/` et `src/data/demo.ts` restent fictifs.
8. **Une branche et une pull request par changement.** Aucun envoi direct sur `main`, aucune fusion sans accord, aucun service externe à GitHub.
9. **Contrat JSON** : tout changement met à jour ensemble le schéma, les exemples et `docs/03-JSON-CONTRACT.md`, et augmente `schemaVersion`.
10. Interface en français, pensée pour l'iPhone en portrait. Textes courts, aucun tableau de bord.
