# Document 05 - Stratégie produit : état des 10 leviers

Périmètre demandé le 2026-12-25 : les dix leviers, **sauf l'application
mobile** (levier 6). Ce document suit l'avancement. L'analyse des
concurrents, la matrice comparative et la feuille de route proposée sont dans
[l'étude des concurrents](./etude-concurrents.md).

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

## Fait (lot 3)

- **Import CSV** (`/importer`) : clients et catalogue (Entreprise), membres
  (Association), contacts (Particulier). Vérification avant ajout, doublons
  ignorés, limites de l'offre respectées.
- **Export complet** (réglages, propriétaire seulement) : toutes les données de
  l'espace en JSON, fichiers joints compris, sans les mots de passe.
- **Schéma** : la migration `20261225040000_rattrapage_schema` permet de
  reconstruire la base depuis le code.
- **Sauvegarde et restauration** : sauvegarde nocturne corrigée (elle aurait
  tronqué les tables de plus de 1000 lignes), procédure dans
  `docs/restauration.md`.

## Fait (lot 4)

- **Automatisations** (`/automatisations`, propriétaire seulement) pour les
  trois univers : factures impayées, devis sans réponse, chantiers ;
  réunions et cotisations ; les cinq règles personnelles existantes. Email au
  propriétaire, et aux membres seulement si la règle le demande. Jamais
  d'email automatique aux clients depuis ces règles.
- **À anticiper** (sur Aujourd'hui) : retard de paiement probable, chantier
  non commencé, journée chargée, budget en voie d'être dépassé. Règles
  simples et explicables (`lib/anticipation-regles.ts`), sans IA.
- Limites : les règles agissent le jour exact du délai (pas de rattrapage) ;
  un budget annuel d'association n'est plus signalé en toute fin d'année,
  faute d'écart suffisant.

## Fait (lot 5)

- **Coffre documentaire** (`lib/coffre/`) pour les trois univers ; l'entreprise
  en reçoit un (« Fichiers »). Fiche par document : versions (10 précédentes
  conservées), documents liés, date d'expiration, liens de partage.
- **Recherche dans le contenu** des PDF (pas de reconnaissance de caractères :
  les scans ne sont trouvés que par leur titre).
- **Rappels d'expiration** : Aujourd'hui, À anticiper, cloche et
  automatisation « Document qui arrive à expiration ».
- **Partage par lien** : durée de 1, 7 ou 30 jours, désactivable, nombre
  d'ouvertures visible, seule l'empreinte du lien est enregistrée. Dans une
  association, réservé au propriétaire et au secrétaire.
- Corrigé au passage : les envois de plus de 1 Mo échouaient.
- Pas fait du levier 5 : création à partir de modèles, classement
  automatique ; signature et extraction par IA demandent un prestataire.

## Fait (lot 6)

- **Accès comptable en lecture seule** (`/comptable`, rôle `comptable`) : le propriétaire l'invite depuis Équipe. Il choisit une période et voit factures et avoirs émis, encaissements, dépenses et justificatifs, puis télécharge un journal, la liste des ventes et le FEC (formule payante). Pour une association : cotisations, dons, subventions et dépenses. Tout le reste lui est fermé par défaut : une page ne s'ouvre à lui que si elle le demande (`requireSession({ comptable: true })`).
- **Centre d'aide** (`/aide`) : articles courts en français et en anglais, recherche, et articles de l'écran ouvert via le « ? » de l'en-tête. Les noms de boutons viennent des traductions, donc ne peuvent pas diverger de l'écran.
- **Assistance** (`/assistance`, `/admin/assistance`) : fil d'échange visible par son auteur et l'administration de la plateforme seulement, avec email et cloche. Pas de pièce jointe ni de délai de réponse annoncé.
- **Droits resserrés** : seul le propriétaire peut supprimer l'espace ; un changement de rôle ou une désactivation agit tout de suite, y compris sur les téléchargements ; les pages et fiches d'une association respectent le rôle même par adresse directe ; page Sécurité (double authentification) pour tous les rôles ; formules neutralisées dans les exports CSV.

## Fait (lot 7)

- **API publique** (`/api/v1`, documentée sur `/developpeurs` et en OpenAPI) : lire clients, catalogue, documents, encaissements, dépenses, membres, cotisations et dons, et en ajouter. Un document créé par l'API reste un brouillon. Rien ne se modifie ni ne se supprime par l'API. Un espace Personnel n'y a jamais accès.
- **Une seule source** (`lib/api/catalogue.ts`) : la page, le fichier OpenAPI et les contrôles du serveur en sont tirés.
- **Mêmes règles que les écrans** (`lib/metier/creer.ts`) : validation, limites de la formule, blocage pour impayé et journal sont communs aux formulaires et à l'API.
- **Clés** (`/integrations`, propriétaire seulement) : lecture seule ou lecture et ajout, révocables, 120 requêtes par minute, seule l'empreinte est enregistrée.
- **Webhooks** : dix événements, déclenchés depuis le journal d'audit (`lib/audit.ts`), signés, réessayés pendant environ 33 heures puis suspendus avec un email au propriétaire. La file est vidée par la tâche planifiée des emails, chaque minute. Les adresses internes sont refusées à chaque envoi.
- Corrigé au passage : deux clics simultanés sur « Marquer payée » inscrivaient deux fois l'action au journal ; une date impossible est maintenant refusée avec un message.
- Pas fait du levier 7 : connecteurs prêts à l'emploi (Zapier, Google, banque...), qui demandent des comptes chez ces éditeurs ; modification et suppression par l'API.

## Lots suivants, réalisables sans service externe

Aucun lot planifié. Restent, dans les leviers 1, 4 et 5 : création de documents à partir de modèles et classement automatique.

## Demande une décision ou un compte externe

| Sujet | Ce qu'il faut |
|---|---|
| Assistant IA (levier 2) | Clé d'API payante, budget, information RGPD des utilisateurs |
| Signature électronique | Prestataire de signature |
| Connexion bancaire | Prestataire agréé |
| **Facturation électronique transmise (prioritaire)** | Plateforme agréée : réception obligatoire depuis septembre 2026, émission en septembre 2027 |
| Académie, webinaires, support humain, partenaires | Contenus et personnes |
| Parrainage, nouveaux tarifs | Décision commerciale |

## Points techniques connus

- En production, `membres` et `cotisations` gardent quatre colonnes inutilisées :
  la migration `20261121170000_retire_relances_cotisations` n'y a jamais été
  appliquée.
- Les sauvegardes sont stockées dans le même projet Supabase que la base.
