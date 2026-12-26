# Architecture

> **Attention, document en partie dépassé (2026-12-26).** Le projet est maintenant un site statique sur GitHub Pages, sans Supabase, sans Vercel et sans comptes (D-11 à D-13 dans [05-DECISIONS.md](05-DECISIONS.md)). Tout ce qui parle de Supabase, de Vercel, de RLS, de comptes ou de stockage privé ci-dessous ne s'applique plus. À réécrire au lot 1.

Statut : **validée** le 2026-12-26 (D-01) ; les points liés à D-05 à D-10 restent à confirmer dans leur lot. Limites des services vérifiées dans leur documentation le 2026-12-26.

## 1. Verdict

L'architecture proposée au mandat convient : React, TypeScript, Supabase, Vercel et PWA. Une application familiale tient dans les offres gratuites, à trois conditions : prévoir nos propres sauvegardes, ne pas dépendre des courriels de Supabase et compresser les photos.

| Élément | Choix | Raison |
|---|---|---|
| Interface | React + TypeScript | Comme HYBRID 2027 |
| Compilation | Vite | HYBRID compile tout dans un seul fichier avec un script maison ; ce besoin n'existe pas ici |
| Données, comptes, photos | Supabase | Une base PostgreSQL avec des règles d'accès par ligne, adaptées au partage |
| Hébergement | Vercel, offre Hobby | Gratuite pour un usage personnel non commercial |
| Validation JSON | Ajv + schémas du dossier `schemas/` | Les schémas officiels servent aussi dans l'application |
| Tests | Vitest, Playwright (Chromium et WebKit) | Comme demandé |

Pas de bibliothèque d'état, de composants ou de routage au départ ; en ajouter une demande une décision. Les versions exactes seront fixées au lot 1.

## 2. Limites des offres gratuites

| Limite | Conséquence |
|---|---|
| Supabase met en pause un projet gratuit trop peu actif pendant une semaine | Peu probable avec un usage quotidien. Les données sont conservées ; il faut réactiver le projet à la main |
| Aucune sauvegarde automatique | Corbeille (D-09) et export complet régulier (D-10) |
| Base 500 Mo, fichiers 1 Go, transfert 5 Go par mois | Photos réduites avant l'envoi. À environ 300 Ko chacune (hypothèse), 1 Go en contient environ 3 000 |
| Courriels intégrés : 2 par heure, seulement vers les membres de l'équipe du projet Supabase | Comptes créés par la propriétaire (D-05), ou service de courriel externe |
| Vercel Hobby : 100 Go par mois ; le service est suspendu en cas de dépassement, sans facture | Largement suffisant |

L'offre Supabase Pro commence à 25 $ US par mois et ajoute des sauvegardes quotidiennes. Elle n'est pas nécessaire au départ.

