# Architecture

Statut : **validée** le 2026-12-26 (réorientation « 100 % GitHub », décision A-01). Elle remplace l'architecture Supabase et Vercel du lot 0, qui n'a jamais été mise en place. Les points D-11 à D-13 restent à décider. Règles de GitHub vérifiées dans sa documentation le même jour.

## 1. Vue d'ensemble

```
Dépôt privé alphil2/shared-recipe-book
  src/              application
  livre/recettes/   une recette par fichier JSON
  livre/photos/     une photo par recette, facultative
        │  branche → pull request → contrôles → fusion dans main
        ▼
  GitHub Actions    contrôles, tests, compilation, déploiement
        ▼
  GitHub Pages      site https://alphil2.github.io/shared-recipe-book/
        ▼
  iPhone            PWA, copie hors ligne, favoris sur l'appareil
```

| Besoin | Solution |
|---|---|
| Source de vérité | dépôt GitHub privé, propriété de Philippe (`alphil2`) |
| Données | fichiers JSON au contrat 1.0 |
| Contrôles et tests | GitHub Actions |
| Hébergement | GitHub Pages |
| Application | React, TypeScript, Vite, inchangés |
| Favoris | stockage local de chaque appareil |

Aucune base de données, aucun compte dans l'application, aucun autre service.

## 2. Visibilité du site : à décider avant toute publication (D-11)

**Un site GitHub Pages est public, même si son dépôt est privé.** Seule une organisation GitHub Enterprise Cloud peut en limiter l'accès ; l'abonnement personnel de Philippe ne le permet pas.

Sans protection, toute personne qui a l'adresse peut lire les recettes, les notes et les photos. Une demande aux moteurs de recherche de ne pas indexer le site n'est pas une protection.

| Option | Pour | Contre |
|---|---|---|
| **A. Livre chiffré, phrase de passe familiale (recommandée)** | Le site est public, mais son contenu est illisible sans la phrase. Reste entièrement dans GitHub | Phrase à entrer une fois par appareil ; la changer n'efface pas les copies déjà téléchargées |
| B. Site ouvert | Le plus simple | Recettes de famille visibles par tous ; les textes et photos de livres publiés poseraient un problème de droits d'auteur |
| C. GitHub Enterprise Cloud | Accès réservé aux membres | Organisation et abonnement plus chers, démesurés pour une famille |

### Fonctionnement de l'option A

- Pendant la compilation, GitHub Actions chiffre recettes et photos (AES-GCM 256 bits, clé dérivée par PBKDF2). Le site ne contient que ces fichiers chiffrés et le code de l'application.
- La phrase est un secret GitHub Actions. Elle n'est ni dans le dépôt, ni dans le site.
- L'application la demande à la première ouverture, puis garde la clé sur l'appareil.
- Les fichiers chiffrés étant publics, quelqu'un peut essayer des phrases sans limite. Il faut donc une phrase **longue et tirée au hasard**, d'au moins six mots.
- Une seule phrase pour toute la famille : on ne peut pas retirer l'accès à une seule personne sans la changer pour tous.

## 3. Données

```
livre/recettes/pouding-erable.json
livre/photos/pouding-erable.jpg
```

- Chaque fichier est une enveloppe `sharedRecipeBook.recipe` 1.0. **Le contrat ne change pas.**
- Le nom du fichier est l'`id` de la recette. Dans le dépôt, l'`id` est obligatoire et ne change plus, même si le titre change.
- La photo porte le même nom. Elle n'est donc pas citée dans le JSON.
- Photo : JPEG, 1280 px au plus grand côté, 500 Ko au maximum, sans position GPS.
- `revision` augmente à chaque modification ; la conversion HYBRID 2027 s'en sert.
- Les tags du livre sont l'ensemble des tags des recettes. Renommer un tag modifie chaque fichier concerné.
- Supprimer une recette, c'est supprimer son fichier. L'historique Git permet de la retrouver.

À la compilation, les fichiers sont réunis pour que l'application charge vite et fonctionne hors ligne.

## 4. Contribuer

Une branche par ajout, une pull request, des contrôles, puis la fusion. Mode d'emploi : [07-AJOUTER-UNE-RECETTE.md](07-AJOUTER-UNE-RECETTE.md).

