# Backlog

## Lots

| Lot | Contenu | Terminé quand… | État |
|---|---|---|---|
| 0 | Analyse, architecture, contrats, documentation | les décisions D-01 à D-04 sont prises | **Validé le 2026-12-26** |
| 1 | Projet, PWA, bibliothèque, recherche, filtres, fiche, ajout, modification et suppression, avec des recettes fictives gardées sur l'appareil | l'interface est validée sur iPhone | **Développé et testé, à valider** |
| 2 | Comptes, base, RLS, photos, partage, copie hors ligne | deux comptes partagent un livre et un troisième ne voit rien | À faire |
| 3 | Import, aperçu, doublons, export, conversion HYBRID | un aller-retour réel avec HYBRID réussit | À faire |
| 4 | Mode cuisine, ajustement des portions, favoris, gestion des tags | une recette est cuisinée avec l'application | À faire |
| 5 | Stabilisation, accessibilité, sauvegarde complète, déploiement final | la famille l'utilise | À faire |

### Précisions sur le lot 1

- Favoris et photo sont déjà utilisables sur l'appareil, car les cartes validées les affichent. Le partage des photos et les favoris par compte restent au lot 2.
- L'onglet Importer existe, mais annonce seulement la fonction ; elle est au lot 3.
- Les données du lot 1 sont un essai : elles ne seront pas transférées vers la version partagée.
- Reste à vérifier sur un vrai iPhone : installation, hors ligne, choix d'une photo, clavier.

Les tests accompagnent chaque lot ; le lot 5 les complète. Un aperçu Vercel est utile dès le lot 1 pour valider sur iPhone.

## Ce qui dépend de l'utilisatrice

- Avant le lot 1 : créer le dépôt GitHub vide `shared-recipe-book` ; créer un compte Vercel pour l'aperçu.
- Avant le lot 2 : créer un compte et un projet Supabase ; choisir les membres.
- Avant le lot 3 : garder sous la main une sauvegarde HYBRID récente, hors du dépôt.

## Risques

| Risque | Effet | Réponse |
|---|---|---|
| Erreur de transcription non signalée | Recette ratée | `reviewNotes`, aperçu modifiable, comparaison avec l'original |
| Règle d'accès incorrecte | Livre visible par un tiers | RLS partout, tests avec quatre profils |
| Perte de données, sans sauvegarde automatique | Recettes perdues | Corbeille, export complet |
| Projet Supabase mis en pause | Application indisponible | Copie locale lisible, réactivation manuelle |
| Évolution du format HYBRID | Échange refusé | Fichiers de test figés ; revérifier au lot 3 |
| Sauvegarde HYBRID (données de santé) envoyée ou publiée par erreur | Atteinte à la vie privée | Lecture sur l'appareil, exclusion dans `.gitignore` |
| Dossier du projet dans OneDrive | Lenteurs et fichiers verrouillés par la synchronisation de `node_modules` | Travailler dans un dossier hors OneDrive ; GitHub fait office de copie |
| WebKit automatisé différent d'un vrai iPhone | Défaut non détecté | Validation manuelle à chaque lot |

## Idées reportées (aucune n'est approuvée)

- Lire les recettes des menus HYBRID (`nutritionPlan`)
- Rôle « lecture seule »
- Invitations par courriel
- Plusieurs photos par recette
- Temps de repos distinct
- Minuteries dans le mode cuisine
- Impression ou PDF
- Interface pour gérer plusieurs livres ; le modèle de données le permet déjà
