# Livre de recettes partagé

Notre livre de recettes familial : un petit site à consulter dans la cuisine, sur téléphone d'abord.

**État : lot 0 validé ; interface de consultation prête (lot 1) ; publication en cours (lot 2).**

## Comment ça marche

- Le site est statique et hébergé sur GitHub Pages. On partage le lien à la famille, qui consulte : <https://alphil2.github.io/shared-recipe-book/>.
- Les recettes sont des fichiers dans ce dépôt. Alexe et Philippe sont les seuls à les modifier.
- Pas de comptes, pas de base de données, pas d'autre service.
- **Le dépôt est public : on y met des recettes, rien de personnel.** Pas de coordonnées, de noms complets, d'information de santé, de photos de personnes ni de mots de passe. La liste complète est dans [CLAUDE.md](CLAUDE.md).

## Ajouter ou modifier quelque chose

1. Faire son changement sur une branche.
2. Ouvrir une PR vers `main`.
3. Relire son diff et fusionner soi-même. Le site se met à jour tout seul.

Les balises du projet et les règles complètes sont dans [CLAUDE.md](CLAUDE.md).

## Contenu

- `livre/` : les recettes et leurs photos
- `src/`, `tests/` : le site et ses tests
- `docs/` : vision, spécifications, architecture, contrat JSON, protocole d'extraction, décisions, backlog
- `schemas/` : schémas JSON officiels (recette individuelle et lot)
- `examples/` : exemples fictifs, conformes aux schémas

## Par où commencer

- Comprendre le projet : [docs/00-VISION.md](docs/00-VISION.md)
- Ajouter une recette : [docs/07-AJOUTER-UNE-RECETTE.md](docs/07-AJOUTER-UNE-RECETTE.md)
- Décisions prises : [docs/05-DECISIONS.md](docs/05-DECISIONS.md)
- Transformer une photo de recette en JSON avec ChatGPT : [docs/04-EXTRACTION-PROTOCOL.md](docs/04-EXTRACTION-PROTOCOL.md)

- Installer et lancer le site : [docs/02-ARCHITECTURE.md](docs/02-ARCHITECTURE.md), section 3
