# Livre de recettes partagé

Application web familiale (PWA, mobile d'abord, en français) pour constituer, consulter et partager une bibliothèque de recettes. Projet personnel, non commercial.

**État : lot 0 validé le 2026-12-26 ; lot 1 développé et testé, en attente de validation sur iPhone. Ne pas commencer le lot 2 avant.**

## À lire avant d'agir

| Document | Rôle |
|---|---|
| [docs/01-SPECIFICATIONS.md](docs/01-SPECIFICATIONS.md) | Ce que fait l'application |
| [docs/02-ARCHITECTURE.md](docs/02-ARCHITECTURE.md) | Technique, modèle de données, sécurité |
| [docs/03-JSON-CONTRACT.md](docs/03-JSON-CONTRACT.md) | Formats JSON et conversion HYBRID 2027 |
| [docs/04-EXTRACTION-PROTOCOL.md](docs/04-EXTRACTION-PROTOCOL.md) | Consigne à donner à ChatGPT |
| [docs/05-DECISIONS.md](docs/05-DECISIONS.md) | Registre des décisions et de leur statut |
| [docs/06-BACKLOG.md](docs/06-BACKLOG.md) | Lots, critères et idées reportées |

## Code

- `src/domain` : règles sans interface, testées. `src/data/store.ts` : **seul** point d'accès aux données ; le lot 2 le remplacera par Supabase.
- Avant chaque commit : `npm test`, `npm run build`, `npm run test:e2e`.
- Couleurs : variables de `src/styles.css`. Le sauge et le terracotta d'origine ne servent pas au texte (contraste insuffisant).

## Règles

1. **Un lot à la fois.** Ne pas commencer un lot avant la validation explicite du précédent.
2. **Rien hors périmètre sans validation.** Une idée va dans le backlog.
3. **Ne pas modifier une décision « Validée »** sans autorisation. Consigner toute nouvelle décision dans `docs/05-DECISIONS.md`, avec le travail qui l'applique.
4. **HYBRID 2027 est en lecture seule.** Aucun fichier de ce projet n'est modifié sans autorisation explicite. Aucune dépendance de code entre les deux applications.
5. **Inconnu ≠ zéro.** Une information absente reste `null` ; elle n'est jamais inventée, ni dans l'interface, ni à l'import, ni à l'export.
6. **Aucun secret dans Git** : clé `service_role`, mot de passe, jeton, fichier `.env`. Toute variable `VITE_…` est publique.
7. **Aucune donnée personnelle dans Git** : ni vraies recettes familiales, ni photos, ni sauvegardes HYBRID. Les exemples sont fictifs.
8. **Tout accès aux données passe par les règles RLS.** Une nouvelle table sans RLS et sans test de permission n'est pas terminée.
9. **Contrat JSON** : tout changement met à jour ensemble le schéma, les exemples et `docs/03-JSON-CONTRACT.md`, et augmente `schemaVersion`.
10. Interface en français, pensée pour l'iPhone en portrait. Textes courts, aucun tableau de bord.
