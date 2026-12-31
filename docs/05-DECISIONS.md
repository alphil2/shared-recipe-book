# Registre des décisions

Une décision **Validée** ne change pas sans autorisation. Une décision **Proposée** est la recommandation appliquée dans les documents du lot 0, à confirmer.

## Validées par le mandat (2026-12-26)

| N° | Décision |
|---|---|
| M-01 | Projet familial, non commercial, indépendant de HYBRID 2027 |
| M-02 | Interface en français, mobile d'abord, PWA ; la bibliothèque est l'accueil |
| M-03 | Six catégories, une seule par recette, avec des identifiants stables |
| M-04 | Tags libres, partagés, sans hiérarchie |
| M-05 | Une information inconnue n'est ni inventée ni remplacée par zéro |
| M-06 | Comptes individuels, livre partagé, favoris personnels |
| M-07 | Échanges manuels par JSON ; aucune synchronisation avec HYBRID |
| M-08 | HYBRID 2027 en lecture seule sans autorisation explicite |
| M-09 | Un lot à la fois, validé avant le suivant |

## Validées avec le lot 0 (2026-12-26)

| N° | Décision |
|---|---|
| D-01 | React, TypeScript, Vite, Supabase et Vercel, offres gratuites |
| D-02 | Contrat JSON natif 1.0. Tout changement est documenté ; aucun changement incompatible sans autorisation |
| D-03 | Dépôt GitHub `shared-recipe-book` **privé**, source de vérité technique |
| D-04 | Identité propre, chaleureuse et familiale : un beau livre de recettes moderne. Détail plus bas |
| M-10 | La compatibilité manuelle avec HYBRID 2027 telle que décrite suffit ; ne pas la complexifier |

### Identité visuelle (D-04)

- Palette : crème `#FAF6EF`, vert sauge `#8B9D83`, terracotta `#C17C60`, olive foncé `#465747`, charbon `#302E2A`. Nuances ajustables pour le contraste.
- Titres avec empattements, texte courant sans empattements.
- Photos mises en valeur, présentation soignée sans photo, cartes arrondies, espace généreux, ombres discrètes, pastilles. Ni dégradé ni effet superflu.
- Navigation inférieure : Bibliothèque, Favoris, Importer, Réglages.
- Ingrédients et préparation au premier plan ; nutrition secondaire.

## Simplification (2026-12-26)

Décidée par Philippe après le lot 0 : le projet doit être le moins complexe possible. Ces décisions remplacent ce qui les contredit plus haut et plus bas.

