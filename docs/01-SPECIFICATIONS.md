# Spécifications fonctionnelles

> **Attention, document en partie dépassé (2026-12-26).** Le site est maintenant en consultation seule, sans comptes : les recettes se modifient par des PR dans le dépôt (D-11 à D-13 dans [05-DECISIONS.md](05-DECISIONS.md)). Ce qui parle de comptes, de membres, de partage, de corbeille ou d'ajout et de modification dans l'interface ne s'applique plus.

Les points marqués **(D-xx)** dépendent d'une décision du [registre](05-DECISIONS.md).

## 1. Bibliothèque (accueil)

- Liste des recettes du livre : photo si elle existe, titre, catégorie, temps connus, favori.
- Recherche dans le titre, les ingrédients et les tags, sans tenir compte des accents ni de la casse.
- Filtres : une catégorie, plusieurs tags, favoris. Ils se combinent : une recette doit correspondre à la catégorie **et** à tous les tags choisis.
- Ajouter, modifier, supprimer. La suppression demande une confirmation et passe par une corbeille **(D-09)**.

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

Zéro, un ou plusieurs par recette. Ils sont libres, sans hiérarchie, et partagés par le livre. « Protéiné » et « proteine » avec un accent ou une casse différents ne créent pas deux tags identiques : la comparaison ignore accents et casse, pas l'orthographe. Renommer un tag le renomme partout.

## 4. Fiche recette

| Information | Obligatoire | Remarque |
|---|---|---|
| Identifiant | oui | attribué par l'application, stable |
| Titre | oui | |
| Catégorie | oui | |
| Ingrédients | au moins un | nom, quantité, unité, note, section (« Glaçage ») |
| Étapes | non | certaines cartes anciennes n'en ont pas |
| Description, notes, variantes, conservation | non | |
| Portions | non | nécessaires pour ajuster les quantités et exporter vers HYBRID |
| Rendement | non | « 24 biscuits » |
| Temps de préparation, de cuisson | non | en minutes |
| Photo | non | une seule par recette |
| Provenance | non | type, livre ou personne, auteur, page, lien |
| Valeurs nutritionnelles | non | par portion, avec leur provenance |
| Dates de création et de modification | oui | gérées par l'application |

Une information inconnue est masquée ou affichée « non précisé », jamais « 0 ».

## 5. Mode cuisine

- Cocher les ingrédients ; les coches restent sur l'appareil et s'effacent sur demande.
- Étapes en grand texte, faciles à suivre.
- Ajuster les quantités selon les portions, ou selon le rendement si les portions sont inconnues. Si les deux manquent, proposer seulement ½×, 1×, 2×.
- Un ingrédient sans quantité reste tel quel. L'ajustement ne modifie jamais la recette enregistrée.
- Garder l'écran allumé, si l'appareil le permet.

## 6. Partage

- Un compte par personne.
- Rôles : **propriétaire** (gère aussi les membres et le livre) et **membre** (consulte, ajoute, modifie, supprime).
- Les favoris sont personnels.
- Une personne qui n'est pas membre d'un livre ne voit ni son nom, ni ses recettes, ni ses photos.
- Si deux personnes modifient la même recette, la seconde est avertie avant d'écraser quoi que ce soit.

## 7. Importation

1. Coller un texte JSON ou choisir un fichier.
2. Le format est reconnu automatiquement : recette, lot, bibliothèque HYBRID ou sauvegarde HYBRID **(D-06)**.
3. Validation, avec des messages en français qui nomment la recette et le champ.
4. Aperçu de chaque recette : nouvelle, mise à jour, identique ou doublon possible. Les points à vérifier signalés par ChatGPT y figurent.
5. Correction possible de tous les champs. Une recette sans catégorie bloque sa propre importation, pas celle des autres.
6. Tags : associés à un tag existant ou créés, avec la liste des nouveaux tags affichée.
7. Confirmation, puis enregistrement en une seule opération : tout ce qui est choisi, ou rien.

## 8. Exportation

- Une recette, une sélection ou tout le livre, au format natif ou au format HYBRID.
- Les pertes et les blocages sont annoncés avant l'export HYBRID.
- Sur iPhone, remise par la feuille de partage.

## 9. Hors périmètre

Menus, épicerie, suivi nutritionnel, commentaires, notation, livres publics, appel direct à une IA, synchronisation automatique avec HYBRID 2027.