**Limite importante : le bouton « Enregistrer » de l'application ne peut pas écrire dans GitHub.** Un site statique n'a pas de serveur. Il faudrait garder un jeton GitHub dans le téléphone. Or les jetons limités à un seul dépôt ne fonctionnent pas pour une collaboratrice, comme Alexandra ; il lui faudrait un jeton donnant accès à tous ses dépôts. Ce risque est trop grand pour un livre de recettes.

Proposition (D-12) : l'interface reste identique. Un ajout ou une modification est gardé comme **brouillon sur l'appareil**, puis partagé sous forme de fichier à verser dans GitHub.

## 5. Contrôles automatiques

| Quand | Contrôles |
|---|---|
| Pull request et branches | schéma JSON, `id` unique et égal au nom du fichier, doublons de titre, photo sans recette, taille et GPS des photos, tests unitaires, parcours Chromium et WebKit |
| Fusion dans `main` | les mêmes, puis compilation et déploiement |

Le déploiement automatique sera ajouté au lot 2, mais **ne sera activé qu'après la décision D-11 et l'autorisation de publier**.

## 6. Sécurité et limites

- Dépôt privé ; accès en écriture pour Philippe et Alexandra seulement. Sur un compte personnel, un collaborateur a toujours le droit d'écrire.
- `main` protégée : fusion par pull request, contrôles réussis (D-13).
- Les workflows n'ont que les droits nécessaires ; le déploiement ne se lance que depuis `main`.
- Une photo ou une recette retirée reste dans l'historique du dépôt privé.
- Le texte des recettes est affiché comme du texte, jamais comme du HTML ; seuls les liens `http(s)` sont acceptés.

| Limite de GitHub | Conséquence |
|---|---|
| Pages depuis un dépôt privé : GitHub Pro, Team ou Enterprise | À confirmer sur le compte de Philippe : un abonnement Copilot seul ne suffit pas |
| Site publié : 1 Go au maximum ; dépôt : 1 Go recommandé | À 300 Ko par photo (hypothèse), environ 3 000 photos |
| Trafic : environ 100 Go par mois | Largement suffisant |
| Actions, dépôt privé, GitHub Pro : crédit mensuel de 18 $ US, soit environ 3 000 minutes | Une exécution actuelle utilise environ 3 à 4 minutes. L'usage est imputé au compte de Philippe |

**Sauvegarde.** Chaque copie locale du dépôt contient tout l'historique. Celle d'Alexandra sert de deuxième exemplaire, à condition d'être mise à jour.

**Adresse.** L'application sera servie sous `/shared-recipe-book/` ; la compilation et la PWA devront en tenir compte au lot 2.

Sources : [GitHub Pages et abonnements](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [visibilité d'un site](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site) · [limites de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [jetons d'accès](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) · [abonnements](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) · [usage inclus](https://docs.github.com/en/billing/reference/product-usage-included) · [transfert d'un dépôt](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository)

## 7. Éléments réutilisables de HYBRID 2027

Analyse en lecture seule : copie locale au commit `443a301` (V1.2.9), puis comparaison avec `origin/main` au commit `0b76017` (V1.2.12). Le schéma et l'importateur de la bibliothèque sont identiques dans les deux.

À **copier et adapter**, sans dépendance :

| Élément | Fichier HYBRID | Usage |
|---|---|---|
| Lecture tolérante du JSON collé de ChatGPT | `src/logic/importProgram.ts` (`parseJSONText`) | Import |
| Normalisation des unités et des accents | `src/logic/foodLibrary.ts` (`normUnit`, `fold`) | Import, recherche, doublons |
| États d'import et aperçu avant écriture | `src/logic/foodLibrary.ts` | Import |
| Ajustement des quantités | `src/logic/family.ts` (`scaledQuantity`) | Mode cuisine |
| Partage de fichier sur iPhone | `src/logic/fileSave.ts` | Export |
| Réduction des photos | `src/logic/photos.ts` (1280 px, JPEG 0,72) | Photos |
| Composants et style (feuille, pastilles, messages, champs de 16 px, zones sûres iOS) | `src/ui/kit.tsx`, `src/styles.css` | Interface |

**Non repris** : le stockage uniquement local, la compilation en un seul fichier, l'historique complet des versions, les modules de menu, d'épicerie et de suivi.
