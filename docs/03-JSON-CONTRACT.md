# Contrat JSON 1.2

Statut : 1.0 **validé** le 2026-12-26 (D-02) ; 1.1 et 1.2 ajoutés le 2026-12-30 (D-19, D-21). Références officielles : [recipe.schema.json](../schemas/recipe.schema.json) et [recipe-batch.schema.json](../schemas/recipe-batch.schema.json). En cas d'écart, le schéma l'emporte.

## 1. Formats

| `format` | Contenu | Exemple |
|---|---|---|
| `sharedRecipeBook.recipe` | une recette, dans `recipe` | [recipe.json](../examples/recipe.json) |
| `sharedRecipeBook.recipeBatch` | 1 à 500 recettes, dans `recipes` | [recipe-batch.json](../examples/recipe-batch.json) |

Le modèle de recette est le même dans les deux.

## 2. Règles générales

- **`null` ou champ absent = inconnu. `0` = réellement zéro.** Une quantité ne peut pas valoir 0.
- Quantités en nombres décimaux : `0.5`, jamais `"1/2"`.
- Champs exigés : `title`, `category`, `ingredients`, `steps`. `category` peut valoir `null` et `steps` peut être vide ; la catégorie est alors choisie dans l'aperçu.
- Un champ inconnu est refusé, pour repérer les fautes de frappe d'un fichier généré.
- `id` est **absent** d'une nouvelle recette et **présent** dans un export. Un identifiant inventé par ChatGPT pourrait faire passer une recette différente pour une mise à jour.
- Les identifiants présents doivent être uniques dans un lot. L'application le contrôle, car JSON Schema ne peut pas l'exprimer.
- `reviewNotes` signale les doutes d'extraction. À retirer une fois le doute réglé ; le site ne l'affiche pas.
- `interop` conserve des données HYBRID sans équivalent ici. Géré par l'application.
- La photo n'est pas dans le JSON : c'est le fichier `livre/photos/<id>.jpg`.
- Les dates d'un fichier sont informatives.

### Unités

Les 22 unités de HYBRID sont recommandées : g, kg, ml, l, oz, lb, unité, portion, repas, tasse, c. à soupe, c. à thé, tranche, barre, sachet, boîte, bouteille, canette, pot, œuf, poignée, pincée. Une autre unité (« gousse ») est acceptée. Aucune conversion n'est faite.

### Versions

`schemaVersion` vaut `1.0`, `1.1` ou `1.2`. Un ajout crée une version 1.x, un changement incompatible la 2.0.

| Version | Ajout |
|---|---|
| 1.1 | `minutes` sur une étape : sa durée en minutes entières, attente comprise (cuisson, repos). `null` ou absent = inconnue. Un fichier qui s'en sert déclare `1.1` ou plus |
| 1.2 | catégorie `cosmetic` (Cosmétiques) : soins maison, qui ne se mangent pas. Un fichier qui s'en sert déclare `1.2` |
 L'application continue de lire toutes les versions déjà publiées et refuse clairement une version plus récente qu'elle.

### Dans le dépôt

Une recette par fichier, `livre/recettes/<id>.json`, dans une enveloppe `sharedRecipeBook.recipe`. L'`id` y est obligatoire et égal au nom du fichier, en minuscules, chiffres et tirets. Un fichier sans durée d'étape peut rester en 1.0.

### Fais ton repas

`livre/repas.json` dit ce qui va ensemble (D-18). Ce fichier ne fait pas partie du contrat de recette et n'est jamais échangé avec HYBRID.

Le chrono unique d'un repas vient des `minutes` des étapes : chaque recette est placée pour finir au moment de servir. Une recette dont une étape n'a pas de durée n'est pas placée.

```json
{
  "proteines": [
    {
      "recette": "saumon-poele-fini-au-four",
      "sauces": ["sauce-poires-vinaigre-cidre"],
      "accompagnements": ["pommes-de-terre-rissolees"]
    }
  ],
  "complets": ["chili-mijoteuse"]
}
```

Chaque valeur est l'`id` d'une recette du livre. Une protéine n'apparaît qu'une fois ; `sauces` et `accompagnements` peuvent être vides. `complets`, facultatif, nomme les plats qui contiennent déjà tout (D-22). Les contrôles refusent un `id` inconnu.

## 3. Doublons

Dans l'ordre :

1. même `id` dans le livre et même contenu → **identique**, rien à faire ;
2. même `id`, contenu différent → **mise à jour** ; les différences sont montrées et rien n'est coché si la recette a été modifiée ici ;
3. même titre, sans tenir compte des accents ni de la casse → **doublon possible**, décoché ; choix entre ignorer, remplacer ou ajouter quand même ;
4. sinon → **nouvelle**, cochée.

La même comparaison s'applique entre les recettes d'un même lot.

## 4. Ce que HYBRID 2027 sait faire

Constats tirés du code (versions indiquées dans [02-ARCHITECTURE.md](02-ARCHITECTURE.md), section 7).

