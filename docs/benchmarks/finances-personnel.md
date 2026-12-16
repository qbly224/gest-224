# Fiche de benchmark - Module Finances (UniGest Personnel)

Univers : Personnel. État actuel du module dans le code : saisie manuelle
des dépenses par catégorie, agrégats mensuels, budget suggéré par
catégorie (moyenne des mois précédents) avec alerte de dépassement
(`lib/comptabilite/agregats-personnels.ts`, `app/(app)/depenses/`). Pas de
connexion bancaire.

## Applications de référence

- **Bankin'** / **Linxo** - agrégation bancaire automatique (plusieurs
  comptes/banques), catégorisation automatique des opérations, détection
  des abonnements récurrents, alertes de solde bas.
- **YNAB (You Need A Budget)** - budgétisation par enveloppes : chaque
  euro reçoit une catégorie avant d'être dépensé ; philosophie "donner un
  travail à chaque euro" plutôt que simple constat a posteriori.
- **Lunch Money** - vue multi-devises, règles de catégorisation
  personnalisables par l'utilisateur, budgets récurrents.

## Points forts de chaque application

- Bankin'/Linxo : zéro saisie manuelle - toute la valeur vient de
  l'agrégation bancaire automatique, qui élimine la plus grosse friction
  des outils de budget (la saisie).
- YNAB : transforme le budget en décision active (où va cet euro) plutôt
  qu'un rapport passif - fort taux de rétention des utilisateurs.
- Lunch Money : des règles de catégorisation que l'utilisateur configure
  lui-même, donc un système qui s'adapte à son vocabulaire et ses
  habitudes plutôt que l'inverse.

## Fonctionnalités à reprendre sous une forme originale

- **Détection d'abonnements récurrents** (inspiré de Bankin') : sans
  agrégation bancaire, UniGest peut la simuler à partir de la saisie
  manuelle - une dépense de même libellé et montant proche (±10 %) tous
  les ~30 jours est signalée comme "probable abonnement récurrent",
  réutilisant déjà `FactureRecurrente`-style de détection côté entreprise.
- **Budget suggéré par enveloppe** (inspiré de YNAB, en plus simple) :
  déjà en place pour la suggestion ; prochaine étape = permettre de
  "valider" le montant suggéré comme budget du mois en un clic, au lieu de
  rester une simple information passive.
- **Règles de catégorisation personnalisables** (inspiré de Lunch Money) :
  proposer une catégorie par défaut selon le libellé déjà saisi par
  l'utilisateur pour un achat similaire (règle déterministe sur
  l'historique, pas de NLP).

## Fonctionnalités manquantes chez les concurrents

- Aucune des références ne relie les finances personnelles à un objectif
  d'épargne concret suivi dans le même espace que les autres objectifs de
  vie (voyage, achat) - UniGest a déjà le module Objectifs pour ça.
- Pas de lien entre une dépense récurrente détectée et une action (résilier,
  renégocier) suivie comme une tâche.

## Améliorations possibles pour UniGest

- Transformer une dépense récurrente détectée en objectif d'épargne
  ("économiser le montant de cet abonnement pendant 6 mois").
- Lier un dépassement de budget à une suggestion déjà existante côté
  Objectifs (si l'utilisateur a un objectif d'épargne actif, le signaler
  dans l'alerte de dépassement).
- Permettre un budget mensuel fixé manuellement par catégorie (au lieu de
  la seule moyenne glissante), pour les utilisateurs qui préfèrent la
  logique YNAB (enveloppe décidée à l'avance) à la logique purement
  réactive actuelle.

## Complexité technique

Faible pour la détection de récurrence et les règles de catégorisation
(calcul sur les données déjà en base). Moyenne si un budget "manuel" par
catégorie est ajouté (nouveau modèle de données, UI de configuration).
Pas d'agrégation bancaire prévue (hors scope UniGest - complexité et coût
réglementaire bien supérieurs, DSP2/agrégateur tiers payant).

## Coût de développement et de maintenance

Faible à moyen, tant que l'agrégation bancaire reste hors scope. Un budget
manuel par catégorie ajoute un modèle et une UI à maintenir, mais aucune
dépendance externe.

## Priorité de réalisation

Haute pour la détection de récurrence (valeur perçue forte, coût faible).
Moyenne pour le budget manuel par catégorie (confort, pas un manque
bloquant vu que la suggestion automatique existe déjà).

## Éléments à intégrer dans les futures versions

1. Détection de dépenses récurrentes probables.
2. Validation en un clic du budget suggéré comme budget du mois.
3. Lien dépense récurrente ↔ objectif d'épargne.
4. Budget manuel par catégorie (option, en complément de la suggestion).
