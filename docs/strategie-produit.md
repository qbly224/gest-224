# Document 05 - Stratégie produit : état des 10 leviers

Périmètre demandé le 2026-12-25 : les dix leviers, **sauf l'application
mobile** (levier 6). Ce document suit l'avancement. L'analyse des
concurrents et la matrice comparative restent à faire.

## Fait (lot 1)

- **UniGest Aujourd'hui** (`/aujourdhui`) : retards et 7 prochains jours de
  tous les espaces de la même personne.
- **Recherche par besoin** (`/recherche`) : « je veux relancer un client ».
- **Interconnexion sûre** : les espaces ne sont reliés que si email **et**
  mot de passe concordent ; la double authentification reste exigée
  (`lib/identite.ts`).

## Fait (lot 2)

- **Profil à l'inscription** (`/profil-espace`, `lib/profils.ts`) : le menu
  met en avant les modules du profil, les autres sont sous « Plus de
  modules ». Sans profil, rien ne change.
- **Modèles de départ**, ajoutés seulement sur demande : articles de
  catalogue sans prix, lignes de budget sans montant, tâches sans date.
- Restent à faire sur les leviers 1 et 4 : explications dans les écrans,
  assistants pas à pas, davantage de métiers.

## Lots suivants, réalisables sans service externe

| Lot | Leviers | Contenu |
|---|---|---|
| 3 | 7, 10 | Import CSV (clients, catalogue, membres), export intégral des données, migrations Prisma complétées, restauration testée |
| 4 | 3, 8 | Automatisations « quand ceci, faire cela » pour les trois univers, anticipation (surcharge, budget, retards probables) |
| 5 | 5 | Versions de documents, recherche dans le contenu, rappels d'expiration, liens entre documents, partage avec droits |
| 6 | 9, 10 | Centre d'aide intégré, demandes d'assistance, accès expert-comptable en lecture |
| 7 | 7 | API documentée et webhooks |

## Demande une décision ou un compte externe

| Sujet | Ce qu'il faut |
|---|---|
| Assistant IA (levier 2) | Clé d'API payante, budget, information RGPD des utilisateurs |
| Signature électronique | Prestataire de signature |
| Connexion bancaire | Prestataire agréé |
| Facturation électronique transmise | Plateforme agréée |
| Académie, webinaires, support humain, partenaires | Contenus et personnes |
| Parrainage, nouveaux tarifs | Décision commerciale |

## Point technique connu

Les migrations Prisma ne créent pas tout le schéma (par exemple
`budget_personnel_lignes`, `abonnes_newsletter`,
`tenants.suggestions_masquees`) : réinstaller la base depuis le code seul
échouerait. À corriger au lot 3.
