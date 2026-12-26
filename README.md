# Livre de recettes partagé

Notre livre de recettes familial : un petit site à consulter dans la cuisine, sur téléphone d'abord.

**État : lot 0 validé le 2026-12-26 ; lot 1 en cours.**

## Comment ça marche

- Le site est statique et hébergé sur GitHub Pages. On partage le lien à la famille, qui consulte.
- Les recettes sont des fichiers dans ce dépôt. Alexe et Philippe sont les seuls à les modifier.
- Pas de comptes, pas de base de données, pas d'autre service.
- **Le dépôt est public : on y met des recettes, rien de personnel.** Pas de coordonnées, de noms complets, d'information de santé, de photos de personnes ni de mots de passe. La liste complète est dans [CLAUDE.md](CLAUDE.md).

## Ajouter ou modifier quelque chose

1. `git pull` sur `main`.
2. Créer une branche : `recette/nom-de-la-recette`, `correction/…` ou `site/…`.
3. Faire le changement, pousser, ouvrir une PR vers `main`.
4. Relire sa propre PR et la fusionner soi-même. Le site se met à jour tout seul.

Les balises du projet et les règles complètes sont dans [CLAUDE.md](CLAUDE.md).

## Contenu

- `docs/` : vision, spécifications, architecture, contrat JSON, protocole d'extraction, décisions, backlog
- `schemas/` : schémas JSON officiels (recette individuelle et lot)
- `examples/` : exemples fictifs, conformes aux schémas

## Par où commencer

- Comprendre le projet : [docs/00-VISION.md](docs/00-VISION.md)
- Décisions prises : [docs/05-DECISIONS.md](docs/05-DECISIONS.md)
- Transformer une photo de recette en JSON avec ChatGPT : [docs/04-EXTRACTION-PROTOCOL.md](docs/04-EXTRACTION-PROTOCOL.md)

Les instructions d'installation et de développement seront ajoutées au lot 1.
