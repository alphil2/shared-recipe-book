# Livre de recettes partagé

Petit site web familial (mobile d'abord, en français) pour consulter notre livre de recettes. Projet personnel, non commercial. C'est le projet d'Alexe ; Philippe et elle sont les deux seuls à le modifier.

**État : lot 0 validé le 2026-12-26 ; simplification décidée le même jour (D-11 à D-14) ; lot 1 en cours.**

## L'idée en une phrase

Un site statique, hébergé sur GitHub Pages, dont le lien est partagé à la famille. La famille consulte ; nous deux mettons les recettes à jour par des PR dans ce dépôt.

## Balises

1. **Le plus simple possible.** Entre deux solutions, on prend celle qui a le moins de pièces. Dans le doute, on ne l'ajoute pas.
2. **Site statique sur GitHub Pages, rien d'autre.** Pas de Supabase, pas de Vercel, pas de serveur, pas de base de données, pas de comptes ni de connexion. Aucun nouveau service externe sans qu'on en parle d'abord.
3. **Les recettes vivent dans le dépôt.** Un fichier JSON par recette, conforme à `schemas/recipe.schema.json`. Ajouter ou corriger une recette, c'est modifier un fichier et faire une PR. Le site n'a pas d'écran de modification.
4. **Tout ce qui est dans le dépôt est public**, historique Git compris (le dépôt devient public pour GitHub Pages, D-15). Donc rien de personnel, aucun secret, aucune sauvegarde HYBRID. Détail dans « Rien de personnel dans le dépôt », plus bas.
5. **Inconnu ≠ zéro.** Une information absente reste `null` ; elle n'est jamais inventée.
6. **HYBRID 2027 est en lecture seule.** Aucun fichier de ce projet n'est modifié sans autorisation explicite. Aucune dépendance de code entre les deux.
7. **Contrat JSON** : tout changement met à jour ensemble le schéma, les exemples et `docs/03-JSON-CONTRACT.md`, et augmente `schemaVersion`.
8. **Interface en français, pensée pour l'iPhone en portrait.** Textes courts, aucun tableau de bord.
9. **Une idée hors périmètre va dans le backlog** (`docs/06-BACKLOG.md`), pas dans le code.
10. **Une décision nouvelle ou changée se note** dans `docs/05-DECISIONS.md`, en une ligne.

## Rien de personnel dans le dépôt

Le dépôt est public et Git n'oublie rien : ce qui est poussé une fois reste dans l'historique, même supprimé ensuite. On y met des recettes, et seulement des recettes.

Ce qui n'y va jamais :

- **Coordonnées** : adresse, téléphone, courriel, date de naissance, de nous ou de la famille.
- **Noms complets.** « Recette de grand-maman Lise » va très bien ; le nom de famille, non.
- **Santé** : allergies, diagnostics, poids, objectifs ou données de nutrition d'une personne. Une recette peut être « sans gluten » ; elle ne dit pas qui ne tolère pas le gluten.
- **Photos de personnes**, surtout des enfants. Les photos montrent le plat. Elles sont exportées sans données de localisation (EXIF).
- **Sauvegardes ou exports HYBRID 2027**, en tout ou en partie.
- **Secrets** : mot de passe, jeton, clé, fichier `.env`.
- **Documents sans rapport** : factures, courriels, captures d'écran, fichiers du travail.

Avant de fusionner une PR, relire le diff avec cette liste en tête. Si quelque chose de personnel a été poussé par erreur, le dire tout de suite à l'autre : le supprimer dans un nouveau commit ne suffit pas, il faut nettoyer l'historique.

Pour Claude : ne jamais ajouter ce genre d'information dans un fichier, même si elle figure dans la source (photo de recette, note, courriel). La retirer et le signaler.

## Git et PR

`main` est ce qui est publié : le site se met à jour tout seul quand `main` change.

1. Faire son changement sur une branche.
2. Ouvrir une PR vers `main`.
3. Relire son diff et fusionner soi-même.

C'est tout. Pas d'approbation à attendre, pas de nom de branche imposé, pas de protection de branche. Si deux PR se marchent sur les pieds, on se parle.

Pour Claude : quand on demande un changement, faire la branche, le commit et la PR d'un coup, sans redemander à chaque étape. Ne jamais fusionner : c'est Alexe ou Philippe qui fusionne.

## Documents

| Document | Rôle | À jour ? |
|---|---|---|
| [docs/05-DECISIONS.md](docs/05-DECISIONS.md) | Registre des décisions | Oui |
| [docs/03-JSON-CONTRACT.md](docs/03-JSON-CONTRACT.md) | Formats JSON et conversion HYBRID 2027 | Oui |
| [docs/04-EXTRACTION-PROTOCOL.md](docs/04-EXTRACTION-PROTOCOL.md) | Consigne à donner à ChatGPT pour transformer une photo en JSON | Oui |
| [docs/00-VISION.md](docs/00-VISION.md) | Vision du projet | À relire |
| [docs/01-SPECIFICATIONS.md](docs/01-SPECIFICATIONS.md) | Ce que fait le site | En partie : comptes, partage et modification dans l'interface ne s'appliquent plus |
| [docs/02-ARCHITECTURE.md](docs/02-ARCHITECTURE.md) | Technique | En partie : Supabase, Vercel, RLS et comptes ne s'appliquent plus |
| [docs/06-BACKLOG.md](docs/06-BACKLOG.md) | Lots et idées reportées | En partie : les lots sont à redécouper |

En cas de contradiction, ce fichier et `docs/05-DECISIONS.md` l'emportent sur les autres documents.
