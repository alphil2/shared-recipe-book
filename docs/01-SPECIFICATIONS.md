# Spécifications fonctionnelles

Le site sert à consulter. Les recettes se modifient dans le dépôt, par des PR (D-11 à D-13).

Les points marqués **(D-xx)** dépendent d'une décision du [registre](05-DECISIONS.md).

## 1. Bibliothèque (accueil)

- Liste des recettes du livre : photo si elle existe, titre, catégorie, temps connus, favori.
- Recherche dans le titre, les ingrédients et les tags, sans tenir compte des accents ni de la casse.
- Filtres : une catégorie, plusieurs tags, favoris. Ils se combinent : une recette doit correspondre à la catégorie **et** à tous les tags choisis.
- Navigation : Bibliothèque et Favoris (D-16).

## 2. Catégories

Une seule par recette. L'identifiant ne change jamais, même si le libellé change.

| Identifiant | Libellé |
|---|---|
| `breakfast` | Déjeuners |
| `meal` | Repas |
| `dessert` | Desserts |
| `snack` | Collations |
| `side` | Accompagnements |
| `drink` | Boissons |

## 3. Tags

Zéro, un ou plusieurs par recette. Ils sont libres, sans hiérarchie, et partagés par le livre. « Protéiné » et « proteine » avec un accent ou une casse différents ne créent pas deux tags identiques : la comparaison ignore accents et casse, pas l'orthographe. Renommer un tag, c'est le changer dans chaque fichier.

## 4. Fiche recette

| Information | Obligatoire | Remarque |
|---|---|---|
| Identifiant | oui | stable ; c'est le nom du fichier |
| Titre | oui | |
| Catégorie | oui | `null` si elle reste à choisir : la fiche s'affiche sans catégorie |
| Ingrédients | au moins un | nom, quantité, unité, note, section (« Glaçage ») |
| Étapes | non | certaines cartes anciennes n'en ont pas |
| Description, notes, variantes, conservation | non | |
| Portions | non | nécessaires pour ajuster les quantités et exporter vers HYBRID |
| Rendement | non | « 24 biscuits » |
| Temps de préparation, de cuisson | non | en minutes |
| Photo | non | une seule par recette |
| Provenance | non | type, livre ou personne, auteur, page, lien |
| Valeurs nutritionnelles | non | par portion, avec leur provenance |
| Dates de création et de modification | non | Git les connaît |

Une information inconnue est masquée ou affichée « non précisé », jamais « 0 ».

## 5. Mode cuisine (à venir)

- Cocher les ingrédients ; les coches restent sur l'appareil et s'effacent sur demande.
- Étapes en grand texte, faciles à suivre.
- Ajuster les quantités selon les portions, ou selon le rendement si les portions sont inconnues. Si les deux manquent, proposer seulement ½×, 1×, 2×.
- Un ingrédient sans quantité reste tel quel. L'ajustement ne modifie jamais la recette enregistrée.
- Garder l'écran allumé, si l'appareil le permet.

## 6. Partage

- La famille consulte le site par son lien. Il n'y a pas de compte.
- Alexe et Philippe ajoutent, corrigent et retirent des recettes par PR ([mode d'emploi](07-AJOUTER-UNE-RECETTE.md)).
- Les favoris restent sur l'appareil. Ils disparaissent si on efface les données du site.
- Une fois le site ouvert, tout le livre se consulte hors ligne (D-17).

## 7. Contrôle des fichiers

Chaque PR vérifie : format JSON 1.0, `id` égal au nom du fichier, titres en double, photo rattachée à une recette, poids de la photo et absence de données EXIF.

## 8. Échanges avec HYBRID 2027 (à venir)

- Exporter une recette, une sélection ou tout le livre au format HYBRID, avec les pertes et les blocages annoncés avant.
- Récupérer les recettes de HYBRID en fichiers du livre **(D-06)**. Une sauvegarde HYBRID ne va jamais dans le dépôt.

## 9. Hors périmètre

Menus, épicerie, suivi nutritionnel, commentaires, notation, comptes, ajout ou modification dans le site, appel direct à une IA, synchronisation automatique avec HYBRID 2027.
