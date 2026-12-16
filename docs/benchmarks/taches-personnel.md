# Fiche de benchmark - Module Tâches (UniGest Personnel)

Univers : Personnel. État actuel du module dans le code : tâches avec
titre, échéance, priorité, statut (`Tache`) ; vue liste avec tri par
échéance (`app/(app)/taches/`) ; pas encore de suggestion dédiée (seules
les tâches en retard remontent dans la cloche de notifications
centralisée).

## Applications de référence

- **Todoist** - priorités, échéances récurrentes en langage naturel,
  "Karma" (statistiques de productivité), suggestions de tâches à
  replanifier.
- **Things 3** - découpage d'un projet en sous-tâches, vue "Aujourd'hui" /
  "À venir" très épurée, logique "une seule liste qui compte à la fois".
- **TickTick** - estimation de durée par tâche + vue calendrier combinée,
  Pomodoro intégré.
- **Habitica** - transforme les tâches/routines en jeu (points, niveaux) -
  référence pour la motivation, pas pour l'UI.

## Points forts de chaque application

- Todoist : la relance "cette tâche traîne depuis N jours, la replanifier
  à demain ?" récupère les tâches oubliées sans culpabiliser l'utilisateur
  - un vrai filet de sécurité contre la liste qui déborde.
- Things 3 : en ne montrant que "Aujourd'hui" par défaut, l'utilisateur
  n'est jamais submergé par la liste complète - la priorisation est faite
  par l'outil, pas laissée à la charge mentale de l'utilisateur.
- TickTick : voir la tâche directement sur son créneau dans le calendrier
  évite le clivage artificiel "liste de tâches" vs "agenda", qui sont en
  réalité la même chose (du temps à réserver).
- Habitica : la dimension ludique (streak, points) donne une raison de
  revenir cocher ses tâches même les jours sans motivation particulière.

## Fonctionnalités à reprendre sous une forme originale

- **Vue "Aujourd'hui" focalisée** (inspiré de Things 3) : page d'accueil
  du module limitée aux tâches du jour + en retard, la liste complète
  restant accessible en un clic - évite l'effet liste interminable.
- **Suggestion de replanification** (inspiré de Todoist, en règles
  déterministes) : une tâche sans échéance ou en retard depuis plus de
  7 jours est proposée en suggestion "replanifier à demain ?" avec un
  bouton direct, plutôt qu'un simple signalement passif.
- **Lien tâche ↔ créneau calendrier** (inspiré de TickTick) : un bouton
  "Réserver un créneau" sur une tâche sans échéance précise, qui crée un
  événement dans le module Calendrier déjà existant - cohérent avec la
  suggestion "répartir vos tâches dans le calendrier" citée en exemple
  dans le référentiel.
- **Streak de tâches terminées** (inspiré d'Habitica/Strava) : le même
  mécanisme de streak hebdomadaire déjà implémenté pour le Sport
  (`lib/coaching/suggestions-sport.ts`) est directement réutilisable ici
  sur les tâches terminées par semaine.

## Fonctionnalités manquantes chez les concurrents

- Aucune des références ne relie une tâche en retard à un objectif
  personnel plus large (UniGest a déjà le module Objectifs) - une tâche
  répétée en retard pourrait signaler que l'objectif associé est en
  difficulté, au lieu de rester un signal isolé.
- Pas de lien natif entre une tâche et une dépense (ex. tâche "payer la
  taxe foncière" liée à une ligne de dépense prévue) - UniGest a déjà les
  deux modules pour le faire.

## Améliorations possibles pour UniGest

- Vue "Aujourd'hui" comme page d'accueil du module (au lieu de la liste
  complète par défaut).
- Suggestion de replanification en un clic pour les tâches en retard ou
  sans échéance restées trop longtemps sans mouvement.
- Bouton "Réserver un créneau" créant un événement calendrier lié à la
  tâche.
- Réutilisation du calcul de streak déjà existant (Sport) pour les tâches
  terminées par semaine.

## Complexité technique

Faible. Toutes les briques (modèle Tache, module Calendrier, calcul de
streak déjà écrit pour le Sport) existent déjà ; il s'agit de règles et
de vues supplémentaires sur des données en place, pas de nouvelle
intégration.

## Coût de développement et de maintenance

Faible. Pas de dépendance externe. Le lien tâche ↔ calendrier ajoute une
petite surface (gérer la suppression en cascade si la tâche ou
l'événement est supprimé séparément).

## Priorité de réalisation

Haute pour la vue "Aujourd'hui" et la suggestion de replanification
(cohérent avec l'exemple cité en premier dans le référentiel, coût très
faible). Moyenne pour le lien calendrier et le streak.

## Éléments à intégrer dans les futures versions

1. Vue "Aujourd'hui" comme écran principal du module.
2. Suggestion de replanification pour les tâches en retard/sans échéance.
3. Bouton "Réserver un créneau" (lien vers Calendrier).
4. Streak de tâches terminées par semaine.
