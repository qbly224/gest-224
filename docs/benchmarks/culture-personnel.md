# Fiche de benchmark - Module Culture (UniGest Personnel)

Univers : Personnel. État actuel : fusionne bibliothèque et culture en
une collection générique (`OeuvreCulturelle` : livre, film, série,
podcast, documentaire, jeu vidéo, musique), statut, note 1-5,
progression libre.

## Applications de référence

- **Goodreads** (livres) - statut à lire/en cours/lu, note, statistiques
  annuelles de lecture.
- **Letterboxd** (films) - note, journal chronologique de visionnage.
- **Trakt** (séries) - suivi de progression épisode par épisode.
- **Backloggd** (jeux vidéo) - statut à jouer/en cours/terminé.

Chacune de ces applications est spécialisée par type d'œuvre ; UniGest
fait le choix inverse (une collection unique tous types confondus), ce
qui est pertinent pour un usage personnel généraliste mais prive des
fonctionnalités propres à chaque type (ex. progression épisode par
épisode pour une série).

## Points forts de chaque application

- Goodreads/Letterboxd : les statistiques annuelles ("12 livres lus cette
  année") sont un moment apprécié des utilisateurs, calculables ici
  directement à partir des dates déjà en base.
- Trakt : la progression fine (saison/épisode) par série serait perdue
  dans le champ `progression` texte libre actuel - acceptable pour une v1
  généraliste, à noter comme limite assumée.

## Fonctionnalités à reprendre sous une forme originale

- **Statistiques annuelles simples** (inspiré de Goodreads/Letterboxd) :
  nombre d'œuvres terminées par type sur l'année en cours, affiché sur le
  tableau de bord ou la page du module.
- **Suggestion "œuvre en cours laissée de côté"** : une œuvre au statut
  "en_cours" dont `updatedAt` n'a pas bougé depuis longtemps (même
  mécanique que la suggestion de tâches oubliées) - un rappel doux pour
  reprendre ou abandonner explicitement.

## Fonctionnalités manquantes chez les concurrents

- Aucune application spécialisée ne couvre tous les types d'œuvres à la
  fois - c'est le pari du module actuel, à préserver plutôt qu'à
  fragmenter en sous-modules par type.

## Améliorations possibles pour UniGest

- Statistiques annuelles (compte par type, sur l'année en cours).
- Suggestion "œuvre en cours laissée de côté" (même principe que
  `lib/suggestions-taches.ts`).

## Complexité technique

Faible pour les deux : agrégations/comparaisons de dates sur des données
déjà en base, mêmes patterns déjà utilisés ailleurs.

## Coût de développement et de maintenance

Faible.

## Priorité de réalisation

Moyenne : coût faible, valeur d'engagement réelle (les statistiques
annuelles sont un classique très apprécié de ce type d'application).

## Éléments à intégrer dans les futures versions

1. Statistiques annuelles par type d'œuvre.
2. Suggestion "œuvre en cours laissée de côté".
