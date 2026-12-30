# Backlog

## Lots

Redécoupés le 2026-12-26. Les lots 2 à 5 sont **proposés**.

| Lot | Contenu | Terminé quand… | État |
|---|---|---|---|
| 0 | Analyse, contrats, documentation | décisions prises | **Validé** |
| 1 | Bibliothèque, recherche, filtres, favoris, fiche, hors ligne ; recettes lues dans `livre/` | la PR est fusionnée | **Fusionné le 2026-12-26** |
| 2 | Premières recettes, déploiement sur GitHub Pages | le site s'ouvre sur les deux téléphones | En cours |
| 3 | Mode cuisine, ajustement des portions | une recette est cuisinée avec le site | À faire |
| 4 | Échanges avec HYBRID | un aller-retour réel réussit | À faire |
| 5 | Stabilisation, accessibilité, essai complet sur iPhone | la famille l'utilise | À faire |

## Risques

| Risque | Effet | Réponse |
|---|---|---|
| Information personnelle poussée par erreur | Visible de tous, historique compris | Relire le diff avec la liste de `CLAUDE.md` |
| Textes ou photos de livres publiés | Diffusion non autorisée | Étapes reformulées, aucune photo de page |
| Erreur de transcription | Recette ratée | `reviewNotes`, comparaison avec l'original |
| Sauvegarde HYBRID (données de santé) dans le dépôt | Atteinte à la vie privée | Exclusion dans `.gitignore` ; format refusé par les contrôles |
| Évolution du format HYBRID | Échange refusé | Revérifier au lot 4 |
| Dossier du projet dans OneDrive | Lenteurs, fichiers verrouillés | Travailler hors OneDrive |
| WebKit automatisé différent d'un vrai iPhone | Défaut non détecté | Essai manuel à chaque lot |

## Idées reportées (aucune n'est approuvée)

- Lire les recettes des menus HYBRID (`nutritionPlan`)
- Plusieurs photos par recette
- Temps de repos distinct
- Minuteries dans le mode cuisine (le chrono unique de « Fais ton repas » existe, D-19)
- Chrono du repas : sonnerie ou vibration à chaque étape ; étapes qui dépendent d'une autre recette (même poêle, même four)
- Impression ou PDF
- Plusieurs livres
