# Backlog

## Lots

Feuille de route révisée le 2026-12-26 (A-01).

| Lot | Contenu | Terminé quand… | État |
|---|---|---|---|
| 0 | Analyse, contrats, documentation | décisions prises | **Validé** |
| 1 | Interface, recherche, filtres, fiche, formulaire, PWA | interface validée | **Validé le 2026-12-26** |
| 1 bis | Transfert du dépôt et architecture GitHub | documents validés, D-11 à D-13 décidées | **Livré, à valider** |
| 2 | Dossier `livre/`, contrôle des recettes et des photos, lecture du livre par l'application, visibilité choisie, brouillons, adresse GitHub Pages, déploiement | une recette fusionnée apparaît sur les deux téléphones | À faire |
| 3 | Onglet Importer, aperçu, doublons, export, conversion HYBRID | un aller-retour réel avec HYBRID réussit | À faire |
| 4 | Mode cuisine, ajustement des portions | une recette est cuisinée avec l'application | À faire |
| 5 | Stabilisation, accessibilité, vérification complète sur iPhone | la famille l'utilise | À faire |

Le lot 2 se termine par deux étapes distinctes : la préparation, puis la **publication, seulement après autorisation**.

### Précisions

- L'onglet Importer annonce la fonction ; elle est au lot 3. D'ici là, les recettes entrent par GitHub.
- Les essais faits dans l'aperçu du lot 1 restent sur l'appareil et ne seront pas repris.
- Reste à vérifier sur un vrai iPhone : installation, hors ligne, choix d'une photo, clavier.

## Ce qui dépend de Philippe et d'Alexandra

- **Philippe** : confirmer GitHub Pro ; garder Alexandra collaboratrice ; protéger `main` ; au lot 2, enregistrer la phrase de passe comme secret si D-11 est retenue.
- **Alexandra** : décider D-11 à D-13.
- **Les deux** : activer la validation en deux étapes sur leur compte GitHub.

## Risques

| Risque | Effet | Réponse |
|---|---|---|
| Site public par nature | Recettes et photos visibles par tous | D-11, à décider avant toute publication |
| Phrase de passe faible ou partagée trop largement | Livre lisible par un tiers | Au moins six mots au hasard ; changement possible |
| Droits d'auteur des livres publiés | Diffusion non autorisée | Pas de site ouvert ; étapes reformulées ; pas de photo de page |
| Ajout moins immédiat qu'avec une base de données | Moins de recettes ajoutées | Ajout par Claude Code ; fichiers prêts à verser |
| Brouillon pris pour une recette partagée | Recette perdue avec le téléphone | Mention visible dans l'application |
| Erreur de transcription non signalée | Recette ratée | `reviewNotes`, comparaison avec l'original |
| Compte de Philippe fermé ou abonnement arrêté | Site indisponible | Copie locale chez Alexandra |
| Évolution du format HYBRID | Échange refusé | Fichiers de test figés ; revérifier au lot 3 |
| Sauvegarde HYBRID versée par erreur | Données de santé dans l'historique | Exclusion dans `.gitignore`, contrôle automatique |
| Dossier du projet dans OneDrive | Lenteurs, fichiers verrouillés | Déplacer la copie locale hors de OneDrive |

## Idées reportées (aucune n'est approuvée)

- Lire les recettes des menus HYBRID (`nutritionPlan`)
- Favoris partagés entre les appareils d'une même personne
- Enregistrement direct dans GitHub depuis l'application
- Plusieurs photos par recette
- Temps de repos distinct
- Minuteries dans le mode cuisine
- Impression ou PDF
- Interface pour gérer plusieurs livres ; le modèle de données le permet déjà