- HYBRID **importe** `hybrid2027.foodLibrary` 1.0 : aliments, produits, recettes et repas habituels.
- HYBRID **n'exporte pas** ce format. Ses recettes ne sortent que dans la sauvegarde complète `hybrid2027.backup` (1.6 en V1.2.12), section `data.foodLibrary`.
- **Une seule erreur fait refuser tout le fichier.** Une unité inconnue suffit : l'export doit donc être irréprochable.
- `servings` est obligatoire. Il n'y a ni description, ni provenance, ni photo, ni section, ni intervalle de quantité.
- Les champs inconnus sont ignorés sans avertissement, donc perdus.
- Une mise à jour est proposée si `version` dépasse la dernière version importée. Une entrée modifiée dans HYBRID est décochée.

## 5. Vers HYBRID

Résultat : `hybrid2027.foodLibrary` 1.0, une entrée de type `recipe` par recette.

| Natif | HYBRID | Règle |
|---|---|---|
| `id` | `id` | `interop.hybrid2027.id` s'il existe, sinon identique |
| `revision` | `version` | version HYBRID d'origine (1 si aucune) + `revision` − 1 |
| `title` | `name` | |
| `category` | `category` | libellé français ; le libellé HYBRID d'origine est repris si la catégorie n'a pas changé |
| `tags` | `tags` | |
| `servings` | `recipe.servings` | **obligatoire** |
| `ingredients[]` | `recipe.ingredients[]` | nom, quantité et unité reconnue |
| intervalle « 2 à 3 » | quantité 2 + note « 2 à 3 » | |
| unité non reconnue | sans unité + note « gousse » | annoncé |
| `section` d'un ingrédient | note « Pour : Glaçage » | |
| `steps[]` | `recipe.instructions[]` | préfixé par « Section : » s'il y a lieu ; `minutes` n'a pas d'équivalent et ne revient pas |
| `prepMinutes`, `cookMinutes` | `prepMin`, `cookMin` | omis si inconnus |
| `storage`, `variants` | `storage`, `variants` | |
| `nutrition` | `values` | par portion ; `null` conservé |
| `description`, `notes`, `yield`, `source` | `notes` | réunis en texte |
| `interop.hybrid2027` | portion personnelle, congélation, restants, portions usuelles, quantité totale, liens d'ingrédients | restitués |

**Blocages.** Sans portions ou sans catégorie, la recette n'est pas exportable. Une recette `cosmetic` ne s'exporte jamais : HYBRID est une bibliothèque d'aliments. L'application demande l'information ; elle ne l'invente pas. Les autres recettes restent exportables.

**Liens d'ingrédients.** Un ingrédient HYBRID peut pointer vers un autre aliment. Le lien est restitué si le nom et l'unité n'ont pas changé. Il exige que cet aliment existe dans le HYBRID d'arrivée ; une option permet de retirer les liens pour l'envoyer à quelqu'un d'autre.

## 6. Depuis HYBRID

Deux fichiers acceptés :

- `hybrid2027.foodLibrary` 1.x : le fichier de bibliothèque personnel déjà utilisé avec HYBRID ;
- `hybrid2027.backup` 1.x : la sauvegarde complète, qui contient aussi les recettes créées ou modifiées dans HYBRID (décision D-06).

La sauvegarde contient des **données de santé**. Elle est lue uniquement sur l'appareil, seules les recettes de `data.foodLibrary` sont retenues, et rien d'autre n'est envoyé ni conservé.

| HYBRID | Natif |
|---|---|
| entrées `food`, `product`, `meal` ou archivées | ignorées, et listées |
| `category` reconnue (« Déjeuners », « Plats principaux »…) | catégorie correspondante |
| `category` absente ou autre (« Soupes ») | `null` : à choisir dans l'aperçu |
| `values`, si la référence est en portions | `nutrition`, ramenées à 1 portion |
| `values`, si la référence est autre (100 g) | `recipe.total` ÷ portions si disponible, sinon inconnu |
| `notes` | `notes` ; la description n'est pas devinée |
| `favorite` | ignoré : les favoris sont personnels |
| `id` refusé comme nom de fichier (« SOU01 ») | nouvel `id` tiré du titre ; l'original va dans `interop.hybrid2027.id` |
| champs sans équivalent | `interop.hybrid2027` |

Les recettes des **menus** HYBRID (`hybrid2027.nutritionPlan`) ne sont pas lues. Il faut d'abord les ajouter à la bibliothèque dans HYBRID.

## 7. Fidélité

- **HYBRID → ici → HYBRID : aucune perte** pour la recette de l'exemple officiel de HYBRID.
- **Ici → HYBRID → ici : pertes inévitables.** La description, la provenance et le rendement finissent dans les notes ; les sections et les intervalles, dans les notes d'ingrédients. La révision et les dates ne reviennent pas. L'application du livre reste donc la référence pour une recette créée ici, et l'aperçu avertit avant tout remplacement.

## 8. Vérifications du lot 0

Le 2026-12-26, 28 vérifications sur 28 réussies avec un prototype jetable, non livré :

- les deux exemples respectent les schémas et 13 fichiers fautifs sont refusés ;
- l'export est accepté par le vrai schéma et la vraie fonction d'import de HYBRID, exécutés sans modification ;
- l'exemple officiel et une sauvegarde fictive de HYBRID sont convertis ;
- valeurs inconnues, zéros, versions et liens sont conservés.

Non vérifié : un import dans HYBRID installé sur l'iPhone et une vraie sauvegarde. Prévu au lot 3.
