# Reconstruire UniGest après une panne

## Ce qui existe

- Une sauvegarde JSON chaque nuit à 3h UTC (fonction `sauvegarde-base`), dans
  le bucket privé `backups` du projet Supabase.
- Le schéma complet de la base dans `prisma/migrations/`.
- Le script de rechargement `scripts/restaurer-sauvegarde.mjs`.

**Limite importante :** les sauvegardes sont stockées dans le même projet
Supabase que la base. Si le projet est perdu ou le compte inaccessible, elles
le sont aussi. Télécharger régulièrement un fichier du bucket (Storage >
backups) et le garder ailleurs, en lieu sûr : il contient toutes les données.

## Les clés à conserver hors de la base

`SANTE_ENCRYPTION_KEY` (variables d'environnement Render) : sans elle, les
données de santé restaurées sont illisibles, définitivement. La garder dans un
gestionnaire de mots de passe, avec `SESSION_SECRET`.

## Procédure

1. Créer une base PostgreSQL vide (nouveau projet Supabase).
2. Créer le schéma :
   `DATABASE_URL=... npx prisma migrate deploy`
3. Recharger les données, **avant** les tâches planifiées :
   `DATABASE_URL=... node scripts/restaurer-sauvegarde.mjs gest224-....json`
   Le script refuse une base non vide et n'écrit rien en cas d'erreur.
4. Appliquer `supabase/migrations/` (bucket, fonction de liste, tâches
   planifiées, sécurité RLS). Le fichier des tâches planifiées contient des
   valeurs à remplacer (secret et adresse du projet) : ne pas le rejouer tel
   quel.
5. Redéployer la fonction `supabase/functions/sauvegarde-base`.
6. Sur Render, remplacer `DATABASE_URL` et redéployer.

Utiliser le code de la même époque que la sauvegarde, ou plus récent.

## Dernier essai

2026-12-25, en local : base créée par `migrate deploy` seul, sauvegarde au
format de production rechargée, contenu identique sur les 51 tables. Les
étapes 4 à 6 n'ont pas été rejouées sur un nouveau projet Supabase.
