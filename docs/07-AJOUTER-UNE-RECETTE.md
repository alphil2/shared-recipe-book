# Ajouter une recette au livre

Pour Alexe et Philippe. Le livre est dans le dépôt [alphil2/shared-recipe-book](https://github.com/alphil2/shared-recipe-book).

> Le dépôt est public : une recette, jamais rien de personnel ([liste](../CLAUDE.md)).

## En bref

1. ChatGPT transforme la photo en JSON ([consigne](04-EXTRACTION-PROTOCOL.md)).
2. Vous comparez les quantités et les températures avec l'original.
3. La recette entre dans GitHub par une pull request, de l'une des deux façons ci-dessous.
4. Les contrôles passent au vert, vous fusionnez, et le site se met à jour en quelques minutes.

## Façon 1 : avec Claude Code (la plus simple)

Donnez-lui le JSON, seul ou en lot, et les photos de plats. Par exemple :

> Ajoute ces recettes au livre et prépare la pull request.

Claude sépare le lot, attribue les identifiants, repère les doublons, scinde ce qui peut servir dans « Fais ton repas » ([plus bas](#fais-ton-repas)), réduit les photos, montre les points douteux et prépare la pull request. **Vous la relisez et vous décidez de la fusion.**

## Façon 2 : sur github.com

1. Donnez un nom court au fichier, en minuscules, sans accents ni espaces : `pouding-erable.json`.
2. Dans le fichier, vérifiez trois choses :
   - une seule recette, dans une enveloppe `sharedRecipeBook.recipe` ;
   - juste avant `"title"`, la ligne `"id": "pouding-erable",`, identique au nom du fichier ;
   - une catégorie choisie, des étapes reformulées si la recette vient d'un livre, et `reviewNotes` retirées une fois les doutes réglés.
3. Dans le dépôt, ouvrez `livre/recettes`, puis **Add file › Upload files**, et déposez le fichier.
4. En bas, choisissez **Create a new branch**, puis **Propose changes** et **Create pull request**.
5. Pour une photo, restez sur la même branche : ouvrez `livre/photos` et déposez `pouding-erable.jpg`.
6. Attendez les contrôles. En rouge, ouvrez le détail : le message nomme le fichier et le champ à corriger.
7. En vert, cliquez sur **Merge pull request**.

## Modifier ou supprimer

- **Modifier dans le site** : bouton « Modifier » de la fiche. Portions, temps, ingrédients, étapes, durées et notes. Le changement paraît tout de suite sur l'appareil, et pour la famille après quelques minutes. Il faut une clé GitHub, une seule fois par appareil ([plus bas](#la-clé-github)).
- **Modifier autre chose** (titre, catégorie, tags) : ouvrez le fichier, cliquez sur le crayon, augmentez `revision` de 1 (ajoutez `"revision": 2` si elle est absente), puis proposez le changement sur une nouvelle branche. Ne changez jamais l'`id`.
- **Supprimer** : supprimez le JSON et la photo dans une pull request. L'historique permet de les retrouver.

## La clé GitHub

Philippe crée les clés, une par personne : GitHub ne permet pas à une collaboratrice de créer une clé limitée au dépôt de quelqu'un d'autre.

1. Philippe ouvre le [formulaire déjà rempli](https://github.com/settings/personal-access-tokens/new?name=Livre+de+recettes&target_name=alphil2&expires_in=365&contents=write).
2. **Repository access › Only select repositories › shared-recipe-book**. La seule permission à cocher est **Contents : Read and write**.
3. **Generate token**, puis copier la clé. GitHub ne la montre qu'une fois.
4. Sur le téléphone, ouvrir une fiche, toucher « Modifier » et coller la clé. La coller là où on utilise le site : l'app de l'écran d'accueil et Safari ne partagent pas la clé. Dans Safari, l'iPhone peut l'effacer après une semaine sans visite.

La clé donne le droit de changer tout le dépôt : ne pas l'envoyer par courriel ni par texto, et ne jamais la mettre dans un fichier. Téléphone perdu ou doute : la supprimer sur GitHub, dans **Settings › Developer settings › Fine-grained tokens**. Elle expire après un an.

## Cosmétiques

Un soin maison (huile à barbe, baume) va dans la catégorie `cosmetic`, avec `"schemaVersion": "1.2"`. Sans portions : le rendement dit ce que ça donne (`"yield": {"quantity": 60, "unit": "ml"}`). Écrire « usage externe seulement » dans les notes, et rien sur la peau ou la santé de quelqu'un.

## Fais ton repas

À chaque nouvelle recette, se demander si elle peut servir dans « Fais ton repas ». Si oui, trois choses à faire.

**1. La scinder.** Une recette qui réunit plusieurs éléments (« Saumon, sauce aux poires et pommes de terre ») devient un fichier par élément, pour que chacun se combine avec autre chose :

| Élément | Catégorie | Tag |
|---|---|---|
| Protéine (viande, poisson, tofu…) | `meal` | aucun |
| Sauce | `side` | « Sauce » |
| Accompagnement (féculent, légume, salade) | `side` | aucun |

Chaque fichier est une recette complète : ses propres ingrédients, ses propres étapes, son titre. Une étape ne dépend pas d'une autre recette (pas de « dans la poêle du saumon » sans autre possibilité). Un plat qui ne se sépare pas (mijoté, lasagne, bol) reste une seule recette : si c'est un repas, l'inscrire dans `complets` de `livre/repas.json`, sans rien changer d'autre.

**2. Donner une durée à chaque étape.** `"minutes": 12`, en minutes entières, attente comprise (cuisson, repos, eau à faire bouillir), et `"schemaVersion": "1.1"`. La dernière étape finit au moment de servir. S'il manque une seule durée, la recette reste hors du chrono unique. Une durée absente de l'original n'est pas inventée : la laisser vide, ou la proposer en le notant dans `reviewNotes`.

**3. L'inscrire dans `livre/repas.json`.** Son `id` comme nouvelle protéine, ou dans les `sauces` ou les `accompagnements` de chaque protéine avec laquelle elle va bien.

Pour Chef prep, rien de plus : la préparation d'un ingrédient (« en dés », « haché finement ») est dans sa `note`, comme d'habitude.

## Photos

- Une photo du plat, en JPEG, avec le même nom que la recette.
- 1280 px au plus grand côté et 500 Ko au maximum, sans données EXIF. Sur iPhone, une photo est souvent en HEIC et contient le lieu : passez par Claude Code, qui la convertit et retire la position.
- Pas de photo d'une page de livre, ni de personnes.

## À deux

- Une pull request par recette ou par petit lot, avec un titre clair : « Ajouter le pouding à l'érable ».
- Si GitHub annonce un conflit, vous avez modifié la même recette tous les deux. Comparez les versions avant de fusionner.
- Ne versez jamais une sauvegarde HYBRID 2027 : elle contient des données de santé, et l'historique garde tout.
