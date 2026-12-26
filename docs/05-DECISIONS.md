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

Conséquence de D-15 : le code, les recettes, les photos et l'historique Git sont visibles de tous, pas seulement de ceux qui ont le lien du site.

## À valider

D-05, D-07, D-09 et D-10 ne s'appliquent plus (voir D-11 à D-13). D-06 et D-08 restent ouvertes.

| N° | Proposition | Autre possibilité | Nécessaire avant |
|---|---|---|---|
| D-05 | Courriel et mot de passe ; comptes créés par la propriétaire, inscription publique fermée | Invitations par courriel, avec un service d'envoi externe | Lot 2 |
| D-06 | Accepter la sauvegarde HYBRID, lue sur l'appareil, pour récupérer les recettes | Ajouter un export de bibliothèque dans HYBRID (autorisation requise) | Lot 3 |
| D-07 | Tous les membres peuvent modifier et supprimer toutes les recettes | Suppression réservée à l'auteur et à la propriétaire | Lot 2 |
| D-08 | Hors ligne : lecture et mode cuisine seulement | Modification hors ligne, nettement plus complexe | Lot 2 |
| D-09 | Corbeille ; suppression définitive manuelle par la propriétaire | Suppression immédiate | Lot 2 |
| D-10 | Sauvegarde : export complet du livre à la main, photos comprises | Supabase Pro, à partir de 25 $ US par mois | Lot 5 |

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
