# Livre de recettes partagé

Une bibliothèque de recettes pour la famille : à consulter dans la cuisine, à enrichir ensemble, sur téléphone d'abord.

**État : lot 0 validé le 2026-12-26 ; lot 1 (interface) développé et testé, à valider sur iPhone.** Les recettes sont fictives et restent sur l'appareil.

## Contenu

- `docs/` : vision, spécifications, architecture, contrat JSON, protocole d'extraction, décisions, backlog
- `schemas/` : schémas JSON officiels (recette individuelle et lot)
- `examples/` : exemples fictifs, conformes aux schémas
- `src/` : application (`domain` règles, `data` stockage, `screens` écrans, `ui` composants)
- `tests/` : tests unitaires et parcours

## Par où commencer

- Comprendre le projet : [docs/00-VISION.md](docs/00-VISION.md)
- Décisions à prendre : [docs/05-DECISIONS.md](docs/05-DECISIONS.md)
- Transformer une photo de recette en JSON avec ChatGPT : [docs/04-EXTRACTION-PROTOCOL.md](docs/04-EXTRACTION-PROTOCOL.md)

## Développement

Node.js 24 ou plus récent.

```
npm install
npm run dev
```

| Commande | Effet |
|---|---|
| `npm run dev` | application sur http://localhost:5180 |
| `npm test` | tests unitaires et contrat JSON |
| `npm run build` | vérification des types et compilation dans `dist/` |
| `npm run test:e2e` | parcours Chromium et WebKit, sur la version compilée |
| `npm run build:apercu` | un seul fichier HTML, pour l'aperçu privé |
| `node scripts/icons.mjs` | régénère les icônes |

La première fois, installer les navigateurs de test : `npx playwright install chromium webkit`.