Sources : [Supabase, tarifs](https://supabase.com/pricing) · [mise en pause](https://supabase.com/kb/faqs/platform/free-project-pausing) · [courriels](https://supabase.com/docs/guides/auth/auth-smtp) · [limites d'authentification](https://supabase.com/docs/guides/auth/rate-limits) · [Vercel Hobby](https://vercel.com/docs/plans/hobby)

## 3. Vue d'ensemble

```
iPhone / navigateur
  PWA React ── lecture hors ligne : copie locale de la dernière synchronisation
     │ HTTPS, session de la personne
  Supabase ── Auth (comptes) · PostgreSQL + RLS (données) · Storage privé (photos)

  Vercel ── ne sert que les fichiers de l'application ; aucune donnée n'y passe

HYBRID 2027 ◄── fichiers JSON, transférés à la main ──► PWA (conversion sur l'appareil)
```

Il n'y a pas de serveur à maintenir. La conversion HYBRID, la validation et la réduction des photos se font sur l'appareil.

**Synchronisation.** Les données sont relues à l'ouverture, au retour dans l'application et après chaque enregistrement. Pas de temps réel : il n'apporte rien à une recette lue par deux personnes.

**Hors ligne (D-08).** Consultation et mode cuisine fonctionnent avec la dernière copie. Ajouter ou modifier demande une connexion, ce qui évite des conflits de fusion.

## 4. Modèle de données

```
profiles ──< book_members >── books ──< recipes >──< recipe_tags >── tags
    └──────────< favorites >──────────────┘
```

| Table | Colonnes principales |
|---|---|
| `profiles` | `user_id` (PK, compte), `display_name` |
| `books` | `id`, `name`, `created_by`, `created_at` |
| `book_members` | `book_id`, `user_id` (PK double), `role` : `owner` ou `member` |
| `recipes` | voir plus bas |
| `tags` | `id`, `book_id`, `name`, `name_key` ; unique (`book_id`, `name_key`) |
| `recipe_tags` | `book_id`, `recipe_id`, `tag_id` ; clés étrangères composées avec `book_id` : un tag d'un autre livre est impossible |
| `favorites` | `user_id`, `recipe_id` (PK double) |

### Table `recipes`

| Colonne | Type | Note |
|---|---|---|
| `id` | uuid, PK | interne |
| `book_id` | uuid | livre |
| `external_id` | text | l'`id` des fichiers JSON ; unique (`book_id`, `external_id`) |
| `title`, `description`, `notes`, `storage` | text | seul le titre est obligatoire |
| `category` | text | limité aux six identifiants |
| `servings`, `yield_quantity`, `yield_unit` | numeric, numeric, text | `null` = inconnu |
| `prep_minutes`, `cook_minutes` | integer | `null` = inconnu |
| `ingredients`, `steps`, `variants` | jsonb | même forme que le contrat JSON |
| `source`, `nutrition`, `interop` | jsonb | facultatifs |
| `photo_path` | text | fichier dans le stockage privé |
| `revision` | integer | +1 à chaque modification |
| `created_by`, `updated_by`, `created_at`, `updated_at` | | remplis par la base |
| `deleted_at` | timestamptz | corbeille |

**Pourquoi deux identifiants ?** Une recette venue de HYBRID garde son identifiant d'origine, et la même recette peut exister dans deux livres.

**Pourquoi des ingrédients en `jsonb` ?** Une recette se lit et s'enregistre toujours en entier. Des tables séparées compliqueraient l'ordre, l'import et la concurrence sans servir une fonction demandée. La base contrôle que ce sont bien des listes.

**Modifications simultanées.** L'enregistrement précise la révision de départ. Si elle a changé, rien n'est écrasé et l'application le signale.

## 5. Sécurité

- RLS activée sur toutes les tables ; sans règle, l'accès est refusé.
- Une fonction `is_member(book_id)`, dans un schéma non exposé, sert de base aux règles.

| Objet | Lire | Écrire |
|---|---|---|
| `books` | membres | propriétaire |
| `book_members` | membres du livre | propriétaire ; le dernier propriétaire ne peut pas être retiré |
| `recipes`, `tags`, `recipe_tags` | membres | membres, sans pouvoir déplacer une recette vers un autre livre |
| `favorites` | soi-même | soi-même, pour une recette d'un de ses livres |
| `profiles` | soi-même et les membres de ses livres | soi-même |
| Photos | membres du livre | membres du livre |

- Photos dans un espace **privé**, au chemin `<book_id>/<recipe_id>/<fichier>`, lues par des liens temporaires. L'application retire la position GPS en recompressant l'image.
- Inscription publique **désactivée**.
- Import en lot par une fonction SQL exécutée avec les droits de la personne : tout ou rien, RLS comprise.
- La clé publique de Supabase est visible dans l'application, par conception : la protection vient de RLS. La clé `service_role` ne va ni dans le dépôt, ni dans l'application, ni dans une variable `VITE_…`.
- Le texte importé est affiché comme du texte, jamais comme du HTML ; seuls les liens `http(s)` sont acceptés.

## 6. Tests

| Niveau | Contenu | Où |
|---|---|---|
| Contrats | schémas, exemples, cas refusés, conversions HYBRID avec des fichiers fictifs figés | ordinateur et GitHub Actions |
| Permissions | personne non connectée, étrangère au livre, membre, propriétaire ; tables et photos | GitHub Actions, avec un Supabase local temporaire |
| Parcours | Chromium et WebKit | ordinateur et GitHub Actions |
| Réel | installation et usage sur iPhone | manuel, à chaque lot |

Docker n'est pas installé sur l'ordinateur, or le Supabase local en a besoin. Les tests de permissions iront donc dans GitHub Actions. Ils ne visent jamais la base de la famille.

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