| N° | Décision | Remplace |
|---|---|---|
| D-11 | Site statique hébergé sur GitHub Pages. Ni Supabase, ni Vercel, ni serveur, ni base de données | D-01 (React, TypeScript et Vite restent) |
| D-12 | Pas de comptes. La famille consulte par un lien ; seuls Alexe et Philippe modifient, par des PR dans le dépôt. Les favoris, s'il y en a, restent sur l'appareil | M-06, D-05, D-07 |
| D-13 | Les recettes et leurs photos sont des fichiers du dépôt, au format du contrat JSON. Git sert d'historique, de corbeille et de sauvegarde | D-09, D-10 |
| D-14 | Chacun ouvre ses PR, les relit et les fusionne lui-même. Aucune protection de branche. Règles dans `CLAUDE.md` | — |
| D-15 | Le dépôt deviendra **public** au moment d'activer GitHub Pages : le compte `alphil2` est gratuit, et Pages ne publie pas depuis un dépôt privé sans forfait payant. On ne paie pas pour ça | D-03 |
| D-16 | L'interface du lot 1 est reprise en consultation seule. Navigation : Bibliothèque et Favoris. Les écrans Ajouter, Modifier, Importer et Réglages sont retirés | navigation de D-04 |
| D-17 | Hors ligne : tout le livre, en lecture | D-08 |
| D-18 | Troisième onglet, « Fais ton repas » : on choisit une protéine, puis une sauce et deux accompagnements au plus parmi ceux qui vont avec elle. Les associations sont dans `livre/repas.json`, hors du contrat de recette, qui reste en 1.0. Pas de catégorie « sauce » : une sauce est un accompagnement (`side`) avec le tag « Sauce » | navigation de D-16 |
| D-19 | « Cuisiner ce repas » : les ingrédients de toutes les recettes choisies, puis les étapes par recette ou sur **un seul chrono** à rebours, où chaque recette finit au moment de servir. Pour ça, le contrat passe en 1.1 : une étape peut porter sa durée (`minutes`). Rien n'est deviné : une recette sans durées n'est pas placée sur le chrono. Le chrono est visuel, sans son ni notification | — |
| D-20 | « Chef prep », dans « Cuisiner ce repas » : la mise en place à cocher avant de cuisiner (couper, mesurer, mettre en bols). C'est la liste des ingrédients avec leur note de préparation ; aucune donnée nouvelle. Les coches durent le temps de la visite | — |
| D-21 | Septième catégorie, « Cosmétiques » (`cosmetic`), pour les soins maison comme l'huile à barbe. Le contrat passe en 1.2. Ces recettes ne s'exportent pas vers HYBRID et n'entrent pas dans « Fais ton repas » | M-03 (six catégories) |
| D-22 | « Fais ton repas » offre aussi des **repas complets** : un plat qui ne se sépare pas (chili, soupe, cari) se choisit seul, puis passe à « Cuisiner ce repas ». Leur liste est dans `livre/repas.json` (`complets`). Demandé par Alexe le 2026-12-30 pour les soupers de HYBRID 2027 | D-18 (un plat qui ne se sépare pas en était exclu) |
| D-23 | Une correction triviale dans une recette existante (quantité, unité, temps, température, portions, faute de frappe, note) va directement dans `main`, sans PR ; Claude lance `npm test` avant. Tout le reste garde la PR. Pas de bouton « Modifier » ni de clé GitHub dans le site : les changements se demandent à Claude. Décidé par Alexe et Philippe le 2026-12-30 | D-12 (tout par PR) |

D-16 à D-23 sont adoptées avec la fusion de la PR qui les introduit.

Conséquence de D-15 : le code, les recettes, les photos et l'historique Git sont visibles de tous, pas seulement de ceux qui ont le lien du site.

## À valider

D-05 et D-07 à D-10 ne s'appliquent plus (voir D-11 à D-13 et D-17). Seule D-06 reste ouverte.

| N° | Proposition | Autre possibilité | Nécessaire avant |
|---|---|---|---|
| D-06 | Accepter la sauvegarde HYBRID, lue sur l'appareil, pour récupérer les recettes | Ajouter un export de bibliothèque dans HYBRID (autorisation requise) | Lot 4 |

## Choix de contrat à remarquer (inclus dans D-02)

| Choix | Raison |
|---|---|
| Champ `storage` (conservation), absent du mandat | HYBRID le possède ; sans lui, l'information se perdrait ou irait dans les notes |
| Champ `section` pour les ingrédients et les étapes | Beaucoup de recettes ont une pâte et un glaçage |
| `quantityMax` | « 2 à 3 gousses » reste exact |
| `reviewNotes` | Rend visibles les doutes de ChatGPT avant l'import |
| Pas d'`id` dans les fichiers de ChatGPT | Évite d'écraser une autre recette |
| Pas de photo dans le JSON | Fichiers légers ; un lien temporaire expirerait |

## Pourquoi pas de lien de connexion par courriel (D-05)

Sur iPhone, un lien reçu par courriel s'ouvre dans Safari, dont la session est séparée de celle de l'application installée. De plus, les courriels intégrés de Supabase ne partent que vers l'équipe du projet. Le mot de passe évite ces deux problèmes. Contrepartie : en cas d'oubli, la propriétaire doit intervenir.
