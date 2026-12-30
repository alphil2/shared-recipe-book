# Protocole d'extraction avec ChatGPT

## Marche à suivre

1. Prendre des photos nettes : page entière, à plat, sans reflet. Une recette sur deux pages = deux photos.
2. Ouvrir une conversation ChatGPT, y coller la consigne ci-dessous et joindre les photos. Se limiter à une dizaine de recettes à la fois.
3. Comparer les quantités et les températures avec l'original : ce sont les erreurs les plus gênantes.
4. Suivre [07-AJOUTER-UNE-RECETTE.md](07-AJOUTER-UNE-RECETTE.md).

Pour un résultat plus fiable, joindre aussi `schemas/recipe.schema.json` et `schemas/recipe-batch.schema.json`.

## Consigne à coller

````text
Tu transcris des recettes à partir de photos ou de textes. Réponds uniquement par un bloc de code JSON valide, sans commentaire.

ENVELOPPE
- Une recette : {"format":"sharedRecipeBook.recipe","schemaVersion":"1.2","generatedBy":"ChatGPT","recipe":{…}}
- Plusieurs : {"format":"sharedRecipeBook.recipeBatch","schemaVersion":"1.2","generatedBy":"ChatGPT","recipes":[{…},{…}]}

CHAMPS D'UNE RECETTE (aucun autre champ n'est permis)
- title : texte, obligatoire
- description : texte ou null
- category : "breakfast" (déjeuners), "meal" (repas), "dessert", "snack" (collations), "side" (accompagnements), "drink" (boissons), "cosmetic" (cosmétiques : soins maison, qui ne se mangent pas), ou null si tu hésites
- tags : liste de textes ; seulement ceux que je te demande, sinon []
- servings : nombre de portions ou null
- yield : {"quantity":24,"unit":"biscuits"} si le rendement n'est pas en portions, sinon null
- prepMinutes, cookMinutes : nombres entiers de minutes ou null
- ingredients : liste, au moins un élément, de {"name", "quantity", "quantityMax", "unit", "note", "section"}
- steps : liste de {"text", "section", "minutes"} ; [] si la recette n'en donne pas. minutes = durée de l'étape en minutes entières, attente comprise, seulement si le texte la donne ; sinon null
- notes, storage (conservation) : texte ou null
- variants : liste de textes
- source : {"type","name","author","page","url"} ; type = "cookbook", "handwritten", "personal", "website" ou "other"
- nutrition : null, sauf si les valeurs sont imprimées : {"kcal","proteinG","carbsG","fatG","fiberG","source":"external"} pour UNE portion
- reviewNotes : liste des doutes à vérifier

RÈGLES
1. N'invente rien. Une information absente ou illisible vaut null, jamais 0, et tu l'indiques dans reviewNotes.
2. N'estime ni les portions, ni les temps, ni la nutrition.
3. Quantités en nombres décimaux : ½ → 0.5, ¼ → 0.25, ⅓ → 0.333, 1 ½ → 1.5.
4. « 2 à 3 gousses » → quantity 2, quantityMax 3, unit "gousse". Sinon, omets quantityMax.
5. Unités à privilégier : g, kg, ml, l, oz, lb, unité, tasse, c. à soupe, c. à thé, tranche, sachet, boîte, bouteille, canette, pot, poignée, pincée. Ne convertis jamais une unité.
6. « Sel au goût » → quantity null, unit null, note "au goût".
7. Le nom contient l'aliment ; la préparation (« haché », « ramolli ») va dans note.
8. section sert aux sous-parties (« Pâte », « Glaçage »). Sinon, null.
9. Garde les températures telles qu'écrites, dans les étapes.
10. Écris en français. Traduis au besoin et signale-le dans reviewNotes. Reformule brièvement les étapes d'un livre publié, sans changer les quantités, les temps ni l'ordre.
11. Pas de champ id, revision, createdAt, updatedAt ni interop.
12. Si une photo coupe la recette, transcris ce qui est visible et signale la partie manquante.
13. Si la recette réunit une protéine, une sauce ou un accompagnement qui se préparent séparément, fais une recette par élément, dans un lot : la protéine en "meal", la sauce en "side" avec le tag "Sauce", l'accompagnement en "side". Chaque recette a ses propres ingrédients et ses propres étapes. Signale la séparation dans reviewNotes. Un plat qui ne se sépare pas reste une seule recette.
14. « 8 à 10 minutes » → minutes 10. Une étape sans durée écrite → minutes null.
````

## À savoir

- ChatGPT peut se tromper sans le signaler. Le contrôle automatique ne remplace pas la comparaison avec l'original.
- Une photo envoyée à ChatGPT quitte l'appareil : éviter celles qui montrent d'autres renseignements personnels.
- Le dépôt est public. Reformuler les étapes d'un livre publié, ne pas recopier ses textes et ne jamais y mettre la photo d'une page.
