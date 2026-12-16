# Fiche de benchmark - Module Objectifs (UniGest Personnel)

Univers : Personnel. État actuel du module dans le code : objectifs
personnels avec échéance et suivi de progression (`ObjectifPersonnel`),
suggestions de rythme/retard déjà implémentées
(`lib/suggestions-objectifs.ts`).

## Applications de référence

- **Strides** / **Way of Life** - suivi d'objectifs et d'habitudes avec
  rappels et visualisation de la progression dans le temps.
- **Notion** (modèles "Goals") - objectifs décomposés en sous-étapes,
  très flexible mais sans aucune suggestion automatique.
- **Todoist** (objectifs via étiquettes/filtres) - relie un objectif à des
  tâches concrètes plutôt qu'à une simple barre de progression isolée.

## Points forts de chaque application

- Strides/Way of Life : la visualisation du rythme (combien par semaine
  pour tenir l'échéance) rend concret un objectif encore abstrait.
- Notion : la décomposition en sous-étapes évite qu'un objectif ambitieux
  reste un vœu pieux sans plan d'action.
- Todoist : relier l'objectif à des tâches réelles crée un pont entre
  l'intention et l'action du quotidien.

## Fonctionnalités à reprendre sous une forme originale

- **Décomposition en étapes** (inspiré de Notion) : permettre d'associer
  des tâches du module Tâches à un objectif, pour que la progression se
  calcule aussi à partir d'actions concrètes cochées, pas seulement d'une
  valeur numérique saisie à la main.
- **Rythme nécessaire pour tenir l'échéance** (inspiré de Strides) : déjà
  esquissé par la suggestion de retard existante - pourrait être affiné en
  indiquant explicitement "il reste X à faire d'ici le DATE, soit Y par
  semaine" plutôt qu'un simple pourcentage.

## Fonctionnalités manquantes chez les concurrents

- Aucune des applications généralistes de suivi d'objectifs ne relie
  nativement l'objectif aux autres pans de la vie déjà gérés ailleurs
  (finances, sport) - UniGest peut le faire nativement puisque ces
  modules existent déjà dans le même compte (ex. un objectif d'épargne
  relié directement aux dépenses du mois).

## Améliorations possibles pour UniGest

- Lien optionnel objectif → tâches (cocher une tâche fait avancer
  l'objectif).
- Pour un objectif financier, lien optionnel vers une catégorie de
  dépense/budget personnel déjà suivie, pour calculer la progression
  automatiquement plutôt que de la saisir à la main.

## Complexité technique

Moyenne : nécessite une relation `Tache` ↔ `ObjectifPersonnel` (champ
optionnel) et une logique de calcul de progression dérivée plutôt que
saisie - à ne construire que si l'usage réel des objectifs actuels montre
que la saisie manuelle est un frein.

## Coût de développement et de maintenance

Faible à moyen. Pas de nouvelle dépendance, mais une migration de schéma
et une logique de calcul supplémentaire à maintenir en cohérence avec les
deux modules reliés.

## Priorité de réalisation

Basse à moyenne : les suggestions de rythme/retard actuelles couvrent déjà
l'essentiel du besoin ; le lien tâches/budget est un raffinement à ne
construire qu'après un signal d'usage réel (nombreux objectifs créés et
peu suivis, par exemple).

## Éléments à intégrer dans les futures versions

1. Lien optionnel objectif → tâches.
2. Lien optionnel objectif financier → catégorie de budget personnel.
3. Formulation du rythme en "reste à faire d'ici le DATE" plutôt qu'en
   seul pourcentage.
