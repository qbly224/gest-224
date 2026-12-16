# Fiche de benchmark - Module Calendrier (UniGest Personnel)

Univers : Personnel. État actuel : événements simples titre/début/fin/lieu
(`EvenementPersonnel`), aucune récurrence, aucune suggestion pour
l'instant.

## Applications de référence

- **Google Calendar** / **Apple Calendar** - référence universelle,
  récurrence, rappels, vue semaine/mois.
- **Fantastical** - saisie en langage naturel, très rapide à l'usage.
- **Cal.com** - orienté prise de rendez-vous partagée, moins pertinent
  ici (pas de notion de disponibilité à partager pour un usage privé).

## Points forts de chaque application

- Google/Apple Calendar : la récurrence (hebdomadaire, mensuelle...) évite
  de ressaisir un événement répétitif - c'est le manque le plus visible
  du modèle actuel.
- Fantastical : la saisie en langage naturel ("déjeuner vendredi 12h")
  réduit la friction de création, pertinent pour un calendrier perso
  rempli rapidement entre deux tâches.

## Fonctionnalités à reprendre sous une forme originale

- **Récurrence simple** (inspiré de Google/Apple Calendar) : ajouter une
  règle de répétition basique (chaque semaine/mois) plutôt qu'un moteur
  de récurrence complet (RRULE) - couvre l'essentiel des usages perso.
- **Vue agenda combinée** : afficher sur le calendrier les échéances de
  Tâches et Objectifs aux côtés des événements, pour un seul coup d'œil
  plutôt que plusieurs pages à consulter (lecture seule, pas de
  duplication de données).

## Fonctionnalités manquantes chez les concurrents

- Les calendriers génériques ne relient jamais un événement aux autres
  modules de la vie déjà gérés ailleurs (une échéance de tâche, un
  départ de voyage) - l'opportunité UniGest est cette vue combinée native.

## Améliorations possibles pour UniGest

- Récurrence basique (hebdomadaire/mensuelle) sur un événement.
- Vue agenda qui superpose événements + échéances Tâches/Objectifs
  (lecture seule).

## Complexité technique

Moyenne pour la récurrence (génération des occurrences, gestion de la
modification d'une occurrence isolée). Faible pour la vue combinée
(agrégation en lecture de données déjà en base).

## Coût de développement et de maintenance

Moyen pour la récurrence si elle doit gérer les cas limites (modifier une
seule occurrence, supprimer la série) - à cadrer précisément avant de
démarrer plutôt que de découvrir ces cas en cours de route.

## Priorité de réalisation

Moyenne pour la vue combinée (faible coût, valeur immédiate). Moyenne à
basse pour la récurrence (valeur réelle mais complexité non négligeable
pour un module encore jeune).

## Éléments à intégrer dans les futures versions

1. Vue agenda combinée (événements + échéances Tâches/Objectifs).
2. Récurrence basique sur un événement.
