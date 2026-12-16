# Fiche de benchmark - Module Chantiers (UniGest Entreprise)

Univers : Entreprise. Correspond au "Projets et réalisations" de la
demande initiale. État actuel du module dans le code : chantiers liés à
un client, statut, dates de début/échéance/réalisation, montant
(`Chantier`, `app/(app)/chantiers/`). Pas encore d'étapes/tâches internes
ni de suivi de temps passé.

## Applications de référence

- **Trello** - tableau Kanban simple (étapes = colonnes, cartes =
  tâches), référence pour la légèreté et la prise en main immédiate.
- **Asana** / **ClickUp** - projets avec sous-tâches, échéances,
  assignation à un collaborateur, vue Gantt pour les dépendances - plus
  complets, mais aussi plus lourds à configurer.
- **Monday.com** - vues multiples du même projet (tableau, calendrier,
  chronologie) sans ressaisie.
- **Clockify** / **Toggl** - suivi du temps passé par tâche/projet,
  comparé à un budget d'heures estimé.

## Points forts de chaque application

- Trello : un chantier/projet se comprend d'un coup d'œil (colonnes =
  étapes), sans formation ni documentation - exactement l'esprit "léger"
  que UniGest Entreprise veut garder.
- Asana/ClickUp : savoir qui fait quoi et pour quand évite les tâches qui
  tombent entre deux chaises dans une petite équipe.
- Monday.com : changer de vue (liste, calendrier) sans ressaisir les
  données aide des profils différents (le dirigeant veut une vue
  chronologie, l'exécutant veut une liste de tâches du jour).
- Clockify/Toggl : comparer le temps réellement passé au temps estimé
  révèle vite si un chantier est sous-évalué - essentiel pour la
  rentabilité d'un indépendant/TPE.

## Fonctionnalités à reprendre sous une forme originale

- **Étapes en colonnes** (inspiré de Trello, réutilisant le pattern déjà
  construit pour le Kanban Objectifs - `app/(app)/objectifs/page.tsx`) :
  un chantier se découpe en quelques étapes (à faire, en cours,
  terminé - ou des étapes propres au métier) sans ajouter un vrai système
  de sous-tâches complet.
- **Alerte de retard** (inspiré d'Asana/ClickUp, en cohérence avec les
  suggestions déjà existantes ailleurs dans UniGest Entreprise) : un
  chantier dont `dateEcheance` est dépassée sans `dateRealisation`
  remonte en suggestion sur le tableau de bord, sur le même modèle que
  les devis sans réponse ou les factures en retard.
- **Marge estimée vs facturée** (inspiré de Clockify/Toggl, en version
  très simple sans pointage d'heures) : comparer le `montant` du chantier
  au total déjà facturé au client sur la période du chantier (les
  documents de facturation existent déjà) - donne une estimation de
  marge sans ajouter de suivi de temps.

## Fonctionnalités manquantes chez les concurrents

- Aucun des outils de gestion de projet généralistes (Trello, Asana) ne
  relie nativement le projet à la facturation réglementaire du client -
  UniGest a déjà le chantier lié au client ET aux documents de
  facturation, donc le rapprochement projet ↔ facturation est une vraie
  carte différenciante pour les indépendants/TPE du bâtiment et des
  services, sans repasser par un deuxième outil.
- Le suivi de temps dédié (Clockify) est un outil à part entière, souvent
  payant en plus - pour la cible TPE/auto-entrepreneur d'UniGest, un
  signal simple (marge estimée) rend l'essentiel du service sans la
  complexité d'un pointage d'heures.

## Améliorations possibles pour UniGest

- Étapes personnalisables en colonnes (Kanban), réutilisant le
  composant/pattern déjà construit pour Objectifs.
- Suggestion de chantiers en retard sur le tableau de bord entreprise,
  cohérente avec les suggestions déjà en place (devis, catalogue).
- Indicateur de marge estimée (montant du chantier vs total déjà
  facturé au même client sur la période), affiché sur la fiche chantier.

## Complexité technique

Faible pour la suggestion de retard (calcul sur données déjà en base,
même structure que `lib/suggestions-entreprise.ts`). Moyenne pour les
étapes en colonnes (réutilise un pattern existant mais demande un nouveau
champ de statut personnalisable) et l'indicateur de marge (rapprochement
chantier ↔ documents facturés, filtrage par client et par période).

## Coût de développement et de maintenance

Faible à moyen. Aucune dépendance externe. Le Kanban personnalisable
ajoute une petite UI de configuration des étapes à maintenir.

## Priorité de réalisation

Haute pour la suggestion de chantiers en retard (cohérent avec l'existant,
coût très faible). Moyenne pour l'indicateur de marge estimée (forte
valeur perçue pour la cible TPE, un peu plus de calcul). Basse pour les
étapes en colonnes personnalisables (confort, la liste par statut actuel
suffit pour un usage simple).

## Éléments à intégrer dans les futures versions

1. Suggestion de chantiers en retard sur le tableau de bord.
2. Indicateur de marge estimée (montant chantier vs facturé).
3. Étapes personnalisables en colonnes (Kanban), en option.
