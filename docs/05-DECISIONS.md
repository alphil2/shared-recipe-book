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
| D-01 | React, TypeScript et Vite. *Supabase et Vercel : remplacés par A-01* |
| D-02 | Contrat JSON natif 1.0. Tout changement est documenté ; aucun changement incompatible sans autorisation |
| D-03 | Dépôt GitHub `shared-recipe-book` **privé**, source de vérité technique. *Propriétaire : voir A-02* |
| D-04 | Identité propre, chaleureuse et familiale : un beau livre de recettes moderne. Détail plus bas |
| M-10 | La compatibilité manuelle avec HYBRID 2027 telle que décrite suffit ; ne pas la complexifier |

### Identité visuelle (D-04)

- Palette : crème `#FAF6EF`, vert sauge `#8B9D83`, terracotta `#C17C60`, olive foncé `#465747`, charbon `#302E2A`. Nuances ajustables pour le contraste.
- Titres avec empattements, texte courant sans empattements.
- Photos mises en valeur, présentation soignée sans photo, cartes arrondies, espace généreux, ombres discrètes, pastilles. Ni dégradé ni effet superflu.
- Navigation inférieure : Bibliothèque, Favoris, Importer, Réglages.
- Ingrédients et préparation au premier plan ; nutrition secondaire.

## Choix techniques du lot 1

| N° | Choix | Raison |
|---|---|---|
| T-01 | Titres en Lora, incluse dans l'application ; texte dans la police du système (San Francisco sur iPhone) | Chaleur des titres, lecture nette, aucun service externe |
| T-02 | Texte et boutons en olive ; terracotta foncé `#97502F` pour le texte | Contraste d'au moins 4,5 pour 1 |
| T-03 | Sans photo : une illustration par catégorie | Présentation soignée sans image inventée |
| T-04 | Suppression avec confirmation et « Annuler » pendant 8 secondes | Évite une perte accidentelle sur l'appareil |
| T-05 | Aucun changement au contrat JSON 1.0 | La photo reste hors du contrat |

## Réorientation « 100 % GitHub » (2026-12-26)

Validée par Alexandra. Elle remplace D-01 (pour Supabase et Vercel) et D-03 (pour le propriétaire), et modifie M-06.

| N° | Décision |
|---|---|
| A-01 | GitHub est l'unique source de vérité et le seul service : dépôt, Actions, Pages. Ni Supabase, ni Vercel, ni base de données |
| A-02 | Dépôt privé, propriété de Philippe (`alphil2`), avec Alexandra (`alexeturgeon11`) comme collaboratrice. Transfert vérifié : mêmes branches, mêmes commits |
| A-03 | Recettes en JSON, un fichier par recette ; photos compressées dans le dépôt |
| A-04 | Collaboration par branches et pull requests ; déploiement automatique après fusion dans `main` |
| A-05 | Favoris en stockage local, par appareil |
| A-06 | L'interface du lot 1 est validée et préservée |
| A-07 | Contrat JSON 1.0 et compatibilité HYBRID 2027 conservés |
| A-08 | **Aucune publication du site sans autorisation explicite** |

### Décisions du lot 0 devenues sans objet

| N° | Sujet | Remplacé par |
|---|---|---|
| D-05 | Comptes et mots de passe | Aucun compte dans l'application ; voir D-11 |
| D-07 | Droits des membres | Droits du dépôt GitHub |
| D-08 | Hors ligne | Tout le livre est gardé sur l'appareil, en lecture |
| D-09 | Corbeille | Historique Git |
| D-10 | Sauvegarde | Historique Git et copies locales du dépôt |

## À valider

| N° | Proposition | Autre possibilité | Nécessaire avant |
|---|---|---|---|
| D-11 | Site public, mais **livre chiffré** avec une phrase de passe familiale | Site ouvert à tous | Lot 2 |
| D-12 | Dans l'application, ajouts et modifications restent des brouillons à partager comme fichiers | Application en lecture seule, sans bouton d'ajout | Lot 2 |
| D-13 | `main` protégée : pull request et contrôles réussis, sans approbation obligatoire de l'autre personne | Exiger l'approbation de l'autre personne | Lot 2 |
| D-06 | Accepter la sauvegarde HYBRID, lue sur l'appareil, pour récupérer les recettes | Ajouter un export dans HYBRID (autorisation requise) | Lot 3 |

## Choix de contrat à remarquer (inclus dans D-02)

| Choix | Raison |
|---|---|
| Champ `storage` (conservation), absent du mandat | HYBRID le possède ; sans lui, l'information se perdrait ou irait dans les notes |
| Champ `section` pour les ingrédients et les étapes | Beaucoup de recettes ont une pâte et un glaçage |
| `quantityMax` | « 2 à 3 gousses » reste exact |
| `reviewNotes` | Rend visibles les doutes de ChatGPT avant l'import |
| Pas d'`id` dans les fichiers de ChatGPT | Évite d'écraser une autre recette |
| Pas de photo dans le JSON | Fichiers légers ; un lien temporaire expirerait |
